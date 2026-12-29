// Every page the worker can render, for the font subset and the tests.
import { englishPage } from '../src/english.js'
import { botPage, invitePage, landingPage, legalPage, notFoundPage, supportPage } from '../src/pages.js'
import { INVITE_COPY, LEGAL_PATH } from '../generated/texts.js'

const status = { version: '1.4', effectiveOn: '2027-01-24', previous: { version: '1.3' } }

export const legalStates = () =>
  ['terms', 'privacy', 'privacyConsent', 'marketingConsent', 'paidTerms'].flatMap((kind) => [
    { kind, path: LEGAL_PATH[kind] },
    { kind, path: LEGAL_PATH[kind], status },
    ...['1.1', '1.3', '1.4']
      .filter((version) => (version !== '1.1' || kind === 'terms' || kind === 'privacy') && (version !== '1.4' || kind !== 'paidTerms'))
      .map((version) => ({ kind, version, path: `${LEGAL_PATH[kind]}/${version}`, status: version === '1.4' ? status : undefined })),
  ])

export const allPages = () => {
  const pages = [
    landingPage(), supportPage(), botPage(), notFoundPage('/'), invitePage({ code: 'ABCD1234', origin: 'https://push.devcyjoon.tech' }),
    ...legalStates().map(legalPage),
  ]
  return [...pages, ...pages.map(englishPage), JSON.stringify(INVITE_COPY)]
}

// Printable ASCII and the punctuation and digits a later date or price may bring.
export const charsOf = (pages) => {
  const chars = new Set(' ‘’“”·›…—–₩©년월일')
  for (let code = 0x21; code < 0x7f; code += 1) chars.add(String.fromCharCode(code))
  for (const page of pages) for (const char of page) if (char.codePointAt(0) > 0x20) chars.add(char)
  return [...chars].sort().join('')
}
