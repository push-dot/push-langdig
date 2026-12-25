import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { generate } from '../scripts/sync-texts.mjs'
import { movedHost } from '../src/routes.js'
import worker from '../worker/index.js'

test('generated texts are what the pinned source gives', async () => {
  for (const [name, text] of Object.entries(await generate())) {
    assert.ok(text === (await readFile(new URL(`../generated/${name}`, import.meta.url), 'utf8')), `${name} differs: run \`npm run texts\``)
  }
})

test('every route fo-web knows has an answer here', async () => {
  const routes = JSON.parse(await readFile(new URL('../generated/fo-web-routes.json', import.meta.url), 'utf8'))
  assert.ok(routes.length > 40)
  const env = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) }, STATUS_URL: 'data:application/json,{}' }
  for (const route of routes) {
    const path = route.replace(/:\w+/g, '1')
    const response = await worker.fetch(new Request(`https://push.devcyjoon.tech${path}`), env)
    assert.ok([200, 302].includes(response.status), `${route} -> ${response.status} (${movedHost(path)})`)
  }
})
