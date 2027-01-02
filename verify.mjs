import { gleamluxConfig } from './src/data/gleamluxConfig.js'
import fs from 'node:fs'
import { products } from './src/data/products.js'
import { gleamlux } from './src/data/gleamlux.js'
import { siteContent } from './src/data/siteContent.js'
import assert from 'node:assert/strict'
const all = products,
  ids = new Set(all.map((p) => p.id))
assert.equal(ids.size, all.length)
for (const p of all)
  assert(p.images[0] && p.images[1] && p.images[0] !== p.images[1], 'Missing room/studio pair: ' + p.id)
for (const id of [...siteContent.featured, ...siteContent.hero.map((h) => h.id)]) assert(ids.has(id), id)
const paths = new Set([
  ...all.flatMap((p) => [...p.images, ...p.videos]),
  gleamluxConfig.heroImage,
  siteContent.customisationFilm,
  siteContent.archivedShopFilm,
  ...siteContent.showroomFilms,
  ...siteContent.instagramFeed.map((tile) => tile.image),
  ...gleamlux
    .flatMap((p) => [p.lifestyleImage, p.studioWhiteImage, ...p.galleryImages, p.videoUrl])
    .filter(Boolean),
  ...[gleamluxConfig.heroVideoUrl].filter(Boolean),
  ...siteContent.catalogues.map((c) => c.image),
])
for (const f of fs.readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.jsx'))) {
  const s = fs.readFileSync('src/' + f, 'utf8')
  for (const m of s.matchAll(/['"]([\w-]+\.(?:png|webp|jpg|gif))['"]/g))
    paths.add('assets/images/' + m[1])
  for (const m of s.matchAll(/film\(['"]?(\w+)['"]?\)/g))
    if (/^\d+$|^architecture$/.test(m[1])) paths.add('assets/videos/' + m[1] + '.mp4')
}
const files = fs
  .readdirSync('public/assets', { recursive: true })
  .map((f) => 'assets/' + f.replaceAll('\\', '/'))
  .filter((f) => fs.statSync('public/' + f).isFile())
assert.equal(new Set(gleamlux.map((p) => p.id)).size, gleamlux.length)
for (const p of gleamlux)
  assert(
    p.brand === 'gleamlux' &&
      p.lifestyleImage &&
      p.studioWhiteImage &&
      p.studioWhiteImage !== p.lifestyleImage &&
      !siteContent.showroomFilms.includes(p.videoUrl),
  )
assert(!siteContent.showroomFilms.includes(gleamluxConfig.heroVideoUrl))
for (const path of paths) if (!/^https?:/.test(path)) assert(files.includes(path), path)
for (const path of files) assert(fs.statSync('public/' + path).size > 0, path)
console.log(
  all.length,
  'unique products,',
  gleamlux.length,
  'Gleamlux,',
  files.length,
  'media files verified',
)
