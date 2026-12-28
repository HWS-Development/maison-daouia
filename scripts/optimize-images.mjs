import { readdir, mkdir, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
const source = path.resolve('public/images')
const output = path.resolve('public/media')
await mkdir(output, { recursive: true })
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  return (await Promise.all(entries.map(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]))).flat()
}
const manifest = {}
let originalBytes = 0, optimizedBytes = 0
for (const file of (await walk(source)).filter(file => /\.(png|jpe?g|webp|avif)$/i.test(file))) {
  const original = '/' + path.relative(path.resolve('public'), file).split(path.sep).join('/')
  const image = sharp(file).rotate()
  const meta = await image.metadata()
  const widths = [...new Set([320, 640, 1024, 1600, Math.min(meta.width, 1920)].filter(width => width <= meta.width))].sort((a, b) => a - b)
  const name = createHash('sha256').update(original).digest('hex').slice(0, 12)
  const variants = []
  for (const width of widths) {
    const filename = `${name}-${width}.webp`
    await image.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(output, filename))
    variants.push({ width, src: `/media/${filename}` })
  }
  const largest = variants.at(-1)
  manifest[original] = { src: largest.src, srcSet: variants.map(v => `${v.src} ${v.width}w`).join(', '), width: meta.width, height: meta.height }
  originalBytes += (await stat(file)).size
  optimizedBytes += (await stat(path.resolve('public' + largest.src))).size
}
await writeFile('src/data/media.json', JSON.stringify(manifest, null, 2) + '\n')
console.log(`Optimized ${Object.keys(manifest).length} images. Largest variants: ${(optimizedBytes / 1048576).toFixed(1)} MB vs ${(originalBytes / 1048576).toFixed(1)} MB of originals.`)
