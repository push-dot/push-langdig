import assert from 'node:assert/strict'
import { test } from 'node:test'
import { refusals } from '../scripts/release.mjs'

const green = { status: 'completed', conclusion: 'success' }
const good = { status: '', head: 'a', develop: 'a', checks: [green] }

test('a release needs a clean tree, origin/develop and green checks', () => {
  assert.deepEqual(refusals(good), [])
  assert.equal(refusals({ ...good, status: ' M x' }).length, 1)
  assert.equal(refusals({ ...good, develop: 'b' }).length, 1)
  for (const checks of [[], [{ status: 'in_progress' }], [green, { status: 'completed', conclusion: 'failure' }]]) {
    assert.equal(refusals({ ...good, checks }).length, 1)
  }
})
