import { useTranslation } from 'react-i18next'
import FAQ from '../components/stay/FAQ'
import LocationSection from '../components/home/LocationSection'
import ContactForm from '../components/ContactForm'
import { imageSource } from '../lib/media'

export default function Contact() {
  const { t } = useTranslation()
  return <>
    <div className="relative min-h-screen bg-fixed bg-cover bg-center"
      style={{ backgroundImage: `url('${imageSource('/images/contact-cover.avif')}')` }}>
      <div className="absolute inset-0 bg-black/45" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-48 pb-24">
        <div className="flex flex-col items-center mb-12">
          <h1 className="text-center text-white text-4xl md:text-5xl font-extrabold">{t('contact.title')}</h1>
          <p className="mt-2 text-center text-white max-w-96">{t('contact.subtitle')}</p>
        </div>
        <div className="mx-auto w-full max-w-3xl rounded-2xl bg-white/95 p-6 md:p-8 shadow-2xl">
          <ContactForm />
        </div>
      </div>
    </div>
    <LocationSection />
    <FAQ />
  </>
}
