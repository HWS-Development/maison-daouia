import { useTranslation } from 'react-i18next'
import CustomHero from '../components/layout/CustomHero'
import { privateContent } from '../data/stay'
import { whatsappUrl } from '../lib/contact'
import { track } from '../lib/analytics'
export default function PrivateHire() {
  const { i18n } = useTranslation()
  const content = privateContent[i18n.language]
  return <>
    <CustomHero bgImage="service-yoga.avif" title={content.title} subtitle={content.nav} />
    <section className="content-section text-center">
      <p className="text-lg leading-8 mb-8">{content.text}</p>
      <a className="btn" href={whatsappUrl(i18n.language, 'private')} target="_blank" rel="noopener noreferrer" onClick={() => track('private_quote_click', { language: i18n.language })}>{content.button}</a>
    </section>
  </>
}
