import { createRequire } from 'node:module'
import { devices, expect, test } from '@playwright/test'
import { invitePage, landingPage } from '../src/pages.js'

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const PAGES = ['/', '/terms', '/privacy', '/paid-terms', '/privacy-consent', '/marketing-consent', '/terms/1.1', '/support', '/bot', '/invite/ABCD1234', '/no-such-page', '/?lang=en', '/terms?lang=en', '/privacy?lang=en', '/paid-terms?lang=en', '/support?lang=en', '/bot?lang=en', '/invite/ABCD1234?lang=en']
const WIDTHS = [320, 390, 768, 1280, 1920]

// The fonts and scripts arrive after the first picture, as on a slow phone net.
const holdBack = (page) => page.route(/\.(woff2|js)$/, async (route) => {
  await new Promise((done) => setTimeout(done, 300))
  await route.continue()
})

const countShift = (page) => page.addInitScript(() => {
  window.shift = 0
  if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return
  new PerformanceObserver((list) => list.getEntries().forEach((entry) => (window.shift += entry.value))).observe({ type: 'layout-shift', buffered: true })
})

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

for (const path of PAGES) {
  test(`${path} fits every width, loads only from us and does not shift @webkit`, async ({ page, baseURL }) => {
    const foreign = []
    const errors = []
    page.on('request', (request) => request.url().startsWith(baseURL) || foreign.push(request.url()))
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => message.text().includes('Content Security Policy') && errors.push(message.text()))
    await countShift(page)
    await holdBack(page)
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

for (const name of ['iPhone 14', 'Pixel 5']) {
  for (const locale of ['ko-KR', 'en-US']) {
    test.describe(`invite on ${name} in ${locale}`, () => {
      const { defaultBrowserType, ...phone } = devices[name]
      test.use({ ...phone, locale })

      test('stays still while the script is late', async ({ page }) => {
        await countShift(page)
        await holdBack(page)
        for (const width of [320, 390]) {
          await page.setViewportSize({ width, height: 800 })
          await page.goto('/invite/abcd1234', { waitUntil: 'networkidle' })
          expect(await page.evaluate(() => window.shift), `${width}px shift`).toBeLessThan(0.02)
        }
      })
    })
  }
}

for (const [name, touch] of [['an iPad that calls itself a Mac', true], ['a Mac', false]]) {
  test.describe(name, () => {
    test.use({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', hasTouch: touch, isMobile: touch, locale: 'ko-KR' })

    test('sees its own block at once and stays still while the script is late', async ({ page }) => {
      await countShift(page)
      await holdBack(page)
      if (touch) await page.addInitScript(() => Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 }))
      for (const width of [768, 1280]) {
        await page.setViewportSize({ width, height: 1024 })
        await page.goto('/invite/abcd1234', { waitUntil: 'networkidle' })
        await expect(page.locator(`[data-device="${touch ? 'ios' : 'computer'}"]`)).toBeVisible()
        await expect(page.locator(`[data-device="${touch ? 'computer' : 'ios'}"]`)).toBeHidden()
        expect(await page.evaluate(() => window.shift), `${width}px shift`).toBeLessThan(0.02)
      }
    })
  })
}

test('no mask fades the words of the first page', async ({ page }) => {
  await page.goto('/')
  const masked = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((node) => node.textContent.trim() && getComputedStyle(node).maskImage !== 'none').map((node) => node.tagName))
  expect(masked).toEqual([])
})

test('keyboard reaches every link and shows where it is, and opens a question', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: '본문으로 건너뛰기' })).toBeFocused()
  await expect(page.getByRole('link', { name: '본문으로 건너뛰기' })).toBeInViewport()
  const links = await page.locator('a[href]').count()
  const seen = new Set()
  for (let step = 0; step < links + (await page.locator("summary").count()) + 2; step += 1) {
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
  expect(seen.size).toBeGreaterThanOrEqual(await page.locator('a[href]:visible').count())
  const question = page.locator('#faq summary').first()
  await question.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#faq details').first()).toHaveAttribute('open', '')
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

// The release day fills APP_STORE_URL in src/constants.js. These give it a value now.
// Not apps.apple.com: WebKit on macOS hands those addresses to the App Store instead of loading them.
const STORE = 'https://store.example/app'
const withStore = async (page, path, html) => {
  await page.route(path, async (route) => route.fulfill({ response: await route.fetch(), body: html }))
  await page.route(`${STORE}*`, (route) => route.fulfill({ contentType: 'text/html', body: 'store' }))
}

test.describe('with an App Store address', () => {
  const { defaultBrowserType, ...phone } = devices['iPhone 14']
  test.use(phone)

  // WebKit under Playwright does not repeat a visit to the same store address, so each half has its own test.
  test('an invited iPhone goes to the store once, then stays with both buttons @webkit', async ({ page, baseURL }) => {
    await withStore(page, '**/invite/abcd1234', invitePage({ code: 'abcd1234', origin: baseURL, app: STORE }))
    await page.goto('/invite/abcd1234')
    await page.waitForURL(STORE)
    await page.goto('/invite/abcd1234', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/invite/)
    await expect(page.getByRole('link', { name: /Open in the app|앱에서 열기/ })).toBeVisible()
    await expect(page.locator('[data-store]')).toHaveAttribute('href', STORE)
  })

  test('the store button keeps the invite link and opens the store @webkit', async ({ page, baseURL }) => {
    await page.addInitScript(() => sessionStorage.setItem(`push:invite:store-jump:${location.pathname}`, '1'))
    await withStore(page, '**/invite/abcd1234', invitePage({ code: 'abcd1234', origin: baseURL, app: STORE }))
    await page.goto('/invite/abcd1234')
    await page.locator('[data-store]').click()
    await page.waitForURL(STORE)
  })

  test('the first page links to the store instead of saying it is coming', async ({ page }) => {
    await withStore(page, (url) => url.pathname === '/', landingPage(STORE))
    await page.goto('/')
    await expect(page.locator(`#top a[href="${STORE}"]`)).toBeVisible()
    await expect(page.getByText('출시 준비 중')).toHaveCount(0)
  })
})

test('a computer gets the QR code @webkit', async ({ page }) => {
  await page.goto('/invite/abcd1234')
  await expect(page.locator('.qr')).toBeVisible()
  await expect(page.locator('[data-device="ios"]')).toBeHidden()
})

test('no word breaks in the middle of a line on a phone @webkit', async ({ page }) => {
  for (const width of [320, 360, 390, 414]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const split = await page.evaluate(() => {
      for (const details of document.querySelectorAll('details')) details.open = true
      const broken = []
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let node; (node = walker.nextNode()); ) {
        for (const word of node.textContent.matchAll(/\S+/g)) {
          const range = document.createRange()
          range.setStart(node, word.index)
          range.setEnd(node, word.index + word[0].length)
          const lines = new Set([...range.getClientRects()].filter((rect) => rect.width).map((rect) => Math.round(rect.top)))
          if (lines.size > 1) broken.push(word[0])
        }
      }
      return broken
    })
    expect(split, `at ${width}px`).toEqual([])
  }
})

test('every question ends with a question mark and the icon answers at /favicon.ico', async ({ page, request }) => {
  await page.goto('/')
  for (const question of await page.locator('summary').allInnerTexts()) if (!/메뉴/.test(question) && question.trim()) expect(question.trim()).toMatch(/\?/)
  const icon = await request.get('/favicon.ico')
  expect(icon.status()).toBe(200)
  expect(icon.headers()['content-type']).toBe('image/png')
})
