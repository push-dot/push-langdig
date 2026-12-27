import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import worker from '../worker/index.js'
import { ASSOCIATION_BODY, legalView } from '../generated/texts.js'
import { escapeHtml } from '../src/pages.js'
import { allPages, charsOf, legalStates } from '../scripts/all-pages.mjs'

const STATUS = { version: '1.4', effectiveOn: '2027-01-24', previous: { version: '1.3', effectiveOn: '2027-01-20' } }
let down = false
let served = STATUS
globalThis.fetch = async () => {
  if (down) throw new Error('down')
  return Response.json({ data: served })
}

const TYPES = { txt: 'text/plain', xml: 'application/xml', png: 'image/png', css: 'text/css', js: 'text/javascript' }
const ASSETS = {
  fetch: async (request) => {
    try {
      const { pathname } = new URL(request.url)
      const body = await readFile(new URL(`../dist${pathname}`, import.meta.url))
      return new Response(body, { headers: { 'Content-Type': TYPES[pathname.split('.').pop()] ?? 'application/octet-stream' } })
    } catch {
      return new Response(null, { status: 404 })
    }
  },
}

let statusUrl = 0
const get = (path, { env = {}, host = 'push.devcyjoon.tech', ...init } = {}) =>
  worker.fetch(new Request(`https://${host}${path}`, init), { ASSETS, RELEASE: 'abc123', STATUS_URL: `https://status.test/${statusUrl}`, ...env })

test('every address that must stay answers 200 with its type and headers', async () => {
  const versions = ['', '/1.3', '/1.4']
  const paths = ['/', '/support', '/bot', '/paid-terms', '/paid-terms/1.3', '/invite', '/invite/ABCD1234',
    ...['/terms', '/privacy'].flatMap((base) => [...versions, '/1.1'].map((v) => base + v)),
    ...['/privacy-consent', '/marketing-consent'].flatMap((base) => versions.map((v) => base + v))]
  for (const path of paths) {
    const response = await get(path)
    assert.equal(response.status, 200, path)
    assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8', path)
    assert.match(response.headers.get('cache-control'), /no-transform/, path)
    assert.equal(response.headers.get('x-release'), 'abc123', path)
    assert.match(response.headers.get('content-security-policy'), /default-src 'none'/, path)
    assert.equal(response.headers.get('x-robots-tag'), path.startsWith('/invite') ? 'noindex' : null, path)
  }
  const association = await get('/.well-known/apple-app-site-association')
  assert.equal(association.status, 200)
  assert.equal(association.headers.get('content-type'), 'application/json')
  assert.equal(await association.text(), ASSOCIATION_BODY)
})

test('workers.dev is not indexed and HEAD answers like GET without a body', async () => {
  assert.equal((await get('/', { host: 'push-landing.example.workers.dev' })).headers.get('x-robots-tag'), 'noindex')
  for (const path of ['/', '/jobs', '/nope']) {
    const [full, head] = [await get(path), await get(path, { method: 'HEAD' })]
    assert.equal(head.status, full.status, path)
    assert.equal(head.headers.get('location'), full.headers.get('location'), path)
    assert.equal(await head.text(), '')
  }
})

test('legal pages hold every word of their document, without script', async () => {
  for (const { kind, version, status, path } of legalStates()) {
    served = status ?? STATUS
    const body = await (await get(path)).text()
    const { doc } = legalView(kind, version, version && version !== '1.4' ? undefined : served)
    const words = [doc.title, ...[{ blocks: doc.intro }, ...doc.articles].flatMap(({ heading, blocks }) => [
      ...(heading ? [heading] : []),
      ...blocks.flatMap((block) => block.kind === 'paragraph' ? [block.text] : block.kind === 'list' ? block.items : [...block.columns, ...block.rows.flat()]),
    ])]
    for (const word of words) assert.ok(body.includes(escapeHtml(word)), `${path}: ${word.slice(0, 40)}`)
    assert.ok(!body.includes('<script'), path)
  }
  served = STATUS
})

test('canonical and noindex as on the old site', async () => {
  const cases = { '/terms/1.1': ['/terms/1.1', true], '/privacy/1.3': ['/privacy/1.3', true], '/terms/1.4': ['/terms', false], '/paid-terms/1.3': ['/paid-terms', false] }
  for (const [path, [canonical, noindex]] of Object.entries(cases)) {
    const body = await (await get(path)).text()
    assert.ok(body.includes(`canonical" href="https://push.devcyjoon.tech${canonical}"`), path)
    assert.equal(body.includes('content="noindex"'), noindex, path)
  }
})

test('the version follows the status, and an unreadable status never breaks a page', async () => {
  statusUrl += 1
  assert.match(await (await get('/terms')).text(), /버전 1\.4<\/p>/)
  statusUrl += 1
  down = true
  for (const path of ['/terms', '/terms/1.4', '/marketing-consent/1.4']) {
    const response = await get(path)
    assert.equal(response.status, 200, path)
    const body = await response.text()
    assert.match(body, /버전 1\.3<\/p>/, path)
    assert.match(body, new RegExp(`canonical" href="https://push.devcyjoon.tech${path.replace('/1.4', '')}"`), path)
    assert.equal(response.headers.get('cache-control'), 'no-store, no-transform', path)
  }
  down = false
  statusUrl += 1
  served = { version: '1.3', effectiveOn: '2027-01-20', previous: null }
  assert.equal((await get('/terms/1.4')).status, 404)
  served = STATUS
})

test('the last status received is kept while the server is away', async () => {
  const { releaseStatus } = await import('../worker/index.js')
  const url = 'https://status.test/kept'
  assert.equal((await releaseStatus(url, 0)).version, '1.4')
  down = true
  assert.equal((await releaseStatus(url, 3_600_000)).version, '1.4')
  down = false
})

test('old job-web addresses move to the new hosts with path and query', async () => {
  const cases = {
    '/jobs': 'https://personal.push.devcyjoon.tech/jobs',
    '/postings?q=a%20b': 'https://personal.push.devcyjoon.tech/jobs?q=a%20b',
    '/postings/12?ref=x': 'https://personal.push.devcyjoon.tech/postings/12?ref=x',
    '/Me/': 'https://personal.push.devcyjoon.tech/Me/',
    '/employer/anything/here': 'https://company.push.devcyjoon.tech/employer/anything/here',
    '/jobs?accountType=EMPLOYER': 'https://company.push.devcyjoon.tech/jobs?accountType=EMPLOYER',
    '/invites/tok?x=1': 'https://company.push.devcyjoon.tech/invites/tok?x=1',
    '/signup?accountType=EMPLOYER': 'https://company.push.devcyjoon.tech/signup?accountType=EMPLOYER',
    '/?accountType=EMPLOYER': 'https://company.push.devcyjoon.tech/?accountType=EMPLOYER',
  }
  for (const [path, location] of Object.entries(cases)) {
    const response = await get(path)
    assert.equal(response.status, 302, path)
    assert.equal(response.headers.get('location'), location, path)
  }
})

test('no address redirects away from our hosts', async () => {
  const hostile = ['//evil.com', '//evil.com/jobs', '/\\evil.com', '/%2F%2Fevil.com', '/%5Cevil.com', '/jobs/..%2f..%2fevil',
    '/employer//evil.com', '/employer/%2F%2Fevil.com', '/employer/@evil.com', '/profiles/%2F%2Fevil.com', '/jobs?next=//evil.com']
  for (const path of hostile) {
    const location = (await get(path)).headers.get('location')
    if (location) assert.match(new URL(location).origin, /^https:\/\/(personal|company)\.push\.devcyjoon\.tech$/, path)
  }
})

test('an invite code is escaped, never cached and never sent as a referrer', async () => {
  const response = await get('/invite/%3Cscript%3Ealert(1)%3C%2Fscript%3E')
  assert.equal(response.headers.get('cache-control'), 'no-store, no-transform')
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer')
  assert.ok(!(await response.text()).includes('<script>alert'))
  assert.match(await (await get('/invite/abcd1234')).text(), /pushbot:\/\/invite\/ABCD1234/)
  assert.equal((await get('/invite/a/b')).status, 404)
})

test('the invite page is drawn for the language and device of the request', async () => {
  const page = async (headers) => (await get('/invite/abcd1234', { headers })).text()
  const phone = await page({ 'accept-language': 'en-US,en;q=0.9', 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' })
  assert.match(phone, /<html lang="en">/)
  assert.match(phone, /<div data-device="ios">/)
  assert.match(phone, /<div data-device="computer" hidden>/)
  const mac = await page({ 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' })
  assert.match(mac, /class="wrap invite mac"/)
  assert.match(mac, /<div data-device="ios">/)
  const unknown = await page({})
  assert.match(unknown, /<html lang="ko">/)
  assert.match(unknown, /<div data-device="computer">/)
})

test('the only log line of the worker is a fixed text', async () => {
  const worker = await readFile(new URL('../worker/index.js', import.meta.url), 'utf8')
  assert.deepEqual(worker.match(/console\.\w+\([^)]*\)/g), ["console.warn('legal status request failed')"])
})

test('unknown addresses and leftovers of the old site', async () => {
  const missing = await get('/no/such/page')
  assert.equal(missing.status, 404)
  assert.match(await missing.text(), /페이지를 찾을 수 없어요/)
  const chunk = await get('/assets/index-abc.js')
  assert.equal(chunk.status, 404)
  assert.equal(chunk.headers.get('cache-control'), 'no-store')
  assert.equal((await get('/first-view.js')).status, 200)
  assert.equal((await get('/_report', { method: 'POST', body: '{}' })).status, 204)
  assert.equal((await get('/terms', { method: 'POST' })).status, 405)
  for (const path of ['/share.png', '/images/push-bot/shot-home-v3-660.webp', '/static/shots/home-v2-440.webp', '/static/shots/home-v2-660.webp', '/favicon.png', '/robots.txt', '/sitemap.xml']) {
    assert.equal((await get(path)).status, 200, path)
  }
})

test('the first page keeps what Google review reads', async () => {
  const body = await (await get('/')).text()
  const kept = ['Push Bot', 'Push의 iPhone 앱, 취업 준비를 맡기는 AI 비서',
    'Push는 채용 공고와 이력서를 한곳에서 보는 서비스예요. Push Bot은 Push의 iPhone 앱이고, 취업 준비를 맡기는 AI 비서예요.',
    '내가 동의하고 연결하면 Bot이 기본 캘린더의 일정을 읽어 질문에 답하고 빈 시간을 찾아요. 새 일정은 내가 확인한 뒤에만 넣어요. Google Drive에서는 내가 고른 파일만 읽어요. 둘 다 앱에서 언제든 연결을 끊을 수 있어요.',
    '개인정보 처리방침에서 자세히 보기', 'href="/privacy"', 'name="google-site-verification"']
  // Under the headline, open without a click.
  const hero = body.slice(body.indexOf('<h1'), body.indexOf('id="features"'))
  for (const text of ['AI 에이전트 Bot이 대신 Push해요', '지원은 내가 직접 해요', ...kept.slice(0, 3)]) assert.ok(hero.includes(text), text)
  for (const text of kept) assert.ok(body.includes(text), text)
})

test('no page promises what the product does not keep, and the font has every character', async () => {
  const landing = await (await get('/')).text()
  for (const phrase of ['모두 가려요', '저장하지 않아요', '한 번만 보내요']) assert.ok(!landing.includes(phrase), phrase)
  const charset = await readFile(new URL('../src/fonts-charset.txt', import.meta.url), 'utf8')
  const missing = [...charsOf(allPages())].filter((char) => !charset.includes(char))
  assert.deepEqual(missing, [], 'run `npm run fonts`')
})

test('a failed status request is logged once in five minutes, without address or code', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {})
  const { releaseStatus } = await import('../worker/index.js')
  const url = 'http://127.0.0.1:1/legal'
  down = true
  for (const now of [1e14, 1e14 + 60_000, 1e14 + 301_000]) await releaseStatus(url, now)
  down = false
  assert.deepEqual(warn.mock.calls.map((call) => call.arguments), [['legal status request failed'], ['legal status request failed']])
})
