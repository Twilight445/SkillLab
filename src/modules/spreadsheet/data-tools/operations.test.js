import test from 'node:test'
import assert from 'node:assert/strict'
import { processRange } from './operations.js'
import { validate, matches } from './rules.js'
import { changeRange } from '../clipboard/range.js'

const sheet = {
  rows:{0:{0:'Marks',1:'Double'},1:{0:'10',1:'=A2*2'},2:{0:'2',1:'=A3*2'},3:{0:'2',1:'=A4*2'}},
  styles:{1:{1:{bold:true}}},
}
const results = {1:{1:20},2:{1:4},3:{1:4}}
const range = {top:0,left:0,bottom:4,right:1}
const sort = {mode:'Sort',header:true,key:1,direction:1}

test('numeric sort keeps header, moves styles, translates references and leaves blanks last', () => {
  const updated = processRange(sheet,range,results,sort)
  assert.deepEqual(updated.rows[0],sheet.rows[0])
  assert.deepEqual(updated.rows[3],{0:'10',1:'=A4*2'})
  assert.equal(updated.styles[3][1].bold,true)
  assert.equal(sheet.rows[1][0],'10')
  assert.equal(processRange(sheet,range,results,{...sort,direction:-1}).rows[4],undefined)
})

test('filter compares calculated values and preserves original row indices', () => {
  const rows = processRange(sheet,range,results,{...sort,mode:'Filter',rule:{op:'above',target:'5'}})
  assert.deepEqual(rows.map(row => row[0].r),[1])
  assert.ok(matches('Bhubaneswar',{op:'contains',target:'NES'}))
  assert.ok(!matches('',{op:'below',target:'1'}))
})

test('duplicate rows use formula results, preserve first row and clear the tail', () => {
  const out = processRange(sheet,range,results,{...sort,mode:'Remove duplicates'})
  assert.equal(out.rows[3],undefined)
  assert.equal(out.rows[2][1],'=A3*2')
  assert.throws(() => processRange({...sheet,merges:[range]},range,results,sort),/Unmerge/)
})

test('validation survives formatting reset and rejects invalid multi-cell pastes atomically', () => {
  const validation = {op:'list',target:'Yes, No'}
  validate('yes',validation)
  validate('',validation)
  const ruleSheet = changeRange(sheet,range,{patch:{validation}})
  const clean = changeRange(ruleSheet,range,{patch:{reset:true}})
  assert.throws(() => changeRange(clean,range,{cells:[[{raw:'No'},{raw:'Maybe',style:{}}]]}),/Enter one of/)
  assert.equal(clean.rows[0][0],'Marks')
  assert.equal(clean.styles[1][1].bold,undefined)
})
