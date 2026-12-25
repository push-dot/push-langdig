// Paths fo-web answers that now live on another host. test/routes.test.mjs compares with fo-web's list.
const PERSONAL = [
  '/jobs', '/search', '/login', '/signup', '/auth/callback', '/auth/verify', '/profiles/:id', '/hub',
  '/social', '/posts/:id', '/me', '/applications/:id', '/offers', '/offers/:id', '/notifications', '/settings',
  '/settings/blocked', '/postings/:id',
]

const pattern = (path) => new RegExp(`^${path.replace(/:\w+/g, '[^/]+')}$`)
const personal = PERSONAL.map(pattern)
const company = [/^\/employer(\/.*)?$/, pattern('/invites/:token'), pattern('/auth/reset')]

// `key` is the lower-cased path without trailing slashes.
export const movedHost = (key) => {
  if (company.some((matcher) => matcher.test(key))) return 'company'
  return personal.some((matcher) => matcher.test(key)) ? 'personal' : null
}
