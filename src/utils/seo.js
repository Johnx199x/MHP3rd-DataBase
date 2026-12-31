/**
 * Metadatos por ruta (title / description / canonical).
 *
 * Al ser una SPA, index.html se sirve igual para todas las rutas, así que los
 * metadatos hay que actualizarlos en cliente. `applyPageMeta` muta el <head>
 * en cada cambio de ruta para que title, description y canonical coincidan
 * con lo que el buscador está viendo.
 */

import { formatMapName } from './quests.js'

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
  '/compare': {
    title: `Compare monsters — ${SITE_NAME}`,
    description:
      'Compare two monsters from Monster Hunter Portable 3rd side by side: ' +
      'weaknesses, elements, ailments, danger and drop rates.',
    path: '/compare'
  },
  '/favorites': {
    title: `Favorites — ${SITE_NAME}`,
    description:
      'Your saved monsters and quests from Monster Hunter Portable 3rd, ' +
      'stored locally in this browser.',
    path: '/favorites'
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

/**
 * Construye un `BreadcrumbList` de schema.org para las migas de una ficha.
 * `trail` es una lista de `{ name, path }` desde la raíz hasta la entidad.
 */
export function buildBreadcrumbJsonLd(trail, siteUrl = SITE_URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`
    }))
  }
}

function buildEntityMeta({
  title,
  description,
  path,
  breadcrumb,
  entity,
  siteUrl
}) {
  const url = `${siteUrl}${path}`
  return {
    title,
    description,
    path,
    jsonLd: [
      buildBreadcrumbJsonLd(
        [
          breadcrumb,
          { name: entity.name, path }
        ],
        siteUrl
      ),
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${siteUrl}/`
        },
        mainEntity: {
          '@type': 'Thing',
          name: entity.name,
          description: entity.description
        }
      }
    ]
  }
}

/** Metadatos + datos estructurados de la ficha de un monstruo. */
export function buildMonsterMeta(monster, siteUrl = SITE_URL) {
  const elementText = monster.element?.length
    ? monster.element.join(', ').toLowerCase()
    : 'no element'
  const description =
    `${monster.name} (${monster.type}) in Monster Hunter Portable 3rd: ` +
    `danger rating, ${elementText}, weaknesses, ailments, breakable parts, ` +
    `drop rates and hunt tips.`
  return buildEntityMeta({
    title: `${monster.name} — ${SITE_NAME}`,
    description,
    path: `/monsters/${monster.slug}`,
    breadcrumb: { name: 'Monsters', path: '/monsters' },
    entity: {
      name: monster.name,
      description: monster.info || description
    },
    siteUrl
  })
}

/** Metadatos + datos estructurados de la ficha de una misión. */
export function buildQuestMeta(quest, siteUrl = SITE_URL) {
  const rewardText = quest.reward
    ? `${quest.reward.toLocaleString()}z`
    : 'No reward'
  const description =
    `${quest.name}: ${quest.questType} ${quest.difficulty}★ quest in Monster ` +
    `Hunter Portable 3rd. Objective: ${quest.objective}. ` +
    `Client: ${quest.client}. Reward: ${rewardText}. ` +
    `Location: ${formatMapName(quest.map)}.`
  return buildEntityMeta({
    title: `${quest.name} (${quest.questType} ${quest.difficulty}★) — ${SITE_NAME}`,
    description,
    path: `/quests/${quest.slug}`,
    breadcrumb: { name: 'Quests', path: '/quests' },
    entity: {
      name: quest.name,
      description: quest.objective || description
    },
    siteUrl
  })
}

function applyJsonLd(list) {
  document.head
    .querySelectorAll('script[data-route-jsonld]')
    .forEach((el) => el.remove())
  if (!Array.isArray(list) || list.length === 0) return
  list.forEach((data) => {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-route-jsonld', '')
    script.textContent = JSON.stringify(data)
    document.head.appendChild(script)
  })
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

  applyJsonLd(meta.jsonLd)
}
