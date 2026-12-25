import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import worker from '../worker/index.js'
import { hostMove } from '../generated/fo-web-hosts.js'

const routes = JSON.parse(await readFile(new URL('../generated/fo-web-routes.json', import.meta.url), 'utf8'))
const env = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) }, STATUS_URL: 'data:application/json,{}' }

// Where one request is sent next: by this worker on push, by fo-web's rules on personal and company.
const next = async (url) => {
  if (new URL(url).hostname !== 'push.devcyjoon.tech') return hostMove(new URL(url))
  return (await worker.fetch(new Request(url), env)).headers.get('location')
}

test('following both sites, no address passes the same address twice', async () => {
  const queries = ['', '?accountType=EMPLOYER', '?accountType=PERSONAL', '?tab=company', '?tab=profile', '?chip=calendar']
  const paths = [...routes.map((route) => route.replace(/:\w+/g, '1')), '/bot', '/employer', '/invites/1']
  for (const host of ['push', 'personal.push', 'company.push']) {
    for (const path of paths) {
      for (const query of queries) {
        const seen = []
        for (let url = `https://${host}.devcyjoon.tech${path}${query}`; url; url = await next(url)) {
          assert.ok(!seen.includes(url), `circle: ${[...seen, url].join(' -> ')}`)
          seen.push(url)
        }
      }
    }
  }
})

test('pages this site owns answer here whatever the account type', async () => {
  for (const path of ['/terms', '/privacy/1.3', '/paid-terms', '/support', '/invite/ABCD1234', '/bot']) {
    assert.equal(await next(`https://push.devcyjoon.tech${path}?accountType=EMPLOYER`), null, path)
  }
})

test('the reset page belongs to the company site, as in fo-web', async () => {
  assert.equal(await next('https://push.devcyjoon.tech/auth/reset?token=t'), 'https://company.push.devcyjoon.tech/auth/reset?token=t')
  assert.equal(await next('https://personal.push.devcyjoon.tech/auth/reset?token=t'), 'https://company.push.devcyjoon.tech/auth/reset?token=t')
  assert.equal(await next('https://company.push.devcyjoon.tech/auth/reset?token=t'), null)
})
