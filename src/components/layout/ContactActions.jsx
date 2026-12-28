import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import BookingLink from '../booking/BookingLink'
import { whatsappUrl } from '../../lib/contact'
import { track } from '../../lib/analytics'
import ResponsiveImage from '../ResponsiveImage'
export default function ContactActions() {
  const { i18n } = useTranslation()
  const fr = i18n.language === 'fr'
  return <>
    <div className="mobile-actions"><BookingLink source="mobile-bar">{fr ? 'Réserver' : 'Book'}</BookingLink><a className="btn" href={whatsappUrl(i18n.language)} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', { source: 'mobile-bar', language: i18n.language })}>WhatsApp</a></div>
    <BookingLink source="best-price-badge" className="best-price-badge"><ResponsiveImage sizes="100px" src={fr ? '/images/gallery/ChatGPT_Image_Dec_5__2025__03_20_39_PM-removebg-preview.png' : '/images/gallery/ChatGPT_Image_Dec_5__2025__03_23_08_PM-removebg-preview.png'} alt={fr ? 'Réservez en direct, meilleur prix' : 'Book direct, best price'} /></BookingLink>
    <a className="whatsapp-float" href={whatsappUrl(i18n.language)} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', { source: 'floating', language: i18n.language })}><MessageCircle aria-hidden="true" /></a>
  </>
}
