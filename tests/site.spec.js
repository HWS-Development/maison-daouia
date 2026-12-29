import { test, expect } from '@playwright/test'
const reject = async (page, lang = 'fr') => {
  await page.getByRole('button', { name: lang === 'fr' ? 'Refuser les cookies optionnels' : 'Reject optional cookies', exact: true }).click()
}
for (const lang of ['fr', 'en']) {
  test(`${lang}: static HTML, phone, complete room details and localized booking`, async ({ page, request }) => {
    const path = lang === 'fr' ? '/fr/chambres/' : '/en/rooms/'
    const response = await request.get(path)
    const html = await response.text()
    expect(html).toContain(`<html lang="${lang}">`)
    expect(html).toContain('hreflang="fr"')
    expect(html).toContain('hreflang="en"')
    expect(html).toContain('LodgingBusiness')
    expect(html).not.toMatch(/Queen|queen|915557/)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(path)
    await reject(page, lang)
    const buttons = page.getByRole('link', { name: lang === 'fr' ? 'Réserver cette chambre' : 'Book this room', exact: true })
    await expect(buttons).toHaveCount(7)
    for (const [name, size, capacity, beds] of [
      ['TERRE', 15, 2, /200 × 200 cm.*100 × 200 cm/],
      ['LAVANDE', 25, 2, /200 × 200 cm.*100 × 200 cm/],
      ['FORÊT', 25, 2, /200 × 200 cm.*100 × 200 cm/],
      ['RIVIÈRE', 25, 3, /200 × 200 cm.*100 × 200 cm.*(offert|no extra charge)/],
      ['NEIGE', 30, 3, /king.*(et un lit simple|and a single bed)/],
      ['CHAMPS', 36, 4, /king.*(et deux lits simples|and two single beds)/],
      ['FRUITS', 35, 4, /king.*(et deux lits simples|and two single beds)/],
    ]) {
      const card = page.locator('main section').filter({ has: page.getByRole('heading', { name }) })
      await expect(card.locator('p').first()).toHaveText(new RegExp(`${size}\\s*m².*: ${capacity}$`))
      await expect(card.locator('p').nth(1)).toHaveText(beds)
      await expect(card.getByRole('link')).toHaveCount(1)
    }
    const currency = lang === 'fr' ? 'DH' : 'MAD'
    const free = lang === 'fr' ? 'Gratuit' : 'Free'
    await expect(page.locator('table tbody td')).toHaveText([free, `150 ${currency}`, `200 ${currency}`, free, `300 ${currency}`, `400 ${currency}`])
    for (const button of await buttons.all()) expect(new URL(await button.getAttribute('href')).searchParams.get('locale')).toBe(lang === 'fr' ? 'fr-FR' : 'en-US')
    await expect(page.locator('footer a[href="tel:+212666915556"]')).toHaveText('+212 666 915 556')
    await expect(page.locator('details')).toHaveCount(10)
    await page.locator('details').first().locator('summary').click()
    await expect(page.locator('details').first()).toContainText('25 minutes')
    expect(errors).toEqual([])
  })
  for (const [width, height] of [[320, 740], [390, 844], [430, 932], [844, 390], [768, 1024], [1440, 900]]) {
    test(`${lang}: responsive ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(`/${lang}/`)
      await reject(page, lang)
      await expect(page.locator('h1')).toContainText('Maison Daouia')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (width < 768 || height === 390) {
        await expect(page.locator('.mobile-actions')).toBeVisible()
        await expect(page.locator('.mobile-actions a')).toHaveCount(2)
        await expect(page.locator('.whatsapp-float')).toBeHidden()
        await expect(page.locator('.best-price-badge')).toBeHidden()
      }
      else await expect(page.locator('.mobile-actions')).not.toBeVisible()
      await page.screenshot({ path: `test-results/home-${lang}-${width}.png`, fullPage: true })
      const path = lang === 'fr' ? '/fr/chambres/' : '/en/rooms/'
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      const photos = page.locator('main section button img')
      await expect(photos).toHaveCount(28)
      expect(await photos.evaluateAll(images => Math.min(...images.map(img => img.getBoundingClientRect().width)))).toBeGreaterThan(100)
      await page.screenshot({ path: `test-results/rooms-${lang}-${width}.png`, fullPage: true })
    })
  }
}
test('refusing cookies still gives access to booking when browser storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage disabled', 'SecurityError') } })
  })
  await page.goto('/fr/')
  await reject(page)
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Vérifier les disponibilités' })).toBeEnabled()
  await expect(page.locator('#daouia-analytics')).toHaveCount(0)
})
test('consent: first visit, refusal persistence, selective opt-in, withdrawal and locale change', async ({ page }) => {
  const optionalRequests = []
  await page.route('https://www.googletagmanager.com/**', route => route.fulfill({ contentType: 'text/javascript', body: '' }))
  page.on('request', request => { if (/google-analytics|googletagmanager|doubleclick/.test(request.url())) optionalRequests.push(request.url()) })
  await page.goto('/fr/')
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(optionalRequests).toEqual([])
  await page.getByRole('button', { name: 'Personnaliser', exact: true }).click()
  await page.getByLabel('Statistiques', { exact: true }).check()
  await page.getByRole('button', { name: 'Enregistrer mes choix', exact: true }).click()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('daouia-consent-v1')))).toMatchObject({ analytics: true, advertising: false })
  await page.reload()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.locator('#daouia-analytics')).toHaveCount(1)
  expect(optionalRequests.length).toBeGreaterThan(0)
  optionalRequests.length = 0
  await page.locator('footer button').click()
  await page.getByRole('button', { name: 'Refuser les cookies optionnels', exact: true }).click()
  await page.waitForLoadState('load')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('daouia-consent-v1')).analytics)).toBe(false)
  await page.goto('/en/contact/')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.getByRole('button', { name: 'Cookie preferences', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Your cookie preferences' })).toBeVisible()
  await reject(page, 'en')
  expect(optionalRequests).toEqual([])
})
test('date selections survive language and navigation changes, outgoing click carries them', async ({ page }) => {
  await page.goto('/fr/')
  await reject(page)
  await page.locator('[name=arrival]').fill('2029-03-10')
  await page.locator('[name=departure]').fill('2029-03-13')
  await page.getByRole('button', { name: 'Plus d’adultes' }).click()
  await page.locator('header a').filter({ hasText: /^EN$/ }).first().click()
  await expect(page.locator('[name=arrival]')).toHaveValue('2029-03-10')
  await expect(page.locator('output')).toHaveText('3')
  // Inspect the actual handoff without navigating to or reserving on the external engine.
  await page.evaluate(() => { window.open = url => { window.__booking = url } })
  await page.getByRole('button', { name: 'Check availability', exact: true }).click()
  const url = new URL(await page.evaluate(() => window.__booking))
  expect(url.searchParams.get('locale')).toBe('en-US')
  expect(JSON.parse(url.searchParams.get('search'))).toMatchObject({ checkin_date: '2029-03-10', checkout_date: '2029-03-13', total_adult: 3 })
})
test('SEO endpoints, PDFs, true 404 and private WhatsApp message', async ({ request, page }) => {
  expect((await request.get('/sitemap.xml')).headers()['content-type']).toContain('xml')
  expect(await (await request.get('/robots.txt')).text()).toContain('https://www.maisondaouia.com/sitemap.xml')
  for (const document of ['menu', 'spa']) expect((await request.get(`/documents/${document}.pdf`)).headers()['content-type']).toBe('application/pdf')
  expect((await request.get('/not-a-page/')).status()).toBe(404)
  await page.goto('/fr/privatisation-et-retraites/')
  await reject(page)
  const href = await page.getByRole('link', { name: 'Demander un devis sur WhatsApp' }).getAttribute('href')
  expect(new URL(href).pathname).toBe('/212666915556')
  expect(new URL(href).searchParams.get('text')).toContain('privatiser Maison Daouia')
})

test('all localized pages hydrate and every lazy image loads', async ({ page }) => {
  test.setTimeout(90000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error' && /hydration|Minified React/.test(message.text())) errors.push(message.text()) })
  await page.goto('/fr/')
  await reject(page)
  for (const path of ['/fr/', '/en/', '/fr/chambres/', '/en/rooms/', '/fr/services/', '/en/services/', '/fr/galerie/', '/en/gallery/', '/fr/contact/', '/en/contact/', '/fr/conditions-generales/', '/en/terms/', '/fr/privatisation-et-retraites/', '/en/private-hire-and-retreats/']) {
    await page.goto(path)
    await expect(page.locator('h1')).toHaveCount(1)
    const lang = path.split('/')[1]
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('footer a[href="tel:+212666915556"]')).toHaveText('+212 666 915 556')
    await expect(page.locator('body')).not.toContainText(/915\s*557/)
    await expect(page.locator('img:not([alt]), img[alt=""]')).toHaveCount(0)
    const bookingLinks = await page.locator('a[href*="hotelrunner.com"]').evaluateAll(links => links.map(link => link.href))
    expect(bookingLinks.length).toBeGreaterThanOrEqual(3)
    for (const href of bookingLinks) {
      expect(new URL(href).hostname).toBe('maison-daouia.hotelrunner.com')
      expect(new URL(href).searchParams.get('locale')).toBe(lang === 'fr' ? 'fr-FR' : 'en-US')
    }
    const messages = await page.locator('a[href*="wa.me"]').evaluateAll(links => links.map(link => link.href))
    expect(messages.length).toBeGreaterThanOrEqual(2)
    for (const href of messages) {
      expect(new URL(href).pathname).toBe('/212666915556')
      expect(new URL(href).searchParams.get('text')).toMatch(lang === 'fr' ? /^Bonjour, je souhaite/ : /^Hello, I would like/)
    }
    if (path.endsWith('/contact/')) await expect(page.locator('details')).toHaveCount(10)
    await page.locator('img').evaluateAll(images => images.forEach(image => { image.loading = 'eager' }))
    await expect.poll(() => page.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)), { message: `Images on ${path}`, timeout: 10000 }).toBe(true)
    const alternatives = page.locator('head link[rel=alternate][hreflang]')
    await expect(alternatives).toHaveCount(3)
    await expect(page.locator('head link[rel=canonical]')).toHaveAttribute('href', 'https://www.maisondaouia.com' + path)
  }
  expect(errors).toEqual([])
})

test('actual analytics loader is gated and unloading stops tracking (stubbed network)', async ({ page }) => {
  let loads = 0
  await page.route('https://www.googletagmanager.com/gtag/js?**', async route => {
    loads++
    await route.fulfill({ contentType: 'text/javascript', body: 'window.__gaLoaded = true;' })
  })
  await page.goto('/fr/')
  await reject(page)
  expect(loads).toBe(0)
  await page.locator('footer button').click()
  await page.getByRole('button', { name: 'Tout accepter', exact: true }).click()
  await expect.poll(() => loads).toBe(1)
  await page.evaluate(() => { window.__events = []; window.gtag = (...args) => window.__events.push(args) })
  // Intercept navigation while preserving the real event handler.
  const booking = page.locator('a[href*="hotelrunner"]').first()
  await booking.evaluate(element => element.addEventListener('click', event => event.preventDefault()))
  await booking.click()
  expect(await page.evaluate(() => window.__events.some(event => event[1] === 'booking_click'))).toBe(true)
  await page.locator('footer button').click()
  await page.getByRole('button', { name: 'Refuser les cookies optionnels', exact: true }).click()
  await page.waitForLoadState('load')
  expect(loads).toBe(1)
  await expect(page.locator('#daouia-analytics')).toHaveCount(0)
})

test('room photo dialog closes by keyboard and tariff editor downloads real configuration', async ({ page }) => {
  await page.goto('/fr/chambres/')
  await reject(page)
  await page.locator('button:has(img)').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.goto('/editor.html')
  await expect(page.locator('#half-adult')).toHaveValue('200')
  await page.locator('#half-adult').fill('210')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Télécharger settings.json' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('settings.json')
})
