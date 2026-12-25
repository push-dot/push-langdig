import { INVITE_COPY, inviteDevice, inviteLocale } from '../generated/invite-client.js'

const locale = inviteLocale(navigator.language)
const copy = INVITE_COPY[locale]
document.documentElement.lang = locale
document.title = copy.title
for (const node of document.querySelectorAll('[data-copy]')) node.textContent = copy[node.dataset.copy]
document.querySelector('.qr')?.setAttribute('aria-label', copy.qrAlt)

const device = inviteDevice(navigator.userAgent, navigator.maxTouchPoints ?? 0)
for (const node of document.querySelectorAll('[data-device]')) node.hidden = node.dataset.device !== device

const store = document.querySelector('[data-store]')
if (store && device === 'ios') {
  store.addEventListener('click', (event) => {
    event.preventDefault()
    Promise.resolve(navigator.clipboard?.writeText(store.dataset.store))
      .then(() => (document.querySelector('.copied').hidden = false), () => {})
      .finally(() => location.assign(store.href))
  })
  try {
    const key = `push:invite:store-jump:${location.pathname}`
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1')
      location.assign(store.href)
    }
  } catch (error) {
    console.warn(`store jump skipped: ${error.name}`)
  }
}
