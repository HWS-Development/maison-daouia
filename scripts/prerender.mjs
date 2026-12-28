import { readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { render, hotelSchema as schema } from '../.prerender/entry-server.js'
import { routes, origin } from '../src/lib/routes.js'
import { seo } from '../src/data/seo.js'
const template = await readFile('dist/index.html', 'utf8')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const sitemap = []
for (const [key, languages] of Object.entries(routes)) {
  for (const [lang, url] of Object.entries(languages)) {
    const [title, description] = seo[lang][key]
    const alternates = [...Object.entries(languages), ['x-default', languages.fr]]
    const head = `<meta data-route-seo name="description" content="${escape(description)}" />
      <link data-route-seo rel="canonical" href="${origin + url}" />
      ${alternates.map(([code, value]) => `<link data-route-seo rel="alternate" hreflang="${code}" href="${origin + value}" />`).join('\n')}
      <meta data-route-seo property="og:title" content="${escape(title)}" />
      <meta data-route-seo property="og:description" content="${escape(description)}" />
      <meta data-route-seo property="og:url" content="${origin + url}" />
      <meta data-route-seo property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}" />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="${origin}/images/pool.avif" />
      <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`
    const html = template.replace('<html lang="fr">', `<html lang="${lang}">`).replace('<title>Maison Daouia</title>', `<title>${escape(title)}</title>`).replace('<!--route-seo-->', head).replace('<div id="root"></div>', `<div id="root">${render(url)}</div>`)
    const directory = path.join('dist', url)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), html)
    sitemap.push(`<url><loc>${origin + url}</loc>${alternates.map(([code, value]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${origin + value}" />`).join('')}</url>`)
  }
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${sitemap.join('')}</urlset>`)
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
await writeFile('dist/index.html', '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Maison Daouia</title><meta http-equiv="refresh" content="0;url=/fr/"><a href="/fr/">Maison Daouia</a></html>')
await writeFile('dist/404.html', template.replace('<!--route-seo-->', '<meta name="robots" content="noindex" />').replace('<div id="root"></div>', `<div id="root">${render('/not-found/')}</div>`))
console.log(`Prerendered ${sitemap.length} localized routes, sitemap.xml, robots.txt and 404.html.`)
