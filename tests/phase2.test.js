import test from 'node:test'
import assert from 'node:assert/strict'
import { EXAM_PRESETS } from '../src/data/presets.js'
import { PASSAGES } from '../src/data/typing/passages.js'
import { SPREADSHEET_TASKS } from '../src/data/spreadsheet/tasks.js'
import { WORD_TASKS } from '../src/data/word-drill/tasks.js'

const key = 'examlab_skill_store'
let saved = null
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: name => name === key ? saved : null,
  setItem(name, value) { if (name === key) saved = value },
}})
const { useExamStore: store } = await import('../src/core/useExamStore.js')

test('presets have unique IDs, valid targets and matching passages', () => {
  assert.equal(new Set(EXAM_PRESETS.map(item => item.id)).size, EXAM_PRESETS.length)
  for (const item of EXAM_PRESETS) {
    assert.ok(item.durationSec > 0 && item.minWpm > 0)
    assert.ok(item.minAccuracy > 0 && item.minAccuracy <= 100)
    assert.ok(['full', 'none', 'word'].includes(item.backspaceMode))
    assert.ok(PASSAGES[item.language][0].length > 0)
  }
  assert.deepEqual(SPREADSHEET_TASKS.map(task => task.checks[0].expectedVal), [30, 60])
  assert.ok(WORD_TASKS.every(task => task.heading && task.prompt && task.rubric))
})

test('selection, routes and ordered results survive a fresh store', async () => {
  const state = store.getState()
  assert.equal(state.selectedExamId, null)
  state.setSelectedExam('ossc-cgl')
  state.setRoute('typing')
  state.setSelectedExam('missing')
  state.setRoute('unknown')
  assert.equal(store.getState().activeRoute, 'typing')
  state.saveResult({ score: 4 })
  state.saveResult({ score: 7 })
  const { useExamStore } = await import('../src/core/useExamStore.js?reload')
  const restored = useExamStore.getState()
  assert.equal(restored.selectedExamId, 'ossc-cgl')
  assert.equal(restored.activeRoute, 'scorecard')
  assert.deepEqual(restored.history, [{ score: 4 }, { score: 7 }])
  assert.deepEqual(restored.lastResult, { score: 7 })
})

test('invalid storage cannot replace actions or prevent later writes', async () => {
  for (const raw of ['{', JSON.stringify({ state: { history: {}, activeRoute: 'bad', saveResult: 0 } })]) {
    saved = raw
    const { useExamStore } = await import('../src/core/useExamStore.js?invalid=' + raw.length)
    const state = useExamStore.getState()
    assert.equal(state.activeRoute, 'home')
    assert.deepEqual(state.history, [])
    state.saveResult({ score: 1 })
    assert.equal(JSON.parse(saved).state.lastResult.score, 1)
  }
})

test('blocked storage still allows in-memory practice', async () => {
  Object.defineProperty(globalThis, 'localStorage', { get() { throw Error('blocked') } })
  const { useExamStore } = await import('../src/core/useExamStore.js?blocked')
  useExamStore.getState().setSelectedExam('odia')
  assert.equal(useExamStore.getState().selectedExamId, 'odia')
})
