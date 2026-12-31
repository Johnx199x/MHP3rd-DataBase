import test from 'node:test'
import assert from 'node:assert/strict'
import {
  QUEST_TRACKER_STORAGE_KEY,
  loadCompletedQuestIds,
  saveCompletedQuestIds
} from '../src/utils/questTracker.js'

function createStorage(initial = {}) {
  const store = new Map(Object.entries(initial))
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value))
  }
}

test('el registro vacío devuelve una lista vacía', () => {
  assert.deepEqual(loadCompletedQuestIds(createStorage()), [])
})

test('guarda y recupera los ids completados', () => {
  const storage = createStorage()
  saveCompletedQuestIds(new Set(['1', '2']), storage)
  assert.equal(storage.getItem(QUEST_TRACKER_STORAGE_KEY), '["1","2"]')
  assert.deepEqual(loadCompletedQuestIds(storage), ['1', '2'])
})

test('tolera JSON corrupto o con forma inesperada', () => {
  assert.deepEqual(
    loadCompletedQuestIds(createStorage({ [QUEST_TRACKER_STORAGE_KEY]: '{bad' })),
    []
  )
  assert.deepEqual(
    loadCompletedQuestIds(createStorage({ [QUEST_TRACKER_STORAGE_KEY]: '{"a":1}' })),
    []
  )
})

test('no falla si localStorage no está disponible', () => {
  assert.deepEqual(loadCompletedQuestIds(null), [])
  assert.doesNotThrow(() => saveCompletedQuestIds(['1'], null))
})
