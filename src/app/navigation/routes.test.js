import test from 'node:test'
import assert from 'node:assert/strict'
import { destination,titles,warnings } from './routes.js'

test('all practice routes are addressable and have discard prompts', () => {
  for (const route of Object.keys(titles)) {
    assert.deepEqual(destination('#'+route),{route,attempt:null})
    if (!['home','scorecard'].includes(route)) assert.ok(warnings[route])
  }
})

test('saved attempt links use one-based chronological positions', () => {
  assert.deepEqual(destination('#scorecard/3'),{route:'scorecard',attempt:2})
  for (const hash of ['', '#bad', '#constructor', '#scorecard/0', '#scorecard/-1', '#scorecard/1/2']) {
    assert.deepEqual(destination(hash),{route:'home',attempt:null})
  }
})
