import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_RECENT_SEARCHES,
  RECENT_SEARCHES_STORAGE_KEY,
  clearRecentSearches,
  loadRecentSearches,
  saveRecentSearch
} from '../src/utils/searchHistory.js'

function createStorage(initial = {}) {
  const store = new Map(Object.entries(initial))
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key)
  }
}

test('el historial vacío devuelve una lista vacía', () => {
  assert.deepEqual(loadRecentSearches(createStorage()), [])
})

test('guarda búsquedas y elimina duplicados sin mayúsculas', () => {
  const storage = createStorage()
  saveRecentSearch('  Tigrex ', storage)
  saveRecentSearch('Arzuros', storage)
  saveRecentSearch('tigrex', storage)
  assert.deepEqual(loadRecentSearches(storage), ['tigrex', 'Arzuros'])
})

test('limita el historial a MAX_RECENT_SEARCHES', () => {
  const storage = createStorage()
  for (let index = 0; index < MAX_RECENT_SEARCHES + 3; index += 1) {
    saveRecentSearch(`query-${index}`, storage)
  }
  const recent = loadRecentSearches(storage)
  assert.equal(recent.length, MAX_RECENT_SEARCHES)
  assert.equal(recent[0], `query-${MAX_RECENT_SEARCHES + 2}`)
})

test('ignora valores vacíos y JSON corrupto', () => {
  const storage = createStorage()
  saveRecentSearch('   ', storage)
  assert.deepEqual(loadRecentSearches(storage), [])
  assert.deepEqual(
    loadRecentSearches(createStorage({ [RECENT_SEARCHES_STORAGE_KEY]: '{bad' })),
    []
  )
  assert.deepEqual(
    loadRecentSearches(createStorage({ [RECENT_SEARCHES_STORAGE_KEY]: '{"a":1}' })),
    []
  )
})

test('clear limpia el historial y tolera storage ausente', () => {
  const storage = createStorage()
  saveRecentSearch('Zinogre', storage)
  clearRecentSearches(storage)
  assert.deepEqual(loadRecentSearches(storage), [])
  assert.deepEqual(loadRecentSearches(null), [])
  assert.doesNotThrow(() => clearRecentSearches(null))
  assert.doesNotThrow(() => saveRecentSearch('Zinogre', null))
})
