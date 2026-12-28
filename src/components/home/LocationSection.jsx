import { useTranslation } from "react-i18next"
import { whatsappUrl } from '../../lib/contact'
import { track } from '../../lib/analytics'
import settings from '../../../public/content/settings.json'
import { useState } from 'react'

export default function LocationSection() {
  const { t, i18n } = useTranslation()
  const [showMap, setShowMap] = useState(false)

  return (
    <section className="py-12">
      <div className="mx-auto px-4 w-full max-w-6xl grid items-start gap-10 md:grid-cols-2">
        {/* left: text */}
        <div>
          <h2 className="title">{t("location.title")}</h2>
          <p className="mt-2 max-w-prose text-gray-700">{t("location.desc")}</p>

          <div className="mt-6 text-[15px] leading-7">
            <h3 className="mb-2 font-semibold">{i18n.language === 'fr' ? 'Adresse' : 'Address'}</h3>
            <p>
              Ouled Hassoun, Maison Daouia, Oulad hassoune, 40000 Marrakech, {i18n.language === 'fr' ? 'Maroc' : 'Morocco'}
            </p>
            <p className="mt-2">
              Whatsapp:{" "}
              <a className="underline" href={whatsappUrl(i18n.language)} onClick={() => track('whatsapp_click', { source: 'location', language: i18n.language })}>
                {settings.phoneDisplay}
              </a>
            </p>
            <p>
              Email:{" "}
              <a className="underline" href="mailto:contact@maisondaouia.com">
                contact@maisondaouia.com
              </a>
            </p>
          </div>
        </div>

        {/* right: map (use your real embed src from Google Maps → Share → Embed) */}
        <div className="w-full overflow-hidden rounded-lg">
          {showMap ? <iframe loading="lazy" title={i18n.language === 'fr' ? 'Localisation de Maison Daouia à Marrakech' : 'Maison Daouia location in Marrakech'} src="https://maps.google.com/maps?q=31.6600903,-7.8633164&z=14&output=embed" className="w-full h-80 border-0" referrerPolicy="no-referrer-when-downgrade" /> : <div className="relative h-80"><img src="/images/map.avif" alt={i18n.language === 'fr' ? 'Emplacement de Maison Daouia près de Marrakech' : 'Maison Daouia location near Marrakech'} loading="lazy" decoding="async" className="w-full h-full object-cover" /><button className="absolute bottom-4 inset-x-4 bg-white p-3 shadow" onClick={() => setShowMap(true)}>{i18n.language === 'fr' ? 'Afficher la carte interactive (service Google Maps)' : 'Show interactive map (Google Maps service)'}</button></div>}
          <a href="https://www.google.com/maps/place/Maison+Daouia/@31.6600948,-7.8658913,17z/data=!4m9!3m8!1s0xdaff54ea35a05fd:0x3fe900fc602196b!5m2!4m1!1i2!8m2!3d31.6600903!4d-7.8633164!16s%2Fg%2F11sxyg51ml?entry=tts&g_ep=EgoyMDI1MDkyNC4wIPu8ASoASAFQAw%3D%3D&skid=3bdfd91d-65b3-49e7-810c-e85d05c88912" target="_blank" rel="noopener noreferrer">
            <span className="inline-block underline py-3">{i18n.language === 'fr' ? 'Voir l’itinéraire sur Google Maps' : 'Get directions on Google Maps'}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
