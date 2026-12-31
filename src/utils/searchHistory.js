/**
 * Historial de búsquedas recientes del buscador global.
 *
 * Se guarda en localStorage como lista de cadenas, sin duplicados (comparación
 * sin distinguir mayúsculas) y limitado a las últimas `MAX_RECENT_SEARCHES`.
 */
export const RECENT_SEARCHES_STORAGE_KEY = 'mhp3rd:recent-searches'
export const MAX_RECENT_SEARCHES = 6

const getStorage = (storage) =>
  storage ||
  (typeof localStorage !== 'undefined' ? localStorage : null)

const normalize = (value) => (typeof value === 'string' ? value.trim() : '')

export function loadRecentSearches(storage) {
  const store = getStorage(storage)
  if (!store) return []
  try {
    const raw = store.getItem(RECENT_SEARCHES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const seen = new Set()
    const result = []
    parsed.forEach((entry) => {
      const value = normalize(entry)
      if (!value) return
      const key = value.toLowerCase()
      if (seen.has(key)) return
      seen.add(key)
      result.push(value)
    })
    return result.slice(0, MAX_RECENT_SEARCHES)
  } catch {
    return []
  }
}

export function saveRecentSearch(query, storage) {
  const value = normalize(query)
  const current = loadRecentSearches(storage)
  if (!value) return current
  const next = [
    value,
    ...current.filter((entry) => entry.toLowerCase() !== value.toLowerCase())
  ].slice(0, MAX_RECENT_SEARCHES)

  const store = getStorage(storage)
  if (store) {
    try {
      store.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // localStorage lleno o bloqueado: la lista en memoria sigue funcionando.
    }
  }
  return next
}

export function clearRecentSearches(storage) {
  const store = getStorage(storage)
  if (!store) return
  try {
    if (typeof store.removeItem === 'function') {
      store.removeItem(RECENT_SEARCHES_STORAGE_KEY)
    } else {
      store.setItem(RECENT_SEARCHES_STORAGE_KEY, '[]')
    }
  } catch {
    // Sin persistencia no hay nada más que limpiar.
  }
}
