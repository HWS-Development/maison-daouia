// Shared by Vercel and Cloudflare Pages. Never accept a recipient, sender or subject from a browser.
const recipient = 'contact@maisondaouia.com'
const origins = new Set(['https://www.maisondaouia.com', 'https://maison-daouia.pages.dev'])
const maxBytes = 32 * 1024
const emailPattern = /^[^\s@,;<>:"\\]+@(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i
const isMailbox = value => typeof value === 'string' && value.length <= 254 && emailPattern.test(value)
const reply = (status, body, headers = {}) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', ...headers },
})
const failure = status => reply(status, { ok: false })

// Best-effort burst filter per warm instance. Turnstile is mandatory across all instances.
const attempts = new Map()
function throttled(ip) {
  if (!ip) return false
  const now = Date.now()
  const entry = attempts.get(ip)
  if (entry?.until > now) return ++entry.count > 5
  if (attempts.size >= 2048) attempts.delete(attempts.keys().next().value)
  attempts.set(ip, { count: 1, until: now + 60_000 })
  return false
}

async function readInput(request) {
  if (Number(request.headers.get('content-length')) > maxBytes) return null
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let text = '', size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      return null
    }
    text += decoder.decode(value, { stream: true })
  }
  return JSON.parse(text + decoder.decode())
}

function validInput({ name, email, message, language, website, token, requestId }) {
  return typeof name === 'string' && name.trim() && name.length <= 100 && !/[\r\n]/.test(name)
    && isMailbox(email) && typeof message === 'string' && message.trim() && message.length <= 4000
    && ['fr', 'en'].includes(language) && website === ''
    && typeof token === 'string' && token.length > 0 && token.length <= 2048
    && typeof requestId === 'string' && /^[a-f0-9-]{36}$/i.test(requestId)
}

export async function handleContact(request, env, ip, send = fetch) {
  const { TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, CONTACT_FROM, RESEND_API_KEY } = env
  const configured = Boolean(TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY && RESEND_API_KEY && isMailbox(CONTACT_FROM))
  if (request.method === 'GET') {
    return reply(200, { siteKey: configured ? TURNSTILE_SITE_KEY : null })
  }
  if (request.method !== 'POST') return reply(405, { ok: false }, { Allow: 'GET, POST' })
  const origin = request.headers.get('origin')
  if (!origins.has(origin) || new URL(request.url).origin !== origin) return failure(403)
  if (!configured) return failure(503)
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return failure(415)
  if (throttled(ip)) return reply(429, { ok: false }, { 'Retry-After': '60' })

  let data
  try { data = await readInput(request) } catch { return failure(400) }
  if (!data || !validInput(data)) return failure(400)
  const { name, email, message, language, token, requestId } = data
  try {
    const check = await send('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000),
      body: new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token }),
    })
    if (!check.ok) return failure(503)
    const result = await check.json()
    if (result.success !== true || result.action !== 'contact' || result.hostname !== new URL(origin).hostname) {
      return failure(403)
    }

    const response = await send('https://api.resend.com/emails', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json',
        'Idempotency-Key': `maison-daouia/contact/${requestId}`,
      },
      body: JSON.stringify({
        from: `Maison Daouia <${CONTACT_FROM}>`, to: [recipient], reply_to: email,
        subject: `Maison Daouia — Demande de contact (${language.toUpperCase()})`,
        text: `Nom : ${name.trim()}\nE-mail : ${email}\n\n${message.trim()}`,
      }),
    })
    if (!response.ok) return failure(response.status === 429 ? 429 : 502)
    const { id } = await response.json()
    if (typeof id !== 'string' || !id.trim()) return failure(502)
    return reply(200, { ok: true })
  } catch {
    // Never log contact data, provider responses or tokens.
    return failure(502)
  }
}
