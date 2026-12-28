import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useRef, useState } from 'react'
import { pageForPath, pagePath } from '../../lib/routes'
import { privateContent } from '../../data/stay'

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const lang = i18n.language
  const currentPage = pageForPath(pathname) || 'home'
  const close = () => { setOpen(false); toggle.current?.focus() }
  const languageLinks = <div className="flex gap-3">{['fr', 'en'].map(code => <Link key={code} to={pagePath(currentPage, code)} hrefLang={code} aria-current={lang === code ? 'true' : undefined} className={`lang-pill ${lang === code ? 'underline' : ''}`} onClick={() => setOpen(false)}>{code.toUpperCase()}</Link>)}</div>
  const navigation = ['home', 'rooms', 'services', 'gallery', 'private', 'contact'].map(key => <NavLink key={key} end to={pagePath(key, lang)} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'underline underline-offset-8' : ''}`}>{key === 'private' ? privateContent[lang].nav : t(`nav.${key}`)}</NavLink>)
  return <header className="absolute inset-x-0 top-0 z-50 bg-transparent" onKeyDown={event => { if (event.key === 'Escape') close() }}>
    <div className="w-full px-6 flex items-center justify-between">
      <Link to={pagePath('home', lang)}><img src="/images/logo_white_transparent-YanJ4l86raHEGQwp.webp" alt="Maison Daouia" className="h-36 w-auto md:h-40 lg:h-44" /></Link>
      <nav aria-label={lang === 'fr' ? 'Navigation principale' : 'Main navigation'} className="hidden xl:flex items-center gap-3 text-white drop-shadow">{navigation}</nav>
      <div className="hidden xl:block text-white">{languageLinks}</div>
      <button ref={toggle} onClick={() => setOpen(!open)} className="xl:hidden rounded bg-white/90 w-12 h-12" aria-label={lang === 'fr' ? 'Ouvrir ou fermer le menu' : 'Toggle menu'} aria-expanded={open} aria-controls="mobile-menu">{open ? '✕' : '☰'}</button>
    </div>
    {open && <nav id="mobile-menu" aria-label={lang === 'fr' ? 'Navigation mobile' : 'Mobile navigation'} className="xl:hidden bg-black/90 text-white mobile-menu"><div className="px-6 py-4 flex flex-col gap-2">{navigation}{languageLinks}</div></nav>}
  </header>
}
