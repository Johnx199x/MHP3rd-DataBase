/**
 * Favoritos del jugador (monstruos y misiones) en localStorage.
 *
 * Se guardan slugs de monstruo e ids de misión como cadenas, sin duplicados.
 */
export const FAVORITES_STORAGE_KEY = 'mhp3rd:favorites'

const EMPTY = { monsters: [], quests: [] }

const getStorage = (storage) =>
  storage ||
  (typeof localStorage !== 'undefined' ? localStorage : null)

const toStringList = (value) => {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const result = []
  value.forEach((entry) => {
    const text = String(entry)
    if (!text || seen.has(text)) return
    seen.add(text)
    result.push(text)
  })
  return result
}

export function loadFavorites(storage) {
  const store = getStorage(storage)
  if (!store) return { ...EMPTY }
  try {
    const raw = store.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return { ...EMPTY }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY }
    return {
      monsters: toStringList(parsed.monsters),
      quests: toStringList(parsed.quests)
    }
  } catch {
    return { ...EMPTY }
  }
}

export function saveFavorites(favorites, storage) {
  const store = getStorage(storage)
  if (!store) return
  try {
    store.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify({
        monsters: toStringList(favorites?.monsters),
        quests: toStringList(favorites?.quests)
      })
    )
  } catch {
    // localStorage lleno o bloqueado.
  }
}

export function toggleFavorite(kind, id, storage) {
  const validKind = kind === 'monsters' ? 'monsters' : 'quests'
  const value = String(id)
  const current = loadFavorites(storage)
  const list = current[validKind]
  const nextList = list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value]
  const next = { ...current, [validKind]: nextList }
  saveFavorites(next, storage)
  return next
}
