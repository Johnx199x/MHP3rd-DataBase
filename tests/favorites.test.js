import test from 'node:test'
import assert from 'node:assert/strict'
import {
  FAVORITES_STORAGE_KEY,
  loadFavorites,
  saveFavorites,
  toggleFavorite
} from '../src/utils/favorites.js'

function createStorage(initial = {}) {
  const store = new Map(Object.entries(initial))
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value))
  }
}

test('sin datos devuelve favoritos vacíos', () => {
  assert.deepEqual(loadFavorites(createStorage()), { monsters: [], quests: [] })
  assert.deepEqual(loadFavorites(null), { monsters: [], quests: [] })
})

test('toggleFavorite alterna monstruos y misiones sin duplicados', () => {
  const storage = createStorage()
  toggleFavorite('monsters', 'tigrex', storage)
  toggleFavorite('quests', 'q1', storage)
  toggleFavorite('monsters', 'tigrex', storage)
  assert.deepEqual(loadFavorites(storage), {
    monsters: [],
    quests: ['q1']
  })
  toggleFavorite('quests', 'q1', storage)
  assert.deepEqual(loadFavorites(storage), { monsters: [], quests: [] })
})

test('guarda y recupera listas deduplicadas', () => {
  const storage = createStorage()
  saveFavorites({ monsters: ['a', 'a', 'b'], quests: ['1'] }, storage)
  assert.deepEqual(loadFavorites(storage), {
    monsters: ['a', 'b'],
    quests: ['1']
  })
})

test('tolera JSON corrupto o forma inesperada', () => {
  assert.deepEqual(
    loadFavorites(createStorage({ [FAVORITES_STORAGE_KEY]: '{bad' })),
    { monsters: [], quests: [] }
  )
  assert.deepEqual(
    loadFavorites(createStorage({ [FAVORITES_STORAGE_KEY]: '[]' })),
    { monsters: [], quests: [] }
  )
})
