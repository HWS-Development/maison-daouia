import { expect, test } from '@playwright/test'
import { handleContact } from '../server/contact.js'

const sample = { name: 'Test Daouia', email: 'test@example.org', message: 'Demande de test sans réservation.' }
const config = {
  CONTACT_FROM: 'site@example.org', RESEND_API_KEY: 'test-only',
  TURNSTILE_SITE_KEY: 'test-widget', TURNSTILE_SECRET_KEY: 'test-only',
}

// Exercise the real handler with mock external services only. Never send test inquiries or analytics.
async function setup(page, lang, { enabled = true, rejectToken = false, failFirst = false } = {}) {
  const mail = []
  await page.route('https://www.googletagmanager.com/**', route => route.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('https://challenges.cloudflare.com/**', route => route.fulfill({
    contentType: 'text/javascript', body: `
      window.turnstile = {
        ready: fn => fn(), remove: () => {},
        render: (target, options) => {
          setTimeout(() => options.callback('test-token'), 25)
          return 'test-id'
        }
      }
      window[new URL(document.currentScript.src).searchParams.get('onload')]?.()
    `,
  }))
  await page.route('**/api/contact/', async route => {
    const req = route.request()
    const request = new Request('https://www.maisondaouia.com/api/contact/', {
      method: req.method(), headers: { ...req.headers(), origin: 'https://www.maisondaouia.com' },
      body: req.postData(),
    })
    const response = await handleContact(request, enabled ? config : {}, null, async (url, options) => {
      if (url.includes('siteverify')) return Response.json({ success: !rejectToken, hostname: 'www.maisondaouia.com', action: 'contact' })
      mail.push({ body: JSON.parse(options.body), key: options.headers['Idempotency-Key'] })
      if (failFirst && mail.length === 1) return Response.json({}, { status: 503 })
      return Response.json({ id: 'mock-id' })
    })
    await route.fulfill({ status: response.status, json: await response.json() })
  })
  await page.goto(`/${lang}/contact/`)
  await page.getByRole('button', { name: lang === 'fr' ? 'Tout accepter' : 'Accept all' }).click()
  return mail
}

async function fill(page) {
  for (const [key, value] of Object.entries(sample)) await page.locator(`#${key}`).fill(value)
}
const events = page => page.evaluate(() => window.dataLayer.filter(item => item[1] === 'contact_submit').map(item => item[2]))

for (const lang of ['fr', 'en']) {
  test(`${lang}: submit with Turnstile, preserve message on mail failure and retry once`, async ({ page }) => {
    const mail = await setup(page, lang, { failFirst: true })
    await fill(page)
    const submit = page.locator('form button[type=submit]')
    await submit.click()
    await expect(page.getByRole('status')).toContainText(lang === 'fr' ? 'conservé' : 'still here')
    await expect(page.locator('#message')).toHaveValue(sample.message)
    expect(await events(page)).toEqual([])
    await submit.click()
    await expect(page.getByRole('status')).toHaveText(lang === 'fr' ? 'Merci, votre demande a été envoyée à Maison Daouia.' : 'Thank you. Your request has been sent to Maison Daouia.')
    await expect(page.locator('#message')).toHaveValue('')
    expect(mail).toHaveLength(2)
    expect(mail[0].key).toBe(mail[1].key)
    expect(mail[1].body).toMatchObject({ to: ['contact@maisondaouia.com'], reply_to: sample.email })
    expect(await events(page)).toEqual([{ language: lang }])
    expect(page.url()).toMatch(new RegExp(`/${lang}/contact/$`))
  })
}

test('no false success if the endpoint returns an HTML page', async ({ page }) => {
  await setup(page, 'fr')
  await fill(page)
  await page.route('**/api/contact/', route => route.request().method() === 'POST'
    ? route.fulfill({ status: 200, contentType: 'text/html', body: '<html>Home</html>' }) : route.fallback())
  await page.locator('form button[type=submit]').click()
  await expect(page.getByRole('status')).toContainText('conservé')
  expect(await events(page)).toEqual([])
})

test('unconfigured service shows other contact options and never posts data', async ({ page }) => {
  const mail = await setup(page, 'fr', { enabled: false })
  await expect(page.getByRole('status')).toContainText('indisponible')
  await expect(page.locator('form a[href^="https://wa.me/212666915556"]')).toBeVisible()
  await expect(page.locator('form button[type=submit]')).toHaveCount(0)
  await expect(page.getByText('Ouvrir mon application e-mail')).toBeVisible()
  expect(mail).toHaveLength(0)
})

for (const [width, height] of [[320,740],[390,844],[430,932],[844,390],[768,1024],[1024,768],[1280,720],[1440,900]]) {
  test(`touch ${width}x${height}: spam rejection, recovery and unobstructed arrival date`, async ({ browser }, testInfo) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' })
    try {
      for (const lang of ['fr', 'en']) {
        const mail = await setup(page, lang, { rejectToken: true })
        await fill(page)
        await page.locator('form button[type=submit]').tap()
        await expect(page.getByRole('status')).toContainText(lang === 'fr' ? 'antispam a échoué' : 'anti-spam check failed')
        await expect(page.locator('form button[type=submit]')).toBeEnabled()
        expect(mail).toHaveLength(0)
        await expect(page.locator('#message')).toHaveValue(sample.message)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        await page.screenshot({ path: testInfo.outputPath(`contact-${lang}.png`) })
        await page.goto(`/${lang}/`)
        const arrival = page.locator('[name=arrival]')
        await arrival.scrollIntoViewIfNeeded()
        await expect(arrival).toBeInViewport()
        expect(await arrival.evaluate(el => {
          const a = el.getBoundingClientRect()
          const b = document.querySelector('.best-price-badge').getBoundingClientRect()
          return !b.width || a.left >= b.right || a.right <= b.left || a.top >= b.bottom || a.bottom <= b.top
        })).toBe(true)
        await page.evaluate(() => localStorage.clear())
      }
    } finally { await page.close() }
  })
}
