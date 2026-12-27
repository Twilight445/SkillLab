import test from 'node:test'
import assert from 'node:assert/strict'
import { address, bounds, column, createBook, move, origin, parseCell, read, reduceBook, validName } from '../src/modules/spreadsheet/workbook/model.js'

const write = (value, point = origin) => ({ type: 'write', point, value })
const current = book => book.sheets.find(sheet => sheet.id === book.current)
const run = (book, ...actions) => actions.reduce((state, action) =>
  reduceBook(state, typeof action === 'string' ? { type: action } : action), book)

test('addresses round trip through the last column and row', () => {
  assert.equal(column(26), 'AA')
  assert.equal(address({ r: 9999, c: 255 }), 'IV10000')
  for (let c = 0; c < 256; c++) {
    assert.deepEqual(parseCell(column(c).toLowerCase() + '77'), { c, r: 76 })
  }
  for (const bad of ['A0','IW1','IV10001','A-2','B1x']) assert.equal(parseCell(bad), null)
})

test('copy-on-write and undo preserve source and raw formulas', () => {
  const book = run(createBook(), write('=A2+1'), 'duplicate', write('50'))
  assert.equal(read(book.sheets[0].rows, origin), '=A2+1')
  assert.equal(read(current(book).rows, origin), '50')
  const restored = run(book, 'undo')
  assert.equal(read(current(restored).rows, origin), '=A2+1')
  assert.equal(read(current(run(restored, 'redo')).rows, origin), '50')
  assert.equal(run(restored, write('new')).future.length, 0)
})

test('tabs retain stable identities and protect the last sheet', () => {
  const book = run(createBook(), 'add', { type: 'rename', name: 'Marks' }, { type: 'reorder', delta: -1 })
  assert.equal(book.sheets[0].name, 'Marks')
  for (const name of ['MARKS', 'A:B', '[]','a/b', 'x'.repeat(32)]) assert.equal(validName(book.sheets, name), false)
  const single = run(book, 'remove', 'remove')
  assert.equal(single.sheets.length, 1)
  assert.equal(current(single).name, 'Sheet1')
})

test('navigation skips gaps, follows data and stops at boundaries', () => {
  const rows = { 0: { 0: '1', 1: '2', 4: '3' } }
  assert.equal(move(rows, origin, 0, 1, true).c, 1)
  assert.equal(move(rows, parseCell('B1'), 0, 1, true).c, 4)
  assert.equal(move(rows, origin, 1, 0, true).r, 9999)
  assert.deepEqual(move(rows, origin, -1, 0), origin)
})

test('10,000 populated cells can be cleared and restored as one step', () => {
  const book = createBook()
  for (let r = 0; r < 10000; r++) current(book).rows[r] = { 0: String(r) }
  const cleared = run(book, { type: 'clear', range: bounds(parseCell('IV10000'), origin) })
  assert.deepEqual(current(cleared).rows, {})
  assert.equal(Object.keys(current(run(cleared, 'undo')).rows).length, 10000)
})

test('editing history stays bounded and ignores unchanged content', () => {
  let book = createBook()
  for (let i = 0; i < 100; i++) book = run(book, write(String(i)))
  assert.equal(book.past.length, 80)
  assert.equal(run(book, write('99')), book)
})
