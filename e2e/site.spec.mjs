import { createRequire } from 'node:module'
import { devices, expect, test } from '@playwright/test'

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const PAGES = ['/', '/terms', '/privacy', '/paid-terms', '/privacy-consent', '/marketing-consent', '/terms/1.1', '/support', '/bot', '/invite/ABCD1234', '/no-such-page']
const WIDTHS = [320, 390, 768, 1280, 1920]

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

for (const path of PAGES) {
  test(`${path} fits every width, loads only from us and does not shift @webkit`, async ({ page, baseURL }) => {
    const foreign = []
    const errors = []
    page.on('request', (request) => request.url().startsWith(baseURL) || foreign.push(request.url()))
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => message.text().includes('Content Security Policy') && errors.push(message.text()))
    await page.addInitScript(() => {
      window.shift = 0
      if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => (window.shift += entry.value))).observe({ type: 'layout-shift', buffered: true })
    })
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path, { waitUntil: 'networkidle' })
      expect(await overflow(page), `${width}px`).toBeLessThanOrEqual(0)
      expect(await page.evaluate(() => window.shift), `${width}px shift`).toBeLessThan(0.02)
    }
    expect(foreign).toEqual([])
    expect(errors).toEqual([])
  })

  test(`${path} has no serious axe finding and works with text at 200%`, async ({ page }) => {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path)
      // CSP blocks an injected script, evaluate does not.
      await page.evaluate((await import('node:fs')).readFileSync(AXE, 'utf8'))
      const found = await page.evaluate(async () => (await window.axe.run()).violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes[0].target}`))
      expect(found).toEqual([])
      await page.evaluate(() => document.documentElement.style.setProperty('font-size', '200%'))
      expect(await overflow(page), `${width}px at 200%`).toBeLessThanOrEqual(0)
    }
  })
}

test('keyboard reaches every link and shows where it is', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await expect(page.locator('.skip')).toBeInViewport()
  const links = await page.locator('a[href]').count()
  const seen = new Set()
  for (let step = 0; step < links + 2; step += 1) {
    const at = await page.evaluate(() => {
      const node = document.activeElement
      return node?.matches('a') ? [node.outerHTML + node.getBoundingClientRect().top + window.scrollY, getComputedStyle(node).outlineStyle] : null
    })
    if (at) {
      seen.add(at[0])
      expect(at[1]).toBe('solid')
    }
    await page.keyboard.press('Tab')
  }
  expect(seen.size).toBeGreaterThanOrEqual(links)
})

test.describe('invite on a phone', () => {
  const { defaultBrowserType, ...phone } = devices['iPhone 14']
  test.use(phone)

  test('an iPhone gets the button that opens the app, in its language @webkit', async ({ page }) => {
    await page.goto('/invite/abcd1234')
    await expect(page.getByRole('link', { name: /Open in the app|앱에서 열기/ })).toHaveAttribute('href', 'pushbot://invite/ABCD1234')
    await expect(page.locator('[data-device="computer"]')).toBeHidden()
  })
})

test('a computer gets the QR code @webkit', async ({ page }) => {
  await page.goto('/invite/abcd1234')
  await expect(page.locator('.qr')).toBeVisible()
  await expect(page.locator('[data-device="ios"]')).toBeHidden()
})
