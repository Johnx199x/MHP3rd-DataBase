/**
 * Genera `public/sitemap.xml` a partir de los datos.
 *
 * Incluye las rutas estáticas y las fichas individuales de cada monstruo y
 * cada misión (`/monsters/:slug`, `/quests/:slug`). Se ejecuta antes de
 * `vite build` (ver script `build` en package.json), así que el sitemap
 * publicado siempre coincide con data.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { toSlug, toQuestSlug } from '../src/utils/slug.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE_URL = 'https://mhp3rd-database.vercel.app'

const data = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'Assets', 'data.json'), 'utf8')
)

const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/monsters', priority: '0.9', changefreq: 'weekly' },
  { path: '/quests', priority: '0.8', changefreq: 'weekly' },
  { path: '/items', priority: '0.4', changefreq: 'monthly' },
  { path: '/locations', priority: '0.4', changefreq: 'monthly' },
  { path: '/compare', priority: '0.4', changefreq: 'monthly' },
  { path: '/favorites', priority: '0.3', changefreq: 'monthly' },
  { path: '/about', priority: '0.5', changefreq: 'monthly' }
]

const monsterRoutes = data.monsters.map((monster) => ({
  path: `/monsters/${toSlug(monster.name)}`,
  priority: '0.7',
  changefreq: 'monthly'
}))

const questRoutes = data.quests.map((quest) => ({
  path: `/quests/${toQuestSlug(quest)}`,
  priority: '0.5',
  changefreq: 'monthly'
}))

const seen = new Set()
const routes = [...staticRoutes, ...monsterRoutes, ...questRoutes].filter(
  (route) => {
    if (seen.has(route.path)) return false
    seen.add(route.path)
    return true
  }
)

const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes
    .map(
      ({ path: routePath, priority, changefreq }) =>
        `  <url>\n` +
        `    <loc>${SITE_URL}${routePath}</loc>\n` +
        `    <changefreq>${changefreq}</changefreq>\n` +
        `    <priority>${priority}</priority>\n` +
        `  </url>`
    )
    .join('\n') +
  '\n</urlset>\n'

fs.writeFileSync(path.join(ROOT, 'public', 'sitemap.xml'), xml)
console.log(`sitemap.xml: ${routes.length} URLs`)
