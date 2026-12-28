import settings from '../../public/content/settings.json'
import { todayInMarrakech } from './booking'
const messages = {
  fr: {
    stay: 'Bonjour, je souhaite réserver un séjour à Maison Daouia. Dates : … Nombre de personnes : …',
    private: 'Bonjour, je souhaite un devis pour privatiser Maison Daouia. Dates : … Nombre de personnes : …',
    spa: 'Bonjour, je souhaite réserver un hammam ou un soin. Date : …',
  },
  en: {
    stay: 'Hello, I would like to book a stay at Maison Daouia. Dates: … Number of guests: …',
    private: 'Hello, I would like a quote to book the whole of Maison Daouia. Dates: … Number of guests: …',
    spa: 'Hello, I would like to book a hammam or a treatment. Date: …',
  },
}
export function whatsappUrl(lang, type = 'stay') {
  return `https://wa.me/${settings.phone.replace(/\D/g, '')}?text=${encodeURIComponent(messages[lang.startsWith('en') ? 'en' : 'fr'][type])}`
}
export function offerActive(now = new Date()) {
  return settings.directOffer.enabled && todayInMarrakech(now) <= settings.directOffer.endsOn
}
