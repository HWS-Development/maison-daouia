import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { addDays, bookingUrl, savedSelection, todayInMarrakech, validDates } from '../../lib/booking'
import { track } from '../../lib/analytics'
export default function AvailabilityForm() {
  const { t, i18n } = useTranslation()
  const fr = i18n.language === 'fr'
  const id = useId()
  const [today, setToday] = useState('')
  const [selection, setSelection] = useState({ arrival: '', departure: '', adults: 2 })
  const [error, setError] = useState(false)
  useEffect(() => {
    const arrival = todayInMarrakech()
    setToday(arrival)
    setSelection(savedSelection() || { arrival, departure: addDays(arrival), adults: 2 })
  }, [])
  const update = patch => {
    const next = { ...selection, ...patch }
    if (patch.arrival && next.departure <= patch.arrival) next.departure = addDays(patch.arrival)
    setSelection(next)
    try {
      if (validDates(next.arrival, next.departure)) sessionStorage.setItem('daouia-booking', JSON.stringify(next))
      else sessionStorage.removeItem('daouia-booking')
    } catch { /* Storage may be disabled. */ }
  }
  const submit = event => {
    event.preventDefault()
    if (!validDates(selection.arrival, selection.departure) || selection.adults < 1 || selection.adults > 4) { setError(true); return }
    setError(false)
    track('booking_click', { source: 'availability-form', room_name: 'all', language: i18n.language })
    window.open(bookingUrl(i18n.language, selection), '_blank', 'noopener,noreferrer')
  }
  return <form onSubmit={submit} className="availability-form mt-7 rounded bg-[#f9f6f1] p-4 text-[#2c2c2c] shadow-xl">
    <div className="grid sm:grid-cols-2 gap-3">
      <label htmlFor={`${id}-arrival`}>{fr ? 'Arrivée' : 'Arrival'}<input id={`${id}-arrival`} name="arrival" type="date" required min={today} value={selection.arrival} onChange={event => update({ arrival: event.target.value })} /></label>
      <label htmlFor={`${id}-departure`}>{fr ? 'Départ' : 'Departure'}<input id={`${id}-departure`} name="departure" type="date" required min={selection.arrival ? addDays(selection.arrival) : today} value={selection.departure} onChange={event => update({ departure: event.target.value })} /></label>
    </div>
    <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
      <div><span id={`${id}-guests`}>{fr ? 'Adultes (dès 12 ans)' : 'Adults (ages 12 and over)'}</span><div className="flex items-center gap-4 mt-1" role="group" aria-labelledby={`${id}-guests`}>
        <button type="button" className="counter" disabled={selection.adults === 1} aria-label={fr ? 'Moins d’adultes' : 'Fewer adults'} onClick={() => update({ adults: selection.adults - 1 })}>−</button>
        <output aria-live="polite">{selection.adults}</output>
        <button type="button" className="counter" disabled={selection.adults === 4} aria-label={fr ? 'Plus d’adultes' : 'More adults'} onClick={() => update({ adults: selection.adults + 1 })}>+</button>
      </div></div>
      <button type="submit" className="btn text-base">{t('hero.book')}</button>
    </div>
    <p className="mt-3 text-xs">{fr ? 'Pour les enfants ou plusieurs chambres, précisez votre groupe dans HotelRunner.' : 'For children or multiple rooms, add your full group in HotelRunner.'}</p>
    {error && <p role="alert" className="mt-3 text-red-800">{fr ? 'Choisissez une arrivée à partir d’aujourd’hui, un départ après l’arrivée et de 1 à 4 adultes.' : 'Choose an arrival from today, a departure after arrival and 1 to 4 adults.'}</p>}
  </form>
}
