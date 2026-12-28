import { useTranslation } from 'react-i18next'
import settings from '../../../public/content/settings.json'
import { offerActive } from '../../lib/contact'
import BookingLink from '../booking/BookingLink'
export default function DirectBooking() {
  const { t, i18n } = useTranslation()
  const fr = i18n.language === 'fr'
  const points = fr ? ['Petit-déjeuner compris', 'Une équipe joignable sur WhatsApp avant et pendant votre séjour', 'Transfert, dîner, hammam ou excursion : nous préparons tout avec vous'] : ['Breakfast included', 'A team you can reach on WhatsApp before and during your stay', 'Transfer, dinner, hammam or excursion: we plan it all with you']
  if (offerActive()) points.unshift(fr ? `${settings.directOffer.percent} % de remise sur votre chambre avec petit-déjeuner` : `${settings.directOffer.percent}% off your room with breakfast`)
  return <section className="content-section text-center">
    <h2 className="title">{fr ? 'Réservez en direct avec la maison' : 'Book direct with the house'}</h2>
    <ul className="my-7 grid sm:grid-cols-2 gap-5 text-left">{points.map(point => <li key={point} className="flex gap-3"><span aria-hidden="true" className="text-[#506332]">✓</span>{point}</li>)}</ul>
    <BookingLink source="direct-benefits">{t('hero.book')}</BookingLink>
  </section>
}
