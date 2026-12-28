import test from 'node:test'
import assert from 'node:assert/strict'
import { createBook, reduceBook } from '../src/modules/spreadsheet/workbook/model.js'
import { changeRange, copyRange, fromText, pasteBox } from '../src/modules/spreadsheet/clipboard/range.js'
import { display, step } from '../src/modules/spreadsheet/formatting/cells.js'
import { restructure } from '../src/modules/spreadsheet/workbook/structure.js'

const first = { top:0, left:0, right:0, bottom:0 }

test('formatted formula fill preserves locks and undoes in one step', () => {
  const book = createBook()
  const sheet = book.sheets[0]
  sheet.rows = {0:{0:'=$C1+D$4'}}
  const formatted = changeRange(sheet,first,{patch:{bold:true,format:'Currency'}})
  const cells = copyRange(formatted,first)
  const filled = changeRange(formatted,{top:1,left:1,bottom:4,right:1},{cells})
  assert.equal(filled.rows[4][1],'=$C5+E$4')
  assert.equal(filled.styles[4][1].bold,true)
  const next = reduceBook(book,{type:'batch',sheets:[filled]})
  assert.equal(reduceBook(next,{type:'undo'}).sheets[0],sheet)
  assert.equal(sheet.rows[4],undefined)
})

test('money and percent displays preserve the input', () => {
  assert.equal(display('=A1',123456.5,false,'Currency'),'₹1,23,456.50')
  assert.equal(display('=A1',123456.5,true,'Currency'),'=A1')
  assert.equal(display('0.12',undefined,false,'Percentage'),'12%')
})

test('paste tab-separated rows and reject overflow', () => {
  const cells = fromText('A\tB\r\n1\t2\r\n')
  const sheet = createBook().sheets[0]
  const pasted = changeRange(sheet,pasteBox(cells,{r:0,c:0}),{cells})
  assert.equal(pasted.rows[1][1],'2')
  assert.throws(() => changeRange(sheet,pasteBox(cells,{r:9999,c:0}),{cells}))
})

test('merge and sheet edge protections', () => {
  const sheet = { ...createBook().sheets[0], merges:[{...first,right:2}] }
  assert.deepEqual(step(sheet,{r:0,c:0},0,1),{r:0,c:3})
  assert.deepEqual(step(sheet,{r:0,c:3},0,-1),{r:0,c:0})
  assert.throws(() => copyRange(sheet,first))
  assert.throws(() => restructure([sheet],1,'c',1,1))
  assert.throws(() => restructure([{...sheet,rows:{9999:{0:'x'}}}],1,'r',0,1))
})

test('structural changes move locked and cross-sheet references and shrink ranges', () => {
  const sheet = createBook().sheets[0]
  sheet.rows = {0:{0:'5',1:'=$A$1'},1:{0:'6'}}
  const other = { id:2,name:'Totals',rows:{0:{0:'=SUM(Sheet1!A1:A2)',1:'=A1'}} }
  const inserted = restructure([sheet,other],1,'r',0,1)
  assert.equal(inserted[0].rows[1][1],'=$A$2')
  assert.equal(inserted[1].rows[0][0],'=SUM(Sheet1!A2:A3)')
  assert.equal(inserted[1].rows[0][1],'=A1')
  const removed = restructure(inserted,1,'r',1,-1)
  assert.equal(removed[1].rows[0][0],'=SUM(Sheet1!A2:A2)')
  assert.equal(restructure([sheet],1,'c',0,-1)[0].rows[0][0],'=#REF!')
})
