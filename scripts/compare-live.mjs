// npm run compare-live -- <other base> [<reference base>]
// Asks both for every address that must not change and compares status, type, cache, head tags and visible text.
import { chromium } from '@playwright/test'

const [other, reference = 'https://push.devcyjoon.tech'] = process.argv.slice(2)
if (!other) throw new Error('usage: npm run compare-live -- <base address>')

const versions = (base, list) => [base, ...list.map((version) => `${base}/${version}`)]
const PATHS = [
  '/', ...versions('/terms', ['1.1', '1.3', '1.4']), ...versions('/privacy', ['1.1', '1.3', '1.4']),
  ...versions('/paid-terms', ['1.3']), ...versions('/privacy-consent', ['1.3', '1.4']), ...versions('/marketing-consent', ['1.3', '1.4']),
  '/support', '/invite', '/invite/ABCD1234', '/.well-known/apple-app-site-association',
]

const ask = async (context, base, path) => {
  const response = await fetch(new URL(path, base), { redirect: 'manual' })
  const facts = {
    status: response.status,
    type: response.headers.get('content-type')?.replace(/\s/g, '').toLowerCase(),
    cache: path.startsWith('/.well-known') ? undefined : response.headers.get('cache-control'),
  }
  if (path.startsWith('/.well-known')) return { ...facts, text: await response.text() }
  // The first page is new on purpose: its words are checked by the test suite instead.
  if (path === '/') return facts
  const page = await context.newPage()
  await page.route('**/*', (route) => (['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()) ? route.continue() : route.abort()))
  await page.goto(new URL(path, base).href, { waitUntil: 'networkidle' })
  const text = await page.locator('main').innerText()
  const head = await page.evaluate(() => [document.title, ...['link[rel=canonical]', 'meta[name=robots]', 'meta[name=description]']
    .map((selector) => document.querySelector(selector)?.getAttribute(selector.startsWith('link') ? 'href' : 'content') ?? '-')].join(' | '))
  await page.close()
  return { ...facts, head, text: text.replaceAll(new URL(base).origin, '').replace(/\s+/g, ' ').trim() }
}

const around = (a, b) => {
  let at = 0
  while (a[at] === b[at]) at += 1
  return `at ${at}: ${JSON.stringify(a.slice(Math.max(0, at - 40), at + 60))} / ${JSON.stringify(b.slice(Math.max(0, at - 40), at + 60))}`
}

const started = Date.now()
const browser = await chromium.launch()
const context = await browser.newContext({ locale: 'ko-KR' })
const queue = [...PATHS]
let failures = 0
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let path = queue.shift(); path; path = queue.shift()) {
    const [a, b] = await Promise.all([ask(context, reference, path), ask(context, other, path)])
    const differing = Object.keys(a).filter((key) => a[key] !== b[key])
    if (!differing.length) continue
    failures += 1
    console.log(`DIFF ${path}`)
    for (const key of differing) console.log(`  ${key}: ${key === 'text' ? around(a.text, b.text ?? '') : `${a[key]} / ${b[key]}`}`)
  }
}))
await browser.close()
console.log(`${PATHS.length} addresses, ${failures} differ, ${Math.round((Date.now() - started) / 1000)} s`)
process.exitCode = failures ? 1 : 0
