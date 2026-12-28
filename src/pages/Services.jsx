import { useTranslation } from "react-i18next"
import { pagePath } from '../lib/routes'
import { whatsappUrl } from '../lib/contact'
import { track } from '../lib/analytics'
import settings from '../../public/content/settings.json'
import ResponsiveImage from '../components/ResponsiveImage'
import { imageSource } from '../lib/media'

function ServiceCard({ img, title, desc, btnLabel, btnHref = "#" }) {
  return (
    <div className="relative w-full md:w-[46%] mb-32  ">
      {/* Image */}
      <ResponsiveImage
        src={img}
        alt={title}
        loading="lazy" decoding="async" className="w-full h-[250px] object-cover shadow"
      />
      {/* White overlay card */}
      <div className="relative -mt-8 mx-auto w-[90%] bg-white shadow p-4 text-center">
        <h3 className="text-2xl font-semibold text-[#2e3a23]">{title}</h3>
        <p className="mt-1 text-[14px] leading-0 text-black/50">{desc}</p>
        <a
  href={btnHref}
   target={btnHref.endsWith('.pdf') ? '_blank' : undefined}
  rel="noopener noreferrer"
  className="mt-4 inline-block bg-[#879b61] text-white px-5 py-2 rounded hover:opacity-90 transition"
>
          {btnLabel}
        </a>
      </div>
    </div>
  )
}

export default function Services() {
  const { t, i18n } = useTranslation()

  return (
    <div
      className="relative min-h-screen bg-fixed bg-center bg-cover"
      style={{
        backgroundImage: `url('${imageSource('/images/service-cover.avif')}')`
      }}
    >
      {/* Overlay for darkening if needed */}
      <div className="absolute inset-0 bg-black/50" />

      {/* Content wrapper */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-32 pt-44">
        {/* Title + subtitle */}
        <div className="text-center text-white drop-shadow">
          <h1 className="title !text-[#fffbee]">
            {t("servicesPage.title")}
          </h1>
          <p className="mt-3 text-lg max-w-2xl mx-auto">
            {t("servicesPage.subtitle")}
          </p>
        </div>

        {/* Cards row */}
        <div className="mt-16 flex flex-col md:flex-row md:justify-between gap-14">
          <ServiceCard
            img="/images/hammam.avif"
            title={t("servicesPage.hammam.title")}
            desc={t("servicesPage.hammam.desc")}
            btnLabel={t("servicesPage.hammam.button")}
            btnHref="#spa-menu"
          />
          <ServiceCard
            img="/images/food.avif"
            title={t("servicesPage.food.title")}
            desc={t("servicesPage.food.desc")}
            btnLabel={t("servicesPage.food.button")}
            btnHref="#restaurant-menu"
          />
        </div>
        <div className="mt-16 flex flex-col md:flex-row md:justify-between gap-14">
          <ServiceCard
            img="/images/Conciergerie.avif"
            title={t("servicesPage.Conciergerie.title")}
            desc={t("servicesPage.Conciergerie.desc")}
            btnLabel={t("servicesPage.Conciergerie.button")}
           btnHref={pagePath('contact', i18n.language)}
          />
          <ServiceCard
            img="/images/pool.avif"
            title={t("servicesPage.pool.title")}
            desc={t("servicesPage.pool.desc")}
            btnLabel={t("servicesPage.pool.button")}
           btnHref={pagePath('contact', i18n.language)}
          />
        </div>
        <section id="restaurant-menu" className="bg-[#f9f6f1] rounded p-5 mb-10 scroll-mt-6">
          <h2 className="title mb-5">{t('services.food.button')}</h2>
          <iframe loading="lazy" src={settings.documents.menu} title={i18n.language === 'fr' ? 'Menu du restaurant Maison Daouia' : 'Maison Daouia restaurant menu'} className="w-full h-[65vh] bg-white" />
          <a className="inline-block underline py-4" href={settings.documents.menu} target="_blank" rel="noopener noreferrer">{i18n.language === 'fr' ? 'Ouvrir ou télécharger le menu (PDF)' : 'Open or download the menu (PDF)'}</a>
        </section>
        <section id="spa-menu" className="bg-[#f9f6f1] rounded p-5 scroll-mt-6">
          <h2 className="title mb-5">{t('services.spa.title')}</h2>
          <iframe loading="lazy" src={settings.documents.spa} title={i18n.language === 'fr' ? 'Carte des soins Maison Daouia' : 'Maison Daouia spa menu'} className="w-full h-[65vh] bg-white" />
          <a className="inline-block underline py-4" href={settings.documents.spa} target="_blank" rel="noopener noreferrer">{i18n.language === 'fr' ? 'Ouvrir ou télécharger la carte du spa (PDF)' : 'Open or download the spa menu (PDF)'}</a>
          <div><a className="btn" href={whatsappUrl(i18n.language, 'spa')} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', { source: 'spa', language: i18n.language })}>{i18n.language === 'fr' ? 'Réserver un hammam ou un soin' : 'Book a hammam or treatment'}</a></div>
        </section>
      </div>
    </div>
  )
}
