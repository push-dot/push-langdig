import {
  INVITE_COPY, LEGAL_OPERATOR, LEGAL_PATH, LEGAL_TABS, SUPPORT, SUPPORT_EMAIL,
  appInviteUrl, businessLines, inviteUrl, legalEffectiveLabel, legalView,
} from '../generated/texts.js'
import { encode } from 'uqr'
import { APP_STORE_URL, BOT_AGENT, ORIGIN } from './constants.js'
import { landingParts } from './landing.js'

export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
const GOOGLE_VERIFICATION = "fNqfKFK6jl8O2VS2e_-_UDHnz_m5QNEdRmWlnVOJQNg"
const DESCRIPTION = '공고 분석부터 서류 수정, 지원 관리까지. 취업 준비를 맡기는 AI 비서 Push Bot을 iPhone에서 만나 보세요.'
const e = escapeHtml
const link = (to, text, className = 'link') => `<a class="${className}" href="${e(to)}">${e(text)}</a>`

const FOOTER_LINKS = [
  ['/terms', '이용약관'], ['/privacy', '개인정보 처리방침'], ['/paid-terms', '유료 서비스 이용약관'], ['/support', '고객 지원'],
]

const siteHeader = `<a class="skip" href="#content">본문으로 건너뛰기</a>
<header class="wrap flex flex-wrap items-center justify-between gap-3 py-4">
<a class="wordmark" href="/">Push Bot</a>
</header>`

const siteFooter = () => `<footer class="wrap border-t border-ink/10 py-10 text-sm text-ink/70">
<nav aria-label="약관과 고객 지원"><ul class="flex flex-wrap gap-x-5">
${FOOTER_LINKS.map(([to, text]) => `<li>${link(to, text, to === '/privacy' ? 'footlink font-bold' : 'footlink')}</li>`).join('\n')}
<li><a class="footlink" href="?lang=en" lang="en">English</a></li>
</ul></nav>
<address class="mt-3 not-italic"><ul class="flex flex-wrap gap-x-4 gap-y-1">
${businessLines(LEGAL_OPERATOR).map((line) => `<li>${e(line)}</li>`).join('\n')}
</ul></address>
<p class="mt-3">© 2026 Push</p>
</footer>`

const layout = ({ title, description = DESCRIPTION, path, noindex, image = '/share.png', head = '', body, foot = '', icon = ['/favicon.png', '/apple-touch-icon.png'], bodyClass = 'bg-paper font-sans text-ink antialiased', lang = 'ko', header = siteHeader, footer = siteFooter() }) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Push">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${ORIGIN}${e(path)}">
<meta property="og:image" content="${ORIGIN}${image}">
<meta name="twitter:card" content="${image === '/share.png' ? 'summary_large_image' : 'summary'}">
<link rel="canonical" href="${ORIGIN}${e(path)}">
${noindex ? '<meta name="robots" content="noindex">\n' : `<link rel="alternate" hreflang="ko" href="${ORIGIN}${e(path)}">\n<link rel="alternate" hreflang="en" href="${ORIGIN}${e(path)}?lang=en">\n<link rel="alternate" hreflang="x-default" href="${ORIGIN}${e(path)}">\n`}<link rel="icon" type="image/png" href="${icon[0]}">
<link rel="apple-touch-icon" href="${icon[1]}">
<link rel="preload" href="/static/fonts/pretendard.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/static/site.css">
${head}</head>
<body class="${bodyClass}">
${header}
${body}
${footer}
${foot}</body>
</html>
`

export const landingPage = (app) => {
  const { header, main, footer } = landingParts(app)
  return layout({
    title: 'Push Bot — 취업 준비를 맡기는 AI 비서',
    path: '/',
    head: `<meta name="google-site-verification" content="${GOOGLE_VERIFICATION}">\n`,
    icon: ['/static/app-icon.png', '/static/apple-touch-icon.png'],
    bodyClass: 'noise bg-paper font-sans text-ink antialiased',
    header,
    body: main,
    footer,
  })
}

const document_ = ({ main, ...meta }) => layout({ ...meta, body: `<main id="content" tabindex="-1" class="wrap doc">\n${main}\n</main>` })

const block = (item, label) => {
  if (item.kind === 'paragraph') return `<p>${e(item.text)}</p>`
  if (item.kind === 'list') {
    const tag = item.ordered ? 'ol' : 'ul'
    return `<${tag}>${item.items.map((text) => `<li>${e(text)}</li>`).join('')}</${tag}>`
  }
  const row = (cells, cell) => `<tr>${cells.map((text) => `<${cell}>${e(text)}</${cell.split(' ')[0]}>`).join('')}</tr>`
  return `<div class="table-wrap" role="region" aria-label="${e(label)}" tabindex="0"><table><thead>${row(item.columns, 'th scope="col"')}</thead><tbody>${item.rows.map((cells) => row(cells, 'td')).join('')}</tbody></table></div>`
}

const blocks = (list, name) => {
  const tables = list.filter((item) => item.kind === 'table')
  return list.map((item) => block(item, tables.length > 1 ? `${name} 표 ${tables.indexOf(item) + 1}` : `${name} 표`)).join('\n')
}

const LEGAL_META = {
  terms: ['이용약관', 'Push를 쓸 때 서로 지킬 약속을 확인해요.'],
  privacy: ['개인정보 처리방침', 'Push가 어떤 정보를 어떻게 다루는지 확인해요.'],
  privacyConsent: ['개인정보 수집·이용 동의', '가입할 때 모으는 개인정보와 쓰는 목적을 확인해요.'],
  marketingConsent: ['마케팅 정보 수신 동의', '혜택과 소식을 받을 때 동의하는 내용을 확인해요.'],
  paidTerms: ['유료 서비스 이용약관', '유료 서비스의 결제, 해지, 환불 기준을 확인해요.'],
}

export const legalPage = ({ kind, version, status, path, noindex }) => {
  const { doc, notes } = legalView(kind, version, status)
  const tabs = LEGAL_TABS.some((tab) => tab.kind === kind)
    ? `<nav class="tabs" aria-label="약관"><ul>${LEGAL_TABS.map((tab) => `<li><a href="${tab.to}"${tab.kind === kind ? ' aria-current="page"' : ''}>${tab.label}</a></li>`).join('')}</ul></nav>`
    : ''
  const note = (segments) => `<p class="note">${segments.map(({ text, to }) => (to ? link(to, text) : e(text))).join('')}</p>`
  return document_({
    title: `${LEGAL_META[kind][0]} · Push`,
    description: LEGAL_META[kind][1],
    path,
    noindex,
    main: `<article>
${tabs}
<h1>${e(doc.title)}</h1>
<p class="note">${e(legalEffectiveLabel(doc))}</p>
${notes.map(note).join('\n')}
<div class="legal">
${blocks(doc.intro, doc.title)}
${doc.articles.map((article) => `<section>\n<h2>${e(article.heading)}</h2>\n${blocks(article.blocks, article.heading)}\n</section>`).join('\n')}
</div>
</article>`,
  })
}

export const legalKindOf = (segment) => Object.keys(LEGAL_PATH).find((kind) => LEGAL_PATH[kind] === `/${segment}`)

const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`
const section = (title, content) => `<section>\n<h2>${e(title)}</h2>\n${content}\n</section>`

export const supportPage = () => document_({
  title: '고객 지원 · Push',
  description: 'Push와 Push Bot 문의 방법과 자주 묻는 질문이에요.',
  path: '/support',
  main: `<article>
<h1>${e(SUPPORT.title)}</h1>
<p class="note">${e(SUPPORT.intro)}</p>
<div class="legal">
${section(SUPPORT.services.heading, list(SUPPORT.services.items.map(e)))}
${section(SUPPORT.contact.heading, `<p>${e(SUPPORT.contact.body)}</p>\n<p>${e(SUPPORT.contact.mailLabel)}: ${link(`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL)}</p>`)}
${SUPPORT.faqGroups.map((group) => section(group.heading, group.items.map((item) => `<div><h3>${e(item.question)}</h3><p>${e(item.answer)}</p></div>`).join('\n'))).join('\n')}
${section(SUPPORT.legal.heading, list(SUPPORT.legal.links.map(({ to, label }) => link(to, label))))}
${section(SUPPORT.operator.heading, list(SUPPORT.operator.lines.map(e)))}
</div>
</article>`,
})

export const botPage = () => document_({
  title: 'PushBot 안내 · Push',
  description: 'PushBot이 웹페이지를 읽는 방식과 읽지 않게 하는 방법이에요.',
  path: '/bot',
  main: `<article>
<h1>PushBot 안내</h1>
<div class="legal">
<p>PushBot은 Push Bot이 웹페이지를 읽을 때 쓰는 이름이에요.</p>
<p>Push Bot을 쓰는 사람이 맡긴 일을 할 때 읽어요. 누구나 열 수 있는 페이지를 읽고, 로그인하거나 양식을 보내지 않아요.</p>
<pre><code>${e(BOT_AGENT)}</code></pre>
<section>
<h2>읽지 않게 하는 방법</h2>
<p>PushBot은 웹페이지를 읽기 전에 robots.txt를 확인하고, PushBot이나 *에 막아 둔 주소는 읽지 않아요.</p>
<p>읽지 않게 하려면 robots.txt에 이렇게 적어 주세요.</p>
<pre><code>User-agent: PushBot
Disallow: /</code></pre>
<p>바꾼 규칙은 늦어도 1시간 뒤부터 따라요. robots.txt가 없거나, 200이 아닌 답이 오거나, 5초 안에 답이 없으면 읽어도 되는 것으로 봐요.</p>
</section>
<section>
<h2>문의하기</h2>
<p>${link(`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL)}</p>
</section>
</div>
</article>`,
})

const qr = (value, label) => {
  const { data, size } = encode(value, { ecc: 'M', border: 0 })
  const dimension = size + 8
  const path = data.flatMap((row, y) => row.map((on, x) => (on ? `M${x + 4} ${y + 4}h1v1h-1z` : ''))).join('')
  return `<svg class="qr" role="img" aria-label="${e(label)}" viewBox="0 0 ${dimension} ${dimension}" shape-rendering="crispEdges"><rect width="${dimension}" height="${dimension}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`
}

// Language and device are drawn from the request, so invite.js changes nothing after the first picture.
// An iPad can call itself a Mac: a Mac gets both blocks and styles.css shows one by the pointer.
export const invitePage = ({ code, origin, app = APP_STORE_URL, locale = 'ko', device = 'computer', mac = false }) => {
  const copy = INVITE_COPY[locale]
  const block = (name) => `<div data-device="${name}"${name === device || (mac && name === 'ios') ? '' : ' hidden'}>`
  const live = app !== ''
  const webUrl = inviteUrl(origin, code)
  const text = (key, tag, className = '') => `<${tag}${className ? ` class="${className}"` : ''} data-copy="${key}">${e(copy[key])}</${tag}>`
  const open = (className) => `<a class="${className}" href="${e(appInviteUrl(code))}" data-copy="openApp">${e(copy.openApp)}</a>`
  const install = text(live ? 'installLine' : 'pendingLine', 'p')
  return layout({
    title: INVITE_COPY.ko.title,
    description: INVITE_COPY.ko.lead,
    lang: locale,
    path: '/',
    noindex: true,
    image: '/icon-512.png',
    foot: '<script src="/static/invite.js"></script>\n',
    body: `<main id="content" tabindex="-1" class="wrap invite${mac ? ' mac' : ''}">
${text('title', 'h1', 'h2')}
${text('lead', 'p', 'mt-3 text-ink/70')}
${block('android')}${text('android', 'p')}</div>
${block('computer')}
${qr(webUrl, copy.qrAlt)}
${text('qrLine', 'p')}
${install}
</div>
${block('ios')}
${live ? `<a class="btn" href="${e(app)}" data-store="${e(webUrl)}" data-copy="storeButton">${e(copy.storeButton)}</a>\n${open('btn-quiet')}` : open('btn')}
${install}
${text('copied', 'p', 'copied').replace('<p', '<p role="status" hidden')}
</div>
</main>`,
  })
}

export const notFoundPage = (path) => document_({
  title: '페이지를 찾을 수 없어요 · Push',
  path,
  noindex: true,
  main: `<h1>페이지를 찾을 수 없어요</h1>\n<p class="note">${link('/', '첫 화면으로 가기')}</p>`,
})
