import test from 'node:test'
import assert from 'node:assert/strict'
import { handleContact } from '../server/contact.js'
import { onRequest } from '../functions/api/contact.js'
import vercel from '../api/contact.js'

const origin = 'https://www.maisondaouia.com'
const endpoint = origin + '/api/contact/'
const fields = { name: 'Test', email: 'test@example.org', message: 'Bonjour', website: '', token: 'once', language: 'fr', requestId: crypto.randomUUID() }
const post = (changes = {}, headers = {}) => new Request(endpoint, {
  method: 'POST', headers: { origin, 'content-type': 'application/json', ...headers }, body: JSON.stringify({ ...fields, ...changes }),
})

test('local and preview builds cannot send mail', async () => {
  const request = new Request('https://example.vercel.app/api/contact/')
  assert.deepEqual(await (await vercel.fetch(request)).json(), { siteKey: null })
  assert.equal((await onRequest({ request: new Request(request.url, { method: 'POST' }) })).status, 403)
})

test('only the public key and acknowledgement cross the relay boundary', async () => {
  const config = await handleContact(new Request(endpoint), null, () => Response.json({ siteKey: 'public', private: 'no' }))
  assert.deepEqual(await config.json(), { siteKey: 'public' })
  assert.equal(config.headers.get('cache-control'), 'no-store')
  const req = post({ to: 'other@example.org' }, { cookie: 'private', authorization: 'private' })
  let call
  const res = await handleContact(req, null, (url, options) => {
    call = { url, options }
    return Response.json({ ok: true, extra: 'private' })
  })
  assert.equal(call.url, 'https://hws-daouia-contact.pages.dev/api/contact/')
  assert.equal(call.options.redirect, 'manual')
  assert.deepEqual(call.options.headers, { 'Content-Type': 'application/json', Origin: origin })
  assert.deepEqual(JSON.parse(call.options.body), fields)
  assert.deepEqual(await res.json(), { ok: true })
})

test('cross-origin, oversized and spam requests are blocked before forwarding', async () => {
  for (const req of [post({ website: 'spam' }), post({ token: '' }), post({ extra: 'x'.repeat(33000) }),
    post({}, { origin: 'https://example.org' }), post({}, { 'content-type': 'text/plain' }), new Request(endpoint, { method: 'PUT' })]) {
    const res = await handleContact(req, null, () => { throw Error('unexpected call') })
    assert.ok(res.status >= 400 && res.status < 500)
  }
})

test('failure and ambiguous responses never become a success', async () => {
  for (const send of [() => new Response('<html>'), () => Response.json({}), () => { throw Error('timeout') }]) {
    assert.equal((await handleContact(post(), null, send)).status, 502)
  }
  for (const status of [400, 403, 429, 503]) {
    const res = await handleContact(post(), null, () => Response.json({ private: true }, { status }))
    assert.equal(res.status, status)
    assert.deepEqual(await res.json(), { ok: false })
  }
})

test('per-visitor burst limit is independent of the shared service', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await handleContact(post({ token: '' }), '192.0.2.1')).status, 400)
  assert.equal((await handleContact(post({ token: '' }), '192.0.2.1')).status, 429)
  assert.equal((await handleContact(post({ token: '' }), '192.0.2.2')).status, 400)
})
