import settings from '../../public/content/settings.json'
export const consentKey = 'daouia-consent-v1'
export function readConsent() {
  try {
    const value = JSON.parse(localStorage.getItem(consentKey))
    return value?.version === 1 && value.expires > Date.now() ? value : null
  } catch { return null }
}
export function analyticsAllowed() { return readConsent()?.analytics === true }
export function startAnalytics() {
  const id = settings.analytics.ga4Id
  if (!analyticsAllowed() || !/^G-[A-Z0-9]+$/.test(id) || window.gtag) return
  window.dataLayer = []
  window.gtag = function () { window.dataLayer.push(arguments) }
  window[`ga-disable-${id}`] = false
  window.gtag('js', new Date())
  window.gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false })
  const script = document.createElement('script')
  script.async = true
  script.id = 'daouia-analytics'
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
  document.head.appendChild(script)
}
export function track(event, parameters = {}) {
  if (!analyticsAllowed()) return
  startAnalytics()
  // No names, email addresses, messages, or booking dates are sent.
  window.gtag?.('event', event, parameters)
}
export function saveConsent(analytics, advertising) {
  const previous = readConsent()
  const value = { version: 1, necessary: true, analytics, advertising, expires: Date.now() + 180 * 86400000 }
  try { localStorage.setItem(consentKey, JSON.stringify(value)) } catch { return false }
  if (previous?.analytics && !analytics) {
    window[`ga-disable-${settings.analytics.ga4Id}`] = true
    document.getElementById('daouia-analytics')?.remove()
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim()
      if (!/^(_ga|_gid|_gat|_gcl)/.test(name)) continue
      for (const domain of ['', location.hostname, '.maisondaouia.com', '.www.maisondaouia.com']) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}; SameSite=Lax`
      }
    }
    // Unload already-executing third-party code after withdrawal.
    location.reload()
  } else if (analytics) {
    startAnalytics()
    track('page_view', { page_path: location.pathname })
  }
  return true
}
