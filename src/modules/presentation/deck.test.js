import test from 'node:test'
import assert from 'node:assert/strict'
import { createDeck, editDeck, selfScore } from './deck.js'
import { assignment } from '../../data/presentation/task.js'

test('adding, editing and moving a slide preserves the starter assignment', () => {
  let deck = createDeck(assignment)
  deck = editDeck(deck,{type:'add'})
  deck = editDeck(deck,{type:'change',patch:{title:'Thank you'}})
  deck = editDeck(deck,{type:'move',offset:1})
  assert.equal(deck.index,2)
  assert.equal(deck.slides[2].title,'Thank you')
  assert.deepEqual(deck.slides.slice(0,2),assignment.slides)
  assert.equal(editDeck(deck,{type:'move',offset:1}),deck)
})

test('deleting the final slide keeps a valid selection and at least one slide', () => {
  const deck = editDeck({...createDeck(assignment),index:1},{type:'delete'})
  assert.equal(deck.index,0)
  assert.equal(deck.slides.length,1)
  assert.equal(editDeck(deck,{type:'delete'}),deck)
})

test('presentation scores count only unique checklist items and omit slides', () => {
  const result = selfScore(assignment,[0,0,3,99])
  assert.equal(result.score,2)
  assert.equal(result.maxScore,5)
  assert.equal(result.type,'presentation')
  assert.equal('slides' in result,false)
})
