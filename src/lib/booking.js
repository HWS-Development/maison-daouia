export const hotelRunnerBase = 'https://maison-daouia.hotelrunner.com/bv3/search'
export const roomIds = {
  'deluxe-terre': 1121402, 'suite-voyageur-riviere': 1121403,
  'premium-lavande': 1121404, 'premium-foret': 1121405,
  'suite-voyageur-neige': 1121406, 'suite-nomade-champs': 1121407, 'suite-nomade-fruits': 1121408,
}
export function todayInMarrakech(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}
export function addDays(date, days = 1) {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10)
}
export function validDates(arrival, departure, today = todayInMarrakech()) {
  const valid = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) === d
  return valid(arrival) && valid(departure) && arrival >= today && departure > arrival
}
export function bookingUrl(lang, selection) {
  const url = new URL(hotelRunnerBase)
  // HotelRunner BV3 expects full locale codes, observed on this property's engine.
  url.searchParams.set('locale', lang.startsWith('en') ? 'en-US' : 'fr-FR')
  if (selection) {
    const { arrival, departure, adults } = selection
    if (!validDates(arrival, departure) || !Number.isInteger(adults) || adults < 1 || adults > 4) throw new Error('Invalid booking selection')
    const guestRoom = { adult_count: adults, guest_count: adults, child_count: 0, child_ages: [] }
    url.searchParams.set('search', JSON.stringify({ checkin_date: arrival, checkout_date: departure,
      day_count: Math.round((Date.parse(departure) - Date.parse(arrival)) / 86400000), room_count: 1,
      total_adult: adults, total_child: 0, rooms: [guestRoom], guest_rooms: { 0: guestRoom } }))
  }
  // Room filtering did not survive live BV3 tests. Keep the working search
  // until HotelRunner confirms a supported room-specific deep-link contract.
  return url.href
}
export function savedSelection() {
  try {
    const value = JSON.parse(sessionStorage.getItem('daouia-booking'))
    return value && validDates(value.arrival, value.departure) && Number.isInteger(value.adults) && value.adults >= 1 && value.adults <= 4 ? value : undefined
  } catch { return undefined }
}
