import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateTyping } from '../src/modules/typing/engine.js'
import { permitsEdit } from '../src/modules/typing/editing.js'
import { TIMED_PASSAGES } from '../src/data/typing/timed.js'

const preset = { minWpm: 1, minAccuracy: 95 }
const score = (referenceText, typedText, durationSec = 60) =>
  evaluateTyping({ referenceText, typedText, durationSec, preset })

test('perfect prefix meets exact threshold and ignores unread suffix', () => {
  const result = score('hello world', 'hello')
  assert.equal(result.accuracy, 100)
  assert.equal(result.netWpm, 1)
  assert.equal(result.passed, true)
  assert.equal(score('hello','hello',61).passed, false)
})
test('case and punctuation cost half each', () => {
  const result = score('Hello world!', 'hello world')
  assert.equal(result.halfMistakes, 2)
  assert.equal(result.grossWpm, 2.2)
  assert.equal(result.netWpm, 1.2)
  assert.equal(result.accuracy, 50)
  assert.equal(result.passed, false)
})
test('alignment isolates omitted and extra words', () => {
  assert.equal(score('one two three four', 'one three').skippedWords, 1)
  const omitted = score('one two three four five', 'one three four')
  assert.equal(omitted.skippedWords, 1)
  assert.equal(omitted.fullMistakes, 1)
  assert.equal(omitted.accuracy, 75)
  const extra = score('one two three four', 'one red two three')
  assert.equal(extra.extraWords, 1)
  assert.equal(extra.fullMistakes, 1)
})
test('substitutions count expected weak keys', () => {
  assert.deepEqual(score('cat cat', 'cot cut').weakKeys, [{ key: 'a', count: 2 }])
})
test('empty submissions and negative net speeds are safe', () => {
  for (const text of ['', '  ', 'x']) {
    const result = score('words', text)
    assert.equal(result.netWpm, 0)
    assert.equal(result.accuracy, 0)
    assert.equal(result.passed, false)
  }
  assert.throws(() => score('a', 'a', 0), RangeError)
})
test('Odia normalization and graphemes', () => {
  const result = score('ଓଡ଼ିଶା', 'ଓଡ଼ିଶା')
  assert.equal(result.accuracy, 100)
  assert.equal(result.grossWpm, 0.6)
})
test('long passages allow perfect scores', () => {
  for (const text of Object.values(TIMED_PASSAGES)) {
    assert.equal(score(text, text, 600).accuracy, 100)
  }
})
test('word mode protects completed words, none protects every character', () => {
  assert.ok(permitsEdit('one two','one ', 'word'))
  assert.ok(!permitsEdit('one ', 'one', 'word'))
  assert.ok(!permitsEdit('one two', 'two', 'word'))
  assert.ok(!permitsEdit('one', 'on', 'none'))
  assert.ok(permitsEdit('one', 'one more', 'none'))
  assert.ok(permitsEdit('one two', '', 'full'))
})
