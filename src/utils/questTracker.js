/**
 * Persistencia del registro de misiones completadas.
 *
 * Los ids son los `_id.$oid` de `data.json` (cadenas numéricas). Se guardan en
 * localStorage; cualquier valor corrupto se trata como registro vacío.
 */
export const QUEST_TRACKER_STORAGE_KEY = 'mhp3rd:completed-quests'

const getStorage = (storage) =>
  storage ||
  (typeof localStorage !== 'undefined' ? localStorage : null)

export function loadCompletedQuestIds(storage) {
  const store = getStorage(storage)
  if (!store) return []
  try {
    const raw = store.getItem(QUEST_TRACKER_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

export function saveCompletedQuestIds(ids, storage) {
  const store = getStorage(storage)
  if (!store) return
  try {
    store.setItem(QUEST_TRACKER_STORAGE_KEY, JSON.stringify([...ids].map(String)))
  } catch {
    // localStorage lleno o bloqueado: el estado en memoria sigue funcionando.
  }
}
