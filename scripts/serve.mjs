import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
const root = path.resolve('dist')
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.avif': 'image/avif', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json', '.pdf': 'application/pdf', '.svg': 'image/svg+xml' }
http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost')
    let file = path.resolve(root, '.' + decodeURIComponent(url.pathname))
    if (!file.startsWith(root + path.sep) && file !== root) throw new Error('Invalid path')
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html')
    const body = await readFile(file)
    const type = mime[path.extname(file)] || 'application/octet-stream'
    const compress = /html|javascript|css|json|xml|text/.test(type) && request.headers['accept-encoding']?.includes('gzip')
    response.writeHead(200, { 'Content-Type': type, ...(compress ? { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } : {}) }).end(compress ? gzipSync(body) : body)
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile(path.join(root, '404.html')))
  }
}).listen(4179, '127.0.0.1', () => console.log('Production preview: http://127.0.0.1:4179'))
