// An English page is the finished Korean page with every text looked up in these tables. The key is the Korean text itself,
// so a Korean text that changes without its English fails test/english.test.mjs.
import { inviteLocale } from '../generated/invite-client.js'
import consents from './english/consents.json' with { type: 'json' }
import earlier from './english/earlier.json' with { type: 'json' }
import privacy from './english/privacy.json' with { type: 'json' }
import site from './english/site.json' with { type: 'json' }
import terms from './english/terms.json' with { type: 'json' }
import { escapeHtml } from './pages.js'

const TEXTS = new Map(Object.entries({ ...consents, ...terms, ...privacy, ...earlier, ...site }))

const lookUp = (text) => {
  const table = text.match(/^(.+) 표( \d+)?$/)
  const heading = table && TEXTS.get(table[1])
  return TEXTS.get(text) ?? (heading && `${heading}, table${table[2] ?? ''}`)
}

const swap = (raw) => {
  const text = raw.trim()
  const found = text && lookUp(text.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code)))
  return found ? raw.replace(text, () => escapeHtml(found)) : raw
}

export const localeOf = (url, headers) => {
  const asked = url.searchParams.get('lang')
  if (asked === 'ko' || asked === 'en') return asked
  const language = headers.get('Accept-Language')
  return language ? inviteLocale(language) : 'ko'
}

export const englishPage = (html) => html
  .replace('<html lang="ko">', '<html lang="en">')
  .replace('content="ko_KR"', 'content="en_US"')
  .replace(/(rel="canonical" href="|property="og:url" content=")([^"]+)/g, '$1$2?lang=en')
  .replace(/>([^<]+)</g, (_, raw) => `>${swap(raw)}<`)
  .replace(/ (aria-label|alt|content)="([^"]+)"/g, (_, name, raw) => ` ${name}="${swap(raw)}"`)
  .replace(/href="\?lang=en" lang="en"([^>]*)>English</, 'href="?lang=ko" lang="ko"$1>한국어<')

// A language chosen by hand stays while the person goes from page to page.
export const keepLanguage = (html, locale) => html.replace(/(<a [^>]*href="\/[^"?#]*)"/g, `$1?lang=${locale}"`)
