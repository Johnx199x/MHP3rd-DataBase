/**
 * Metadatos por ruta (title / description / canonical).
 *
 * Al ser una SPA, index.html se sirve igual para todas las rutas, así que los
 * metadatos hay que actualizarlos en cliente. `applyPageMeta` muta el <head>
 * en cada cambio de ruta para que title, description y canonical coincidan
 * con lo que el buscador está viendo.
 */

const SITE_URL = 'https://mhp3rd-database.vercel.app'
const SITE_NAME = 'MHP3rd Database'

export const PAGE_META = {
  '/': {
    title: `${SITE_NAME} — Monster Hunter Portable 3rd: Monsters, Quests & Loot`,
    description:
      'Fan database for Monster Hunter Portable 3rd: 60 monsters with weaknesses, ' +
      'elements, drop rates and hunt tips, plus all 129 Village and Guild quests ' +
      'with rewards and key quest markers.',
    path: '/'
  },
  '/monsters': {
    title: `Monsters — ${SITE_NAME}`,
    description:
      'Every monster in Monster Hunter Portable 3rd with elemental weaknesses, danger ' +
      'rating, ailments, breakable parts, carve tables and hunt tips.',
    path: '/monsters'
  },
  '/quests': {
    title: `Quests — ${SITE_NAME}`,
    description:
      'All 129 Village and Guild quests in Monster Hunter Portable 3rd, with objectives, ' +
      'rewards, locations, difficulty and key quest identification.',
    path: '/quests'
  },
  '/items': {
    title: `Items — ${SITE_NAME}`,
    description:
      'Material catalog for Monster Hunter Portable 3rd: every monster drop and carve, ' +
      'grouped by source monster, rank and drop rate.',
    path: '/items'
  },
  '/locations': {
    title: `Locations — ${SITE_NAME}`,
    description:
      'Hunting grounds in Monster Hunter Portable 3rd derived from quest data: ' +
      'every location with its quests and target monsters.',
    path: '/locations'
  },
  '/about': {
    title: `About — ${SITE_NAME}`,
    description:
      'About this Monster Hunter Portable 3rd fan database: where the data comes from, ' +
      'who built it and how to get in touch.',
    path: '/about'
  },
  '/search': {
    title: `Search — ${SITE_NAME}`,
    description:
      'Search across every monster, quest and item in the Monster Hunter Portable 3rd ' +
      'database.',
    path: '/search'
  },
  // Ruta desconocida -> home, para que el fallback no deje metadatos vacíos.
  '*': {
    title: `${SITE_NAME} — Monster Hunter Portable 3rd: Monsters, Quests & Loot`,
    description:
      'Fan database for Monster Hunter Portable 3rd: 60 monsters with weaknesses, ' +
      'elements, drop rates and hunt tips, plus all 129 Village and Guild quests.',
    path: '/'
  }
}

function upsertMeta(selector, create, apply) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = create()
    if (el) document.head.appendChild(el)
  }
  if (el) apply(el)
}

/**
 * Escribe los metadatos de `meta` en el <head>. Idempotente: reutiliza las
 * etiquetas existentes en vez de acumular duplicados en cada navegación.
 */
export function applyPageMeta(meta) {
  if (!meta || typeof document === 'undefined') return

  document.title = meta.title

  const url = `${SITE_URL}${meta.path}`

  upsertMeta(
    'meta[name="description"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('name', 'description')
      return el
    },
    el => el.setAttribute('content', meta.description)
  )

  upsertMeta(
    'link[rel="canonical"]',
    () => {
      const el = document.createElement('link')
      el.setAttribute('rel', 'canonical')
      return el
    },
    el => el.setAttribute('href', url)
  )

  // Open Graph
  upsertMeta(
    'meta[property="og:title"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('property', 'og:title')
      return el
    },
    el => el.setAttribute('content', meta.title)
  )

  upsertMeta(
    'meta[property="og:description"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('property', 'og:description')
      return el
    },
    el => el.setAttribute('content', meta.description)
  )

  upsertMeta(
    'meta[property="og:url"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('property', 'og:url')
      return el
    },
    el => el.setAttribute('content', url)
  )

  upsertMeta(
    'meta[property="og:site_name"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('property', 'og:site_name')
      return el
    },
    el => el.setAttribute('content', SITE_NAME)
  )

  // Twitter
  upsertMeta(
    'meta[name="twitter:card"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('name', 'twitter:card')
      return el
    },
    el => el.setAttribute('content', 'summary_large_image')
  )

  upsertMeta(
    'meta[name="twitter:title"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('name', 'twitter:title')
      return el
    },
    el => el.setAttribute('content', meta.title)
  )

  upsertMeta(
    'meta[name="twitter:description"]',
    () => {
      const el = document.createElement('meta')
      el.setAttribute('name', 'twitter:description')
      return el
    },
    el => el.setAttribute('content', meta.description)
  )
}
