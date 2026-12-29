import assert from 'node:assert/strict'
import { test } from 'node:test'
import worker from '../worker/index.js'
import { legalStates } from '../scripts/all-pages.mjs'
import { englishPage } from '../src/english.js'
import { invitePage, landingPage, legalPage } from '../src/pages.js'

const STATUS = { version: '1.4', effectiveOn: '2027-01-24', previous: { version: '1.3', effectiveOn: '2027-01-20' } }
globalThis.fetch = async () => Response.json({ data: STATUS })
const ASSETS = { fetch: async () => new Response(null, { status: 404 }) }
const ORIGIN = 'https://push.devcyjoon.tech'
const get = (path, language) =>
  worker.fetch(new Request(ORIGIN + path, language ? { headers: { 'Accept-Language': language } } : {}), { ASSETS, STATUS_URL: 'https://status.test/en' })
const text = async (path, language) => (await get(path, language)).text()

const PATHS = ['/', '/support', '/bot', '/terms', '/terms/1.1', '/terms/1.3', '/terms/1.4', '/privacy', '/privacy/1.1', '/privacy/1.3', '/privacy/1.4',
  '/privacy-consent', '/marketing-consent', '/paid-terms', '/paid-terms/1.3', '/invite', '/invite/ABCD1234', '/no-such-page']
const korean = (page) => page.replace('lang="ko"', '').replace('>한국어<', '><').match(/[^<>"]*[ㄱ-ㆎ가-힣][^<>"]*/g) ?? []

test('an English device gets no Korean on any page, in any state', async () => {
  for (const path of PATHS) {
    const page = await text(path, 'en-US,en;q=0.9')
    assert.match(page, /<html lang="en">/, path)
    assert.deepEqual(korean(page), [], path)
  }
  for (const state of legalStates()) assert.deepEqual(korean(englishPage(legalPage(state))), [], `${state.path} ${state.version}`)
  // The pages of the day the app is in the store.
  const app = 'https://apps.apple.com/app/id1'
  for (const page of [landingPage(app), invitePage({ code: 'ABCD1234', origin: ORIGIN, app, locale: 'en' })]) assert.deepEqual(korean(englishPage(page)), [])
})

test('the address decides the language, then the device, then Korean', async () => {
  const cases = [['/terms', undefined, 'ko'], ['/terms', 'ko-KR,ko;q=0.9,en;q=0.8', 'ko'], ['/terms', 'en-US', 'en'], ['/terms', 'ja-JP', 'en'],
    ['/terms?lang=en', 'ko-KR', 'en'], ['/terms?lang=ko', 'en-US', 'ko'], ['/terms?lang=xx', 'en-US', 'en'], ['/invite/ABCD1234?lang=en', 'ko-KR', 'en']]
  for (const [path, language, locale] of cases) {
    const response = await get(path, language)
    assert.equal(response.headers.get('content-language'), locale, `${path} ${language}`)
    assert.equal(response.headers.get('vary'), 'Accept-Language', path)
    assert.ok((await response.text()).includes(`<html lang="${locale}">`), `${path} ${language}`)
  }
})

test('a chosen language stays from page to page, and each page links to the other one', async () => {
  for (const path of ['/', '/support', '/terms']) {
    assert.match(await text(path), /href="\?lang=en" lang="en"[^>]*>English</, path)
    assert.match(await text(path, 'en-US'), /href="\?lang=ko" lang="ko"[^>]*>한국어</, path)
    assert.ok((await text(`${path}?lang=en`, 'ko-KR')).includes('href="/privacy?lang=en"'), path)
    assert.ok((await text(path, 'en-US')).includes('href="/privacy"'), path)
  }
})

test('search engines find both languages', async () => {
  const page = await text('/terms', 'en-US')
  assert.ok(page.includes(`rel="canonical" href="${ORIGIN}/terms?lang=en"`))
  assert.ok(page.includes(`hreflang="ko" href="${ORIGIN}/terms"`))
  assert.ok(page.includes(`hreflang="en" href="${ORIGIN}/terms?lang=en"`))
  assert.ok(!(await text('/terms/1.1')).includes('hreflang'))
})

test('the English first page names the prices of the US store first', async () => {
  const page = await text('/', 'en-US')
  for (const price of ['$30.00', '$100.00', '$10.00']) assert.ok(page.includes(price), price)
  assert.ok(!/\.99/.test(page))
  assert.ok(!(await text('/')).includes('$30'))
})
