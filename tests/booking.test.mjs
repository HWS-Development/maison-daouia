import test from 'node:test'
import assert from 'node:assert/strict'
import { addDays, bookingUrl, todayInMarrakech, validDates } from '../src/lib/booking.js'

test('calendar boundaries and Marrakech timezone do not shift selected dates', () => {
  assert.equal(addDays('2028-02-28'), '2028-02-29')
  assert.equal(addDays('2027-12-31'), '2028-01-01')
  assert.equal(todayInMarrakech(new Date('2026-12-28T23:30:00Z')), '2026-12-29')
  assert.equal(validDates('2027-02-29', '2027-03-02', '2026-12-28'), false)
  assert.equal(validDates('2026-12-27', '2026-12-30', '2026-12-28'), false)
  assert.equal(validDates('2027-03-10', '2027-03-10', '2026-12-28'), false)
})
test('HotelRunner receives complete locale, dates and adult occupancy encoded once', () => {
  for (const [lang, locale] of [['fr', 'fr-FR'], ['en', 'en-US']]) {
    const url = new URL(bookingUrl(lang, { arrival: '2029-03-25', departure: '2029-03-28', adults: 3 }))
    assert.equal(url.origin, 'https://maison-daouia.hotelrunner.com')
    assert.equal(url.searchParams.get('locale'), locale)
    const search = JSON.parse(url.searchParams.get('search'))
    assert.equal(search.checkin_date, '2029-03-25')
    assert.equal(search.checkout_date, '2029-03-28')
    assert.equal(search.day_count, 3)
    assert.equal(search.rooms[0].adult_count, 3)
    assert.deepEqual(search.rooms[0], search.guest_rooms['0'])
  }
  for (const adults of [0, 5, 1.5, '2']) assert.throws(() => bookingUrl('fr', { arrival: '2029-01-01', departure: '2029-01-02', adults }))
})
