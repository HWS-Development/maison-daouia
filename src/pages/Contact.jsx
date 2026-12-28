import { useTranslation } from "react-i18next"
import { useState } from "react"
import FAQ from '../components/stay/FAQ'
import LocationSection from '../components/home/LocationSection'
import settings from '../../public/content/settings.json'
import { track } from '../lib/analytics'
import { imageSource } from '../lib/media'

export default function Contact() {
  const { t, i18n } = useTranslation()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    if (settings.contactEndpoint) {
      setStatus('sending')
      try {
        const response = await fetch(settings.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, message, language: i18n.language }) })
        if (!response.ok) throw new Error('Contact delivery failed')
        setStatus('sent')
        track('contact_submit', { language: i18n.language })
        setName(''); setEmail(''); setMessage('')
      } catch { setStatus('error') }
      return
    }
    // Build a mailto link
    const subject = encodeURIComponent(t("contact.subject"))
    const body = encodeURIComponent(
      `${t("contact.form.name")}: ${name}\n${t("contact.form.email")}: ${email}\n\n${message}`
    )
    window.location.href = `mailto:contact@maisondaouia.com?subject=${subject}&body=${body}`
    setStatus('email')
    track('contact_mailto_click', { language: i18n.language })
  }

  return (
    <><div
      className="relative min-h-screen bg-fixed bg-cover bg-center"
      style={{ backgroundImage: `url('${imageSource('/images/contact-cover.avif')}')` }}
    >
      {/* dark overlay for readability */}
      <div className="absolute inset-0 bg-black/45" />

      {/* content */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-48 pb-24">
        {/* Title like screenshot (large, centered, white) */}
        <div className="flex flex-col items-center mb-12">
          <h1 className="text-center text-white text-4xl md:text-5xl font-extrabold">
            {t("contact.title")}
          </h1>
          <p className="mt-2 text-center text-white max-w-96">
            {t("contact.subtitle")}
          </p>

        </div>

        {/* Card */}
        <div className="mx-auto w-full max-w-3xl rounded-2xl bg-white/95 p-6 md:p-8 shadow-2xl">
          <form onSubmit={onSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                {t("contact.form.name")}
              </label>
              <input
                id="name"
                type="text"
                required autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("contact.placeholder.name")}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#879b61]"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                {t("contact.form.email")}*
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={t("contact.placeholder.email")}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#879b61]"
              />
            </div>

            {/* Message */}
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                {t("contact.form.message")}*
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={6}
                placeholder={t("contact.placeholder.message")}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#879b61]"
              />
            </div>

            {/* Button */}
            <div className="pt-2 flex justify-center">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="btn"
              >
                {status === 'sending' ? (i18n.language === 'fr' ? 'Envoi…' : 'Sending…') : settings.contactEndpoint ? t('contact.submit') : (i18n.language === 'fr' ? 'Préparer mon e-mail' : 'Prepare my email')}
              </button>
            </div>
            <p className="text-sm" role="status">{status === 'sent' ? (i18n.language === 'fr' ? 'Votre demande a été envoyée.' : 'Your request has been sent.') : status === 'error' ? (i18n.language === 'fr' ? 'L’envoi a échoué. Réessayez ou contactez-nous par e-mail.' : 'Sending failed. Please retry or contact us by email.') : !settings.contactEndpoint ? (i18n.language === 'fr' ? 'Ce formulaire prépare un message dans votre application e-mail. Vérifiez-le puis envoyez-le depuis cette application.' : 'This form prepares a message in your email app. Review it and send it from that app.') : ''}</p>
          </form>
        </div>
      </div>
    </div><LocationSection /><FAQ /></>
  )
}
