import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Turnstile } from '@marsidev/react-turnstile'
import settings from '../../public/content/settings.json'
import { track } from '../lib/analytics'
import { whatsappUrl } from '../lib/contact'

const fieldStyle = 'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-base focus:ring-2 focus:ring-[#879b61]'
const endpoint = settings.contactEndpoint

export default function ContactForm() {
  const { t, i18n } = useTranslation()
  const language = i18n.language
  const [status, setStatus] = useState('loading')
  const [siteKey, setSiteKey] = useState(null)
  const form = useRef(null)
  const feedback = useRef(null)
  const challenge = useRef(null)
  const requestId = useRef(null)
  const sending = useRef(false)
  const busy = status === 'checking' || status === 'sending'

  // Only retrieve the public widget key. Do not load Turnstile until the visitor submits.
  useEffect(() => {
    if (status !== 'loading') return
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    let active = true
    async function load() {
      try {
        if (!endpoint) throw new Error('No endpoint')
        const response = await fetch(endpoint, { mode: 'same-origin', redirect: 'error', signal: controller.signal })
        const key = response.ok && (await response.json()).siteKey
        if (!key || typeof key !== 'string') throw new Error('Not configured')
        if (active) { setSiteKey(key); setStatus('') }
      } catch {
        if (active) setStatus('unavailable')
      } finally { clearTimeout(timer) }
    }
    load()
    return () => { active = false; clearTimeout(timer); controller.abort() }
  }, [status])

  useEffect(() => {
    if (!status || status === 'loading' || status === 'unavailable') return
    if (status !== 'checking') {
      if (status !== 'sending') feedback.current?.scrollIntoView({ block: 'nearest' })
      return
    }
    challenge.current?.scrollIntoView({ block: 'center' })
    const timeout = setTimeout(() => setStatus('blocked'), 120000)
    return () => clearTimeout(timeout)
  }, [status])

  function submit(event) {
    event.preventDefault()
    if (busy || !siteKey) return
    const fields = new FormData(form.current)
    if (!fields.get('name').trim() || !fields.get('message').trim()) return setStatus('invalid')
    // Keep the same key for retries after an uncertain network response.
    requestId.current ??= crypto.randomUUID()
    setStatus('checking')
  }

  const verificationFailed = () => setStatus(current => current === 'checking' ? 'blocked' : current)
  async function deliver(token) {
    if (!form.current || status !== 'checking' || sending.current) return
    sending.current = true
    setStatus('sending')
    const data = new FormData(form.current)
    const fields = Object.fromEntries(['name', 'email', 'message', 'website'].map(key => [key, data.get(key)]))
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch(endpoint, {
        method: 'POST', mode: 'same-origin', redirect: 'error', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, language, requestId: requestId.current, token }),
      })
      if (!response.ok) {
        setStatus(({ 400: 'invalid', 403: 'blocked', 429: 'limited' })[response.status] || 'error')
        return
      }
      if ((await response.json()).ok !== true) return setStatus('error')
    } catch {
      setStatus('error')
      return
    } finally {
      clearTimeout(timer)
      sending.current = false
    }
    form.current?.reset()
    requestId.current = null
    setStatus('sent')
    track('contact_submit', { language })
  }

  // During setup or an outage retain a manual, explicitly labelled option. A submit
  // (including Enter) must never open an email client or count as delivery.
  function prepareDraft() {
    if (!form.current.reportValidity()) return
    const data = new FormData(form.current)
    const body = `${data.get('name')} — ${data.get('email')}\n\n${data.get('message')}`
    track('contact_mailto_click', { language })
    window.location.assign(`mailto:${settings.email}?subject=Maison%20Daouia&body=${encodeURIComponent(body)}`)
  }

  const unavailable = status === 'unavailable'
  const failed = ['blocked', 'error', 'limited', 'unavailable'].includes(status)
  return <form ref={form} method="post" onSubmit={submit} className="space-y-5" onChange={() => {
    if (busy) return
    requestId.current = null
    if (siteKey) setStatus('')
  }}>
    <noscript>{t('contact.unavailable')}</noscript>
    {unavailable && <p role="status" className="text-center text-sm leading-6">{t('contact.unavailable')}</p>}
    <div className="space-y-5">
      {['name', 'email', 'message'].map(key => {
        const Field = key === 'message' ? 'textarea' : 'input'
        return <div key={key}>
          <label htmlFor={key} className="block text-sm font-medium text-gray-700 mb-2">{t(`contact.form.${key}`)} *</label>
          <Field id={key} name={key} required readOnly={busy} className={fieldStyle}
            placeholder={t(`contact.placeholder.${key}`)}
            {...(key === 'message' ? { rows: 6, maxLength: 4000 } : {
              type: key === 'email' ? 'email' : 'text', autoComplete: key, maxLength: key === 'email' ? 254 : 100,
            })} />
        </div>
      })}
      <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {status === 'checking' && <div ref={challenge} className="flex justify-center">
        <Turnstile siteKey={siteKey} options={{ action: 'contact', language, size: 'compact', retry: 'never' }}
          scriptOptions={{ onError: verificationFailed }} onSuccess={deliver} onError={verificationFailed}
          onUnsupported={verificationFailed} onExpire={verificationFailed} onTimeout={verificationFailed} />
      </div>}
      <div className="pt-2 flex justify-center">
        {unavailable ? <button type="button" className="btn" onClick={prepareDraft}>{t('contact.draft')}</button> :
        <button type="submit" disabled={!siteKey || busy} className="btn disabled:opacity-70">
          {t(`contact.${busy ? status : 'submit'}`)}
        </button>}
      </div>
    </div>
    {!unavailable && <p ref={feedback} className={busy ? 'sr-only' : 'text-center text-sm leading-6'} role="status" aria-live="polite">
      {status && status !== 'loading' && t(`contact.${status}`)}
    </p>}
    {failed && <div className="flex flex-wrap justify-center gap-x-5 text-[#506332] underline">
      <a className="py-3 break-all" href={`mailto:${settings.email}`}>{settings.email}</a>
      <a className="py-3" href={whatsappUrl(language)} target="_blank" rel="noopener noreferrer"
        onClick={() => track('whatsapp_click', { source: 'contact-form', language })}>WhatsApp</a>
      {unavailable && <button type="button" className="py-3" onClick={() => setStatus('loading')}>{t('contact.retry')}</button>}
    </div>}
  </form>
}
