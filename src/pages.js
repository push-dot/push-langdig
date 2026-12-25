import {
  INVITE_COPY, LEGAL_OPERATOR, LEGAL_PATH, LEGAL_TABS, SUPPORT, SUPPORT_EMAIL,
  appInviteUrl, businessLines, inviteUrl, legalEffectiveLabel, legalView,
} from '../generated/texts.js'
import { encode } from 'uqr'
import { APP_STORE_PENDING, APP_STORE_URL, BOT_AGENT, ORIGIN } from './constants.js'
import { DESCRIPTION, FAQS, FEATURES, GOOGLE_VERIFICATION, HERO, PLANS, STEPS } from './landing-texts.js'

export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
const e = escapeHtml
const link = (to, text, className = 'link') => `<a class="${className}" href="${e(to)}">${e(text)}</a>`

const FOOTER_LINKS = [
  ['/terms', '이용약관'], ['/privacy', '개인정보 처리방침'], ['/paid-terms', '유료 서비스 이용약관'], ['/support', '고객 지원'],
]

const layout = ({ title, description = DESCRIPTION, path, noindex, image = '/share.png', head = '', nav = '', body, foot = '' }) => `<!doctype html>
<html lang="ko">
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
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="icon" type="image/png" sizes="32x32" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/static/fonts/pretendard.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/static/site.css">
${head}</head>
<body class="bg-paper font-sans text-ink antialiased">
<a class="skip" href="#content">본문으로 건너뛰기</a>
<header class="wrap flex flex-wrap items-center justify-between gap-3 py-4">
<a class="wordmark" href="/">Push Bot</a>
${nav}</header>
${body}
<footer class="wrap border-t border-ink/10 py-10 text-sm text-ink/70">
<nav aria-label="약관과 고객 지원"><ul class="flex flex-wrap gap-x-5">
${FOOTER_LINKS.map(([to, text]) => `<li>${link(to, text, to === '/privacy' ? 'footlink font-bold' : 'footlink')}</li>`).join('\n')}
</ul></nav>
<address class="mt-3 not-italic"><ul class="flex flex-wrap gap-x-4 gap-y-1">
${businessLines(LEGAL_OPERATOR).map((line) => `<li>${e(line)}</li>`).join('\n')}
</ul></address>
<p class="mt-3">© 2026 Push</p>
</footer>
${foot}</body>
</html>
`

const shot = (name, alt, eager) => `<img class="phone" src="/static/shots/${name}-660.webp" srcset="/static/shots/${name}-440.webp 440w, /static/shots/${name}-660.webp 660w" sizes="(min-width: 768px) 300px, 72vw" width="660" height="1434" alt="${e(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`

const storeAction = () =>
  APP_STORE_URL ? link(APP_STORE_URL, 'App Store에서 받기', 'btn') : `<p class="pending">${APP_STORE_PENDING}</p>`

const heading = (id, text, intro) => `<div class="max-w-2xl"><h2 id="${id}" class="h2">${e(text)}</h2>${intro ? `<p class="mt-3 text-ink/70">${e(intro)}</p>` : ''}</div>`

export const landingPage = () => layout({
  title: 'Push Bot — 취업 준비를 맡기는 AI 비서',
  path: '/',
  head: `<meta name="google-site-verification" content="${GOOGLE_VERIFICATION}">\n`,
  nav: `<nav aria-label="이 페이지"><ul class="flex gap-1"><li><a class="pill" href="#features">기능</a></li><li><a class="pill" href="#plans">요금제</a></li><li><a class="pill" href="#faq">FAQ</a></li></ul></nav>\n`,
  body: `<main id="content" tabindex="-1">
<section class="wrap grid items-center gap-10 py-10 md:grid-cols-[1fr_auto] md:py-20" aria-labelledby="hero-title">
<div>
<h1 id="hero-title" class="display">${e(HERO.title)}</h1>
<p class="mt-5 text-xl font-bold md:text-2xl">${e(HERO.tagline)}</p>
<p class="mt-3 text-lg text-ink/70">${e(HERO.body)}</p>
<p class="mt-3 max-w-xl text-ink/70">${e(HERO.intro)}</p>
<div class="mt-7">${storeAction()}</div>
</div>
${shot(HERO.shot, HERO.alt, true)}
</section>
<section id="features" class="wrap section" aria-labelledby="features-title">
${heading('features-title', '이런 일을 맡길 수 있어요')}
<ul class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
${FEATURES.map(({ label, title, body, shot: name, alt }) => `<li class="card flex flex-col gap-5">
<div><p class="mono">${label}</p><h3 class="h3 mt-2">${e(title)}</h3><p class="mt-2 text-ink/70">${e(body)}</p></div>
<div class="mt-auto">${shot(name, alt)}</div>
</li>`).join('\n')}
</ul>
</section>
<section class="wrap section" aria-labelledby="steps-title">
${heading('steps-title', '이렇게 써요')}
<ol class="mt-8 grid gap-4 md:grid-cols-3">
${STEPS.map(({ title, body }, index) => `<li class="card"><p class="mono" aria-hidden="true">0${index + 1}</p><h3 class="h3 mt-2">${e(title)}</h3><p class="mt-2 text-ink/70">${e(body)}</p></li>`).join('\n')}
</ol>
</section>
<section id="plans" class="wrap section" aria-labelledby="plans-title">
${heading('plans-title', '플랜', '무료로 시작하고, 필요할 때 더 쓸 수 있어요.')}
<ul class="mt-8 grid gap-4 md:grid-cols-3">
${PLANS.map(({ name, price, lines }) => `<li class="card"><h3 class="mono">${name}</h3><p class="mt-3 text-3xl font-bold tracking-tight">${price}</p>${lines.map((line) => `<p class="mt-2 text-ink/70">${e(line)}</p>`).join('')}</li>`).join('\n')}
</ul>
<p class="mt-4 text-sm text-ink/70">한국 App Store 가격이에요. 구독은 매월 자동으로 갱신되고, iPhone 설정에서 언제든 해지할 수 있어요.</p>
</section>
<section id="faq" class="wrap section" aria-labelledby="faq-title">
${heading('faq-title', '자주 묻는 질문')}
<div class="mt-8 max-w-3xl divide-y divide-ink/10">
${FAQS.map(({ question, answer, privacy }) => `<article class="py-6"><h3 class="h3">${e(question)}</h3><p class="mt-2 text-ink/70">${e(answer)}</p>${privacy ? `<p class="mt-2">${link('/privacy', '개인정보 처리방침에서 자세히 보기')}</p>` : ''}</article>`).join('\n')}
</div>
</section>
<section class="wrap section" aria-labelledby="cta-title">
<div class="rounded-[2rem] bg-ink p-8 text-paper md:p-14">
<h2 id="cta-title" class="h2">공고 하나로 시작해 보세요</h2>
<div class="on-ink mt-6">${storeAction()}</div>
</div>
</section>
</main>`,
})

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

export const invitePage = ({ code, origin }) => {
  const copy = INVITE_COPY.ko
  const live = APP_STORE_URL !== ''
  const webUrl = inviteUrl(origin, code)
  const text = (key, tag, className = '') => `<${tag}${className ? ` class="${className}"` : ''} data-copy="${key}">${e(copy[key])}</${tag}>`
  const open = (className) => `<a class="${className}" href="${e(appInviteUrl(code))}" data-copy="openApp">${e(copy.openApp)}</a>`
  const install = text(live ? 'installLine' : 'pendingLine', 'p')
  return layout({
    title: copy.title,
    description: copy.lead,
    path: '/',
    noindex: true,
    image: '/icon-512.png',
    foot: '<script src="/static/invite.js"></script>\n',
    body: `<main id="content" tabindex="-1" class="wrap invite">
${text('title', 'h1', 'h2')}
${text('lead', 'p', 'mt-3 text-ink/70')}
<div data-device="android" hidden>${text('android', 'p')}</div>
<div data-device="computer">
${qr(webUrl, copy.qrAlt)}
${text('qrLine', 'p')}
${install}
</div>
<div data-device="ios" hidden>
${live ? `<a class="btn" href="${e(APP_STORE_URL)}" data-store="${e(webUrl)}" data-copy="storeButton">${e(copy.storeButton)}</a>\n${open('btn-quiet')}` : open('btn')}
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
