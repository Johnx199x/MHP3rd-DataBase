import test from 'node:test'
import assert from 'node:assert/strict'
import { searchDatabase } from '../src/utils/search.js'

const monsters = [
  { id: 'm1', name: 'Great Jaggi', slug: 'great-jaggi', type: 'Bird Wyvern', element: [] },
  { id: 'm2', name: 'Jaggi', slug: 'jaggi', type: 'Bird Wyvern', element: [] },
  { id: 'm3', name: 'Zinogre', slug: 'zinogre', type: 'Fanged Wyvern', element: ['Thunder'] }
]

const quests = [
  {
    id: 'q1',
    name: 'Hunt a Great Jaggi',
    slug: 'hunt-a-great-jaggi',
    questType: 'Village',
    difficulty: '1',
    map: 'Plains',
    description: 'Jaggi are everywhere',
    targets: ['Great_Jaggi']
  }
]

const items = [
  {
    name: 'Jaggi Scale',
    sources: [{ monsterName: 'Great Jaggi' }],
    maxRate: 40
  }
]

const index = { monsters, quests, items }

test('searchDatabase sin consulta devuelve todo vacío', () => {
  const results = searchDatabase('   ', index)
  assert.equal(results.total, 0)
  assert.deepEqual(results.monsters, [])
  assert.deepEqual(results.quests, [])
  assert.deepEqual(results.items, [])
})

test('searchDatabase cruza monstruos, misiones y materiales', () => {
  const results = searchDatabase('jaggi', index)
  assert.deepEqual(
    results.monsters.map((monster) => monster.name),
    ['Jaggi', 'Great Jaggi']
  )
  assert.equal(results.quests.length, 1)
  assert.equal(results.items.length, 1)
  assert.equal(results.total, 4)
})

test('searchDatabase exige que todos los términos coincidan (AND)', () => {
  const results = searchDatabase('great jaggi', index)
  assert.deepEqual(
    results.monsters.map((monster) => monster.name),
    ['Great Jaggi']
  )
  assert.equal(results.quests.length, 1)
})

test('searchDatabase busca por nombre traducido de mapa', () => {
  const results = searchDatabase('sandy plains', index)
  assert.deepEqual(
    results.quests.map((quest) => quest.name),
    ['Hunt a Great Jaggi']
  )
})

test('searchDatabase busca monstruos por elemento', () => {
  const results = searchDatabase('thunder', index)
  assert.deepEqual(
    results.monsters.map((monster) => monster.name),
    ['Zinogre']
  )
})

test('searchDatabase devuelve vacío si nada coincide', () => {
  const results = searchDatabase('nargacuga', index)
  assert.equal(results.total, 0)
})
