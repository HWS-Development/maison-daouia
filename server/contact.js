// This site is editable by the property. Only the separately deployed HWS relay
// has Turnstile and mail credentials and it enforces its own verification policy.
const relay = 'https://hws-daouia-contact.pages.dev/api/contact/'
const origins = new Set(['https://www.maisondaouia.com', 'https://maison-daouia.pages.dev'])
const attempts = new Map()
const maxBytes = 32 * 1024

function reply(status, body = { ok: false }) {
  const headers = { 'Cache-Control': 'no-store' }
  if (status === 405) headers.Allow = 'GET, POST'
  if (status === 429) headers['Retry-After'] = '60'
  return Response.json(body, { status, headers })
}

function throttled(ip) {
  if (!ip) return false
  const now = Date.now()
  const current = attempts.get(ip)
  if (current?.until > now) return ++current.count > 5
  if (attempts.size >= 2048) attempts.delete(attempts.keys().next().value)
  attempts.set(ip, { count: 1, until: now + 60_000 })
  return false
}

async function readFields(request) {
  if (Number(request.headers.get('content-length')) > maxBytes || !request.body) return null
  const reader = request.body.getReader()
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
  const { name, email, message, website, token, language, requestId } = JSON.parse(text + decoder.decode())
  if (website !== '' || ![name, email, message, token, language, requestId].every(s => typeof s === 'string' && s.trim())) return null
  return { name, email, message, website, token, language, requestId }
}

export async function handleContact(request, ip, send = fetch) {
  const { method } = request
  const origin = new URL(request.url).origin
  if (!['GET', 'POST'].includes(method)) return reply(405)
  if (!origins.has(origin)) return method === 'GET' ? reply(200, { siteKey: null }) : reply(403)
  const controller = new AbortController()
  const options = { method, redirect: 'manual', signal: controller.signal }
  if (method === 'POST') {
    if (request.headers.get('origin') !== origin) return reply(403)
    if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return reply(415)
    if (throttled(ip)) return reply(429)
    const fields = await readFields(request).catch(() => null)
    if (!fields) return reply(400)
    // Never forward cookies, authorization, user headers, visitor IP or extra fields.
    options.headers = { 'Content-Type': 'application/json', Origin: origin }
    options.body = JSON.stringify(fields)
  }
  const timer = setTimeout(() => controller.abort(), method === 'GET' ? 6000 : 16000)
  try {
    const res = await send(relay, options)
    if (!res.ok) return reply([400, 403, 429, 503].includes(res.status) ? res.status : 502)
    const data = await res.json()
    if (method === 'GET') return reply(200, { siteKey: typeof data?.siteKey === 'string' ? data.siteKey : null })
    return data?.ok === true ? reply(200, { ok: true }) : reply(502)
  } catch {
    return reply(502)
  } finally { clearTimeout(timer) }
}
