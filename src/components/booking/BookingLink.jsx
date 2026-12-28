import { useTranslation } from 'react-i18next'
import { bookingUrl, savedSelection } from '../../lib/booking'
import { track } from '../../lib/analytics'

export default function BookingLink({ children, room, source = 'page', className = 'btn', ...props }) {
  const { i18n } = useTranslation()
  return <a {...props} className={className} href={bookingUrl(i18n.language, undefined, room)} target="_blank" rel="noopener noreferrer"
    onClick={event => {
      event.currentTarget.href = bookingUrl(i18n.language, savedSelection(), room)
      track('booking_click', { room_name: room || 'all', source, language: i18n.language })
    }}>{children}</a>
}
