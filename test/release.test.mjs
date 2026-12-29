import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { refuseDrafts, wayBack } from '../scripts/release.mjs'

test('the way back names the version that is live now', () => {
  const at = (created_on, version_id) => ({ created_on, versions: [{ version_id }] })
  assert.equal(wayBack([at('2026-12-27T00:00:00Z', 'new'), at('2026-12-26T00:00:00Z', 'old')]), 'npx wrangler rollback new')
  assert.match(wayBack([]), /^first deploy/)
})

test('only main deploys, and only one step sees the key', async () => {
  const yml = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8')
  assert.ok(!yml.includes('pull_request'))
  assert.ok(yml.includes("if: github.ref == 'refs/heads/main'"))
  assert.ok(yml.includes('cancel-in-progress: false'))
  assert.equal(yml.match(/secrets\./g).length, 2)
  const [before, after] = yml.split('- name: Deploy')
  assert.ok(!before.includes('secrets.') && !after.split('- name: Live check')[1].includes('secrets.'))
})

test('draft pages stop a deploy', () => {
  assert.throws(() => refuseDrafts('src'), /draft pages/)
  assert.doesNotThrow(() => refuseDrafts())
})
