import { createInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import fr from './locales/fr.json'
const resources = { en: { translation: en }, fr: { translation: fr } }
export const localeInstances = Object.fromEntries(['fr', 'en'].map(lng => {
  const instance = createInstance()
  instance.use(initReactI18next).init({ resources, lng, fallbackLng: 'fr', initImmediate: false, interpolation: { escapeValue: false } })
  return [lng, instance]
}))
const i18n = createInstance()
i18n.use(initReactI18next).init({ resources, lng: typeof location !== 'undefined' && location.pathname.startsWith('/en') ? 'en' : 'fr', fallbackLng: 'fr', initImmediate: false, interpolation: { escapeValue: false } })
export default i18n
