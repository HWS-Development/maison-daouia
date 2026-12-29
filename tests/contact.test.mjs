import test from 'node:test'
import assert from 'node:assert/strict'
import { handleContact } from '../server/contact.js'
import { onRequest } from '../functions/api/contact.js'
import vercel from '../api/contact.js'

const origin = 'https://www.maisondaouia.com'
const endpoint = origin + '/api/contact/'
const config = {
  CONTACT_FROM: 'site@example.org', RESEND_API_KEY: 'private-mail',
  TURNSTILE_SITE_KEY: 'public-key', TURNSTILE_SECRET_KEY: 'private-challenge',
}
const inquiry = {
  name: 'Élodie', email: 'elodie+test@example.org', message: 'Deux nuits, s’il vous plaît.',
  language: 'fr', token: 'once', website: '', requestId: crypto.randomUUID(),
}
const verified = { success: true, action: 'contact', hostname: 'www.maisondaouia.com' }
function post(overrides = {}, headers = {}) {
  return new Request(endpoint, { method: 'POST', body: JSON.stringify({ ...inquiry, ...overrides }),
    headers: { origin, 'content-type': 'application/json', ...headers } })
}

test('both hosting platforms expose only the public key, fail closed without secrets', async () => {
  const request = new Request(endpoint)
  const cf = await onRequest({ request, env: config })
  assert.deepEqual(await cf.json(), { siteKey: 'public-key' })
  assert.equal(cf.headers.get('cache-control'), 'no-store')
  assert.deepEqual(Object.keys(await (await vercel.fetch(request)).json()), ['siteKey'])
  for (const key of Object.keys(config)) {
    const env = { ...config, [key]: '' }
    assert.equal((await handleContact(post(), env)).status, 503)
    assert.deepEqual(await (await handleContact(request, env)).json(), { siteKey: null })
  }
})

test('a valid request goes to the house only, with reply-to and a stable retry key', async () => {
  const calls = []
  const stub = async (url, options) => {
    calls.push({ url, options })
    return Response.json(calls.length === 1 ? verified : { id: 'accepted' })
  }
  const res = await handleContact(post({ to: 'other@example.org', subject: 'untrusted' }), config, null, stub)
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true })
  assert.deepEqual(calls.map(call => call.url), ['https://challenges.cloudflare.com/turnstile/v0/siteverify', 'https://api.resend.com/emails'])
  assert.deepEqual(Object.fromEntries(calls[0].options.body), { secret: config.TURNSTILE_SECRET_KEY, response: inquiry.token })
  const { body, headers } = calls[1].options
  assert.equal(headers['Idempotency-Key'], `maison-daouia/contact/${inquiry.requestId}`)
  assert.equal(headers.Authorization, 'Bearer private-mail')
  assert.deepEqual(JSON.parse(body), {
    to: ['contact@maisondaouia.com'], from: 'Maison Daouia <site@example.org>', reply_to: inquiry.email,
    subject: 'Maison Daouia — Demande de contact (FR)',
    text: `Nom : Élodie\nE-mail : ${inquiry.email}\n\n${inquiry.message}`,
  })
})

test('honeypot, malformed, oversized and cross-origin requests never reach providers', async () => {
  let calls = 0
  const invalid = [
    post({ website: 'spam' }), post({ name: ' ' }), post({ name: 'A\r\nB' }), post({ email: 'x@y.co\r\nBcc: x@x.co' }),
    post({ email: 'a@b.co,c@d.co' }), post({ message: ' ' }), post({ language: 'es' }), post({ token: '' }),
    post({ message: 'a'.repeat(4001) }), post({ extra: 'x'.repeat(33000) }), post({ message: [] }),
    post({}, { origin: 'https://unrelated.example' }), post({}, { 'content-type': 'text/plain' }),
    new Request(endpoint, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{' }),
    new Request(endpoint, { method: 'PUT' }),
  ]
  for (const req of invalid) {
    const res = await handleContact(req, config, null, () => { calls++ })
    assert.ok(res.status >= 400 && res.status < 500)
  }
  assert.equal(calls, 0)
})

test('challenge must match this origin, action and a successful one-time response', async () => {
  for (const bad of [{ success: false }, { action: 'login' }, { hostname: 'wrong.example' }]) {
    const calls = []
    const res = await handleContact(post(), config, null, url => {
      calls.push(url)
      return Response.json({ ...verified, ...bad })
    })
    assert.equal(res.status, 403)
    assert.equal(calls.length, 1)
  }
})

test('provider errors, timeouts and ambiguous success never count as sent', async () => {
  for (const provider of [() => Response.json({ error: 'sensitive' }, { status: 422 }), () => Response.json({}),
    () => new Response('<html>unexpected</html>'), () => { throw Error('timeout') }]) {
    const res = await handleContact(post(), config, null, url => url.includes('siteverify') ? Response.json(verified) : provider())
    assert.equal(res.status, 502)
    assert.deepEqual(await res.json(), { ok: false })
  }
})

test('bursts are throttled per address on the same instance', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await handleContact(post({ token: '' }), config, '192.0.2.1')).status, 400)
  const blocked = await handleContact(post({ token: '' }), config, '192.0.2.1')
  assert.equal(blocked.status, 429)
  assert.equal(blocked.headers.get('retry-after'), '60')
  assert.equal((await handleContact(post({ token: '' }), config, '192.0.2.2')).status, 400)
})
