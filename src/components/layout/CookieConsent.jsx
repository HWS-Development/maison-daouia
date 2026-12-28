import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { readConsent, saveConsent, startAnalytics } from '../../lib/analytics'
export default function CookieConsent() {
  const { i18n } = useTranslation()
  const fr = i18n.language === 'fr'
  const dialog = useRef(null)
  const [customize, setCustomize] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [advertising, setAdvertising] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    const open = () => {
      const saved = readConsent()
      setAnalytics(saved?.analytics === true)
      setAdvertising(saved?.advertising === true)
      setCustomize(false)
      dialog.current?.showModal()
    }
    if (!readConsent()) open()
    else startAnalytics()
    window.addEventListener('cookie-preferences', open)
    return () => window.removeEventListener('cookie-preferences', open)
  }, [])
  const choose = (stats, ads) => {
    const saved = saveConsent(stats, ads)
    setError(!saved)
    if (saved || !stats) dialog.current.close()
  }
  return <dialog ref={dialog} className="cookie-dialog" aria-labelledby="cookie-title" onCancel={event => { event.preventDefault(); choose(false, false) }}>
    <h2 id="cookie-title" className="text-2xl font-semibold">{fr ? 'Vos préférences de cookies' : 'Your cookie preferences'}</h2>
    <p className="mt-4 leading-7">{fr ? 'Les cookies nécessaires conservent vos préférences. Avec votre accord, les statistiques nous aident à mesurer les visites et les clics. Vous pouvez modifier ou retirer votre consentement à tout moment depuis le pied de page.' : 'Necessary storage remembers your preferences. With your permission, analytics helps us measure visits and clicks. You can change or withdraw consent at any time from the footer.'}</p>
    {customize && <fieldset className="my-4 space-y-3"><legend className="font-semibold mb-2">{fr ? 'Personnaliser' : 'Customize'}</legend>
      <label className="flex gap-3 py-2"><input type="checkbox" checked disabled />{fr ? 'Nécessaires (toujours actifs)' : 'Necessary (always active)'}</label>
      <label className="flex gap-3 py-2"><input type="checkbox" checked={analytics} onChange={event => setAnalytics(event.target.checked)} />{fr ? 'Statistiques' : 'Analytics'}</label>
      <label className="flex gap-3 py-2"><input type="checkbox" checked={advertising} onChange={event => setAdvertising(event.target.checked)} />{fr ? 'Publicité (aucun traceur publicitaire installé)' : 'Advertising (no advertising trackers installed)'}</label>
    </fieldset>}
    <div className="grid gap-3 mt-6 sm:grid-cols-2">
      <button className="consent-button" onClick={() => choose(true, true)}>{fr ? 'Tout accepter' : 'Accept all'}</button>
      <button className="consent-button" onClick={() => choose(false, false)}>{fr ? 'Refuser les cookies optionnels' : 'Reject optional cookies'}</button>
      <button className="consent-button" onClick={() => customize ? choose(analytics, advertising) : setCustomize(true)}>{customize ? (fr ? 'Enregistrer mes choix' : 'Save my choices') : (fr ? 'Personnaliser' : 'Customize')}</button>
      {customize && <button className="consent-button" onClick={() => choose(false, false)}>{fr ? 'Retirer mon consentement' : 'Withdraw consent'}</button>}
    </div>
    {error && <p role="alert">{fr ? 'Le stockage est désactivé. Aucun suivi ne sera chargé.' : 'Storage is disabled. No tracking will load.'}</p>}
  </dialog>
}
