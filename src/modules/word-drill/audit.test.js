import test from 'node:test'
import assert from 'node:assert/strict'
import { audit } from './audit.js'
import { WORD_DRILLS } from '../../data/word-drill/tasks.js'

for (const task of WORD_DRILLS) {
  test(task.id + ' scores only distinct checklist items and omits document contents', () => {
    assert.equal(audit(task, []).score, 0)
    const result = audit(task, [0,0,-1,99])
    assert.equal(result.score, 1)
    assert.equal(result.checks[0].done, true)
    assert.equal(result.taskId, task.id)
    assert.equal('paragraphs' in result, false)
    const complete = audit(task,task.checklist.map((_,i) => i))
    assert.equal(complete.score, complete.maxScore)
  })
}
