/**
 * Utilidades para nombres de monstruos: rutas (`/monsters/agnaktor`) y
 * coincidencia de objetivos de misión.
 *
 * Los `targets` de las misiones mezclan guiones bajos (`Great_Jaggi`) con
 * espacios (`Great Jaggi`), así que hace falta normalizar antes de buscar el
 * monstruo en la base de datos.
 */

/** `Great_Jaggi` / `great jaggi` -> `Great Jaggi` */
export const normalizeMonsterName = (name = '') =>
  String(name)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** `Jhen Mohran` -> `jhen-mohran` */
export const toSlug = (name = '') =>
  normalizeMonsterName(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita tildes
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** `Great_Jaggi` -> `great-jaggi` */
export const nameToSlug = (name = '') => toSlug(name)

/**
 * `Heavy Metal` (Guild, 3★) -> `heavy-metal-guild-3`
 *
 * Los nombres de misión se repiten entre aldea y gremio (y entre estrellas),
 * así que el tipo y la dificultad forman parte del slug para que sea único.
 */
export const toQuestSlug = (quest = {}) =>
  [
    toSlug(quest.name),
    toSlug(quest.questType || 'quest'),
    toSlug(String(quest.difficulty ?? ''))
  ]
    .filter(Boolean)
    .join('-')

/** `great-jaggi` -> `Great Jaggi` (sin base de datos) */
export const slugToName = (slug = '') =>
  slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

/**
 * Busca un monstruo por slug, nombre con guiones bajos o nombre normalizado.
 * `monsters` es la lista ya hidratada (con `name`).
 */
export const findMonsterBySlug = (slug, monsters = []) => {
  const key = toSlug(slug)
  if (!key) return undefined
  return monsters.find((monster) => toSlug(monster.name) === key)
}

/** Igual que `findMonsterBySlug`, pero acepta el `target` tal cual (`Great_Jaggi`). */
export const findMonsterByName = (name, monsters = []) => {
  if (!name) return undefined
  const normalized = normalizeMonsterName(name).toLowerCase()
  return monsters.find(
    (monster) => normalizeMonsterName(monster.name).toLowerCase() === normalized
  )
}
