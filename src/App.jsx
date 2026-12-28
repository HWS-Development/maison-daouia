import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, useLocation } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18n, { localeInstances } from './i18n'
import { languageForPath, pageForPath, pagePath } from './lib/routes'
import { track } from './lib/analytics'
import { applySeo } from './lib/seo'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ContactActions from './components/layout/ContactActions'
import Home from './pages/Home'
import Rooms from './pages/Rooms'
import Services from './pages/Services'
import Gallery from './pages/Gallery'
import Contact from './pages/Contact'
import Terms from './pages/Terms'
import PrivateHire from './pages/PrivateHire'
const pages = { home: Home, rooms: Rooms, services: Services, gallery: Gallery, contact: Contact, terms: Terms, private: PrivateHire }

export function Site() {
  const { pathname, hash } = useLocation()
  const lang = languageForPath(pathname)
  const page = pageForPath(pathname)
  useEffect(() => {
    i18n.changeLanguage(lang)
    document.documentElement.lang = lang
    applySeo(page, lang)
    track('page_view', { page_path: pathname, language: lang })
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, page, lang])
  const legacy = { '/': 'home', '/rooms': 'rooms', '/services': 'services', '/gallery': 'gallery', '/contact': 'contact', '/terms': 'terms' }
  if (legacy[pathname]) return <Navigate to={pagePath(legacy[pathname], lang)} replace />
  const Page = pages[page]
  return <I18nextProvider i18n={localeInstances[lang]}>
    <a className="skip-link" href="#main-content">{lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}</a>
    <div className="flex flex-col min-h-screen bg-lightBg">
      <Navbar />
      <main id="main-content" className="flex-grow">{Page ? <Page /> : <section className="content-section pt-52"><h1 className="title">{lang === 'fr' ? 'Page introuvable' : 'Page not found'}</h1><Link className="btn mt-8" to={pagePath('home', lang)}>{lang === 'fr' ? 'Retour à l’accueil' : 'Back home'}</Link></section>}</main>
      <Footer />
      <ContactActions />
    </div>
  </I18nextProvider>
}
export default function App() { return <BrowserRouter><Site /></BrowserRouter> }
