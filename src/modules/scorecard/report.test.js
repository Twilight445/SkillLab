import test from 'node:test'
import assert from 'node:assert/strict'
import { describe,diagnostic,supported } from './report.js'

const completedAt = '2026-09-19T12:00:00Z'
const typing = {
  type:'typing', completedAt, examId:'odia', language:'or', durationSec:600, passed:false,
  grossWpm:25, netWpm:19, accuracy:91, fullMistakes:3, halfMistakes:1, skippedWords:1,
  extraWords:0, weakKeys:[{key:'କ',count:2}],
}

test('typing report uses saved exam targets, preserves unicode and excludes typed text', () => {
  assert.ok(supported(typing))
  const report = describe(typing)
  assert.match(report.targets,/20 net WPM/)
  assert.equal(report.keys,'କ × 2')
  assert.deepEqual(diagnostic({...typing,typedText:'private'}),typing)
})

test('invalid or unsupported attempts cannot be rendered as a valid score', () => {
  for (const item of [null,{}, {...typing,weakKeys:[null]}, {...typing,type:'unknown'},
    {...typing,completedAt:'invalid'}, {...typing,accuracy:NaN}]) assert.equal(supported(item),false)
})

for (const type of ['word','presentation']) {
  test(type+' report distinguishes manual scores and exports only the submitted checklist', () => {
    const attempt = { type,completedAt,heading:'Practice',taskId:'test',score:0,maxScore:1,checks:[{label:'Format title',done:false}] }
    assert.ok(supported(attempt))
    assert.equal(describe(attempt).outcome,'Self-assessed score 0 / 1')
    assert.deepEqual(describe(attempt).details,[['Review','Format title']])
    assert.deepEqual(diagnostic({...attempt,slides:[],document:'private'}),attempt)
  })
}
