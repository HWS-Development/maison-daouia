export const origin = 'https://www.maisondaouia.com'
export const routes = {
  home: { fr: '/fr/', en: '/en/' },
  rooms: { fr: '/fr/chambres/', en: '/en/rooms/' },
  services: { fr: '/fr/services/', en: '/en/services/' },
  gallery: { fr: '/fr/galerie/', en: '/en/gallery/' },
  contact: { fr: '/fr/contact/', en: '/en/contact/' },
  private: { fr: '/fr/privatisation-et-retraites/', en: '/en/private-hire-and-retreats/' },
  terms: { fr: '/fr/conditions-generales/', en: '/en/terms/' },
}
export function pageForPath(path) {
  const normalized = `${path.replace(/\/$/, '')}/`
  return Object.keys(routes).find(key => Object.values(routes[key]).includes(normalized))
}
export function languageForPath(path) { return path.startsWith('/en') ? 'en' : 'fr' }
export function pagePath(page, lang = 'fr') { return routes[page]?.[lang.startsWith('en') ? 'en' : 'fr'] || routes.home.fr }
