import { seo } from '../data/seo'
import { origin, pagePath } from './routes'
import settings from '../../public/content/settings.json'
export function seoData(page, lang) {
  const [title, description] = seo[lang][page] || [lang === 'fr' ? 'Page introuvable, Maison Daouia' : 'Page not found, Maison Daouia', 'Maison Daouia']
  return { title, description, canonical: page ? origin + pagePath(page, lang) : undefined }
}
export const hotelSchema = {
  '@context': 'https://schema.org', '@type': 'LodgingBusiness', '@id': `${origin}/#hotel`,
  name: 'Maison Daouia', url: origin, telephone: settings.phone, email: settings.email,
  image: [`${origin}/images/pool.avif`, `${origin}/images/food.avif`],
  address: { '@type': 'PostalAddress', streetAddress: 'Ouled Hassoun, Maison Daouia, Oulad hassoune', addressLocality: 'Marrakech', postalCode: '40000', addressCountry: 'MA' },
  geo: { '@type': 'GeoCoordinates', latitude: 31.6600903, longitude: -7.8633164 },
  starRating: { '@type': 'Rating', ratingValue: 4 }, numberOfRooms: 7,
}
export function applySeo(page, lang) {
  const data = seoData(page, lang)
  document.title = data.title
  document.querySelectorAll('[data-route-seo]').forEach(element => element.remove())
  const add = (tag, attributes) => {
    const element = document.createElement(tag)
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value))
    element.setAttribute('data-route-seo', '')
    document.head.appendChild(element)
  }
  add('meta', { name: 'description', content: data.description })
  add('meta', { property: 'og:title', content: data.title })
  add('meta', { property: 'og:description', content: data.description })
  add('meta', { property: 'og:locale', content: lang === 'fr' ? 'fr_FR' : 'en_GB' })
  if (page) {
    add('link', { rel: 'canonical', href: data.canonical })
    add('meta', { property: 'og:url', content: data.canonical })
    for (const code of ['fr', 'en']) add('link', { rel: 'alternate', hreflang: code, href: origin + pagePath(page, code) })
    add('link', { rel: 'alternate', hreflang: 'x-default', href: origin + pagePath(page, 'fr') })
  } else add('meta', { name: 'robots', content: 'noindex' })
}
