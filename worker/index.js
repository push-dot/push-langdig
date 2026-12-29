import { ASSOCIATION_BODY, LEGAL_VERSION, LEGAL_VERSION_11, LEGAL_VERSION_14, asksLegalStatus, inviteLinkCode } from '../generated/texts.js'
import { inviteDevice } from '../generated/invite-client.js'
import { HOSTS, ORIGIN, STATUS_FRESH_MS, STATUS_TIMEOUT_MS, STATUS_URL, STATUS_WARN_MS } from '../src/constants.js'
import { englishPage, keepLanguage, localeOf } from '../src/english.js'
import { botPage, invitePage, landingPage, legalKindOf, legalPage, notFoundPage, supportPage } from '../src/pages.js'
import { movedHost } from '../src/routes.js'

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'microphone=(), geolocation=(), usb=()',
}
const HTML_CACHE = 'public, max-age=0, must-revalidate, no-transform'
const INVITE_HEADERS = { 'Cache-Control': 'no-store, no-transform', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' }

const html = (body, status = 200, headers = {}) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': HTML_CACHE, ...headers } })

const DATE = /^\d{4}-\d{2}-\d{2}$/

export const parseStatus = (data) => {
  if (typeof data?.version !== 'string' || !DATE.test(data.effectiveOn)) return undefined
  const previous = typeof data.previous?.version === 'string' ? { version: data.previous.version } : null
  return { version: data.version, effectiveOn: data.effectiveOn, previous }
}

// The last value received outlives a failed request: in this isolate, and in the edge cache where one exists.
let last
let warned = -Infinity
const warnStatusFailed = (now) => {
  if (now - warned < STATUS_WARN_MS) return
  warned = now
  console.warn('legal status request failed')
}
const CACHE_KEY = `${ORIGIN}/__legal-status`

export const releaseStatus = async (url = STATUS_URL, now = Date.now()) => {
  if (last?.url === url && now - last.at < STATUS_FRESH_MS) return last.value
  const cache = globalThis.caches?.default
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(STATUS_TIMEOUT_MS) })
    const value = response.ok ? parseStatus((await response.json()).data) : undefined
    if (value) {
      last = { url, at: now, value }
      await cache?.put(CACHE_KEY, new Response(JSON.stringify(value), { headers: { 'Cache-Control': 'max-age=31536000' } }))
      return value
    }
    warnStatusFailed(now)
  } catch {
    warnStatusFailed(now)
  }
  if (last?.url === url) return last.value
  return (await cache?.match(CACHE_KEY))?.json()
}

const legal = async (kind, version, env) => {
  const asks = asksLegalStatus(kind, version)
  const status = asks ? await releaseStatus(env.STATUS_URL || undefined) : undefined
  const base = `/${kind.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
  // Without a status nobody knows what 1.4 is, so its address shows the text in force, uncached.
  if (asks && !status) return html(legalPage({ kind, path: base }), 200, { 'Cache-Control': 'no-store, no-transform' })
  if (version === LEGAL_VERSION_14 && status.version !== LEGAL_VERSION_14) return undefined
  // As fo-web: an older version is its own page and not indexed; the newest and the paid terms point at the plain address.
  const older = kind !== 'paidTerms' && (version === LEGAL_VERSION || version === LEGAL_VERSION_11)
  return html(legalPage({ kind, version, status, path: older ? `${base}/${version}` : base, noindex: older }))
}

const LEGAL_ADDRESS = /^\/(terms|privacy|privacy-consent|marketing-consent|paid-terms)(?:\/([^/]+))?$/

const versionsOf = (kind) => {
  if (kind === 'paidTerms') return [LEGAL_VERSION]
  const rest = [LEGAL_VERSION, LEGAL_VERSION_14]
  return kind === 'terms' || kind === 'privacy' ? [LEGAL_VERSION_11, ...rest] : rest
}

const decode = (segment) => {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

const page = async (url, env, asked) => {
  // As fo-web matched: any letter case, any number of trailing slashes.
  const trimmed = url.pathname.replace(/(?<=.)\/+$/, '')
  const key = trimmed.toLowerCase()

  const invite = key.match(/^\/invite(\/[^/]+)?$/)
  if (invite) {
    const code = decode(trimmed.split('/')[2] ?? '')
    const locale = localeOf(url, asked)
    const agent = asked.get('User-Agent') ?? ''
    const device = inviteDevice(agent, 0)
    const mac = device === 'computer' && /Macintosh/i.test(agent)
    return html(invitePage({ code, origin: url.origin, locale, device, mac }), 200, INVITE_HEADERS)
  }

  const legalMatch = key.match(LEGAL_ADDRESS)
  const kind = legalMatch && legalKindOf(legalMatch[1])
  const known = kind && (!legalMatch[2] || versionsOf(kind).includes(legalMatch[2]))
  const host = movedHost(key)

  // Only for "/" and pages that move anyway: a page this site owns answers here, or company would send it straight back.
  if ((key === '/' || host || key === '/postings') && url.searchParams.get('accountType') === 'EMPLOYER') return moved(HOSTS.company, url.pathname, url)
  if (key === '/postings') return moved(HOSTS.personal, '/jobs', url)
  if (host) return moved(HOSTS[host], url.pathname, url)
  if (key === '/') return html(landingPage())
  if (key === '/support') return html(supportPage())
  if (key === '/bot') return html(botPage())
  if (known) return legal(kind, legalMatch[2], env)
  return undefined
}

// The host is one of two constants and the path starts with "/", so this cannot leave our sites.
const moved = (host, path, url) =>
  new Response(null, { status: 302, headers: { Location: `${host}${path}${url.search}`, 'Cache-Control': 'no-store' } })

const answer = async (request, env) => {
  const url = new URL(request.url)
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    // Old tabs of the job site still send error reports here. Accepted and dropped unread.
    if (request.method === 'POST' && url.pathname === '/_report') return new Response(null, { status: 204 })
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  if (url.pathname === '/.well-known/apple-app-site-association') {
    return new Response(ASSOCIATION_BODY, { headers: { 'Content-Type': 'application/json' } })
  }
  // A tab of the old site reloads when a chunk is gone, and must not cache the miss.
  if (url.pathname.startsWith('/assets/')) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  if (url.pathname === '/first-view.js') {
    return new Response('', { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' } })
  }
  if (url.pathname === '/favicon.ico') return env.ASSETS.fetch(new URL('/static/app-icon.png', url))
  const own = await page(url, env, request.headers)
  if (own) return own
  const file = await env.ASSETS.fetch(new Request(url, { method: 'GET', headers: request.headers }))
  return file.status === 404 ? html(notFoundPage('/'), 404, { 'Cache-Control': 'no-store, no-transform' }) : file
}

const inLanguage = async (response, request) => {
  if (!response.headers.get('Content-Type')?.startsWith('text/html')) return response
  const url = new URL(request.url)
  const locale = localeOf(url, request.headers)
  const korean = await response.text()
  const body = locale === 'en' ? englishPage(korean) : korean
  const headers = new Headers(response.headers)
  headers.set('Content-Language', locale)
  headers.set('Vary', 'Accept-Language')
  return new Response(url.searchParams.get('lang') === locale ? keepLanguage(body, locale) : body, { status: response.status, headers })
}

export default {
  fetch: async (request, env) => {
    const response = await inLanguage(await answer(request, env), request)
    const headers = new Headers(response.headers)
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) if (name !== 'Referrer-Policy' || !headers.has(name)) headers.set(name, value)
    headers.set('X-Release', env.RELEASE || 'dev')
    if (new URL(request.url).hostname.endsWith('.workers.dev')) headers.set('X-Robots-Tag', 'noindex')
    return new Response(request.method === 'HEAD' ? null : response.body, { status: response.status, headers })
  },
}
