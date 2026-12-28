import BookingLink from './BookingLink'
import { useTranslation } from 'react-i18next'
export default function BookingButton({ label, className = '' }) {
  const { t } = useTranslation()
  return <BookingLink className={`btn ${className}`}>{label || t('hero.book')}</BookingLink>
}
