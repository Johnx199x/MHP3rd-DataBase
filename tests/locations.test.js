import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildLocationGroups,
  filterLocationGroups
} from '../src/utils/locations.js'

const monsters = [
  { name: 'Great Jaggi', slug: 'great-jaggi' },
  { name: 'Arzuros', slug: 'arzuros' }
]

const quests = [
  {
    id: 'q1',
    name: 'Hunt a Great Jaggi',
    slug: 'hunt-great-jaggi',
    questType: 'Village',
    difficulty: '2',
    map: 'Plains',
    isKey: true,
    targets: ['Great_Jaggi']
  },
  {
    id: 'q2',
    name: 'Arzuros Rush',
    slug: 'arzuros-rush',
    questType: 'Guild',
    difficulty: '1',
    map: 'Plains',
    targets: ['Arzuros', 'Great Jaggi']
  },
  {
    id: 'q3',
    name: 'No Map Quest',
    slug: 'no-map-quest',
    questType: 'Village',
    difficulty: '1',
    map: '',
    targets: []
  }
]

test('buildLocationGroups agrupa misiones y monstruos por mapa', () => {
  const groups = buildLocationGroups(quests, monsters)
  assert.deepEqual(
    groups.map((group) => group.key),
    ['Plains', 'unknown']
  )

  const plains = groups[0]
  assert.equal(plains.name, 'Sandy Plains')
  assert.deepEqual(
    plains.quests.map((quest) => quest.slug),
    ['arzuros-rush', 'hunt-great-jaggi']
  )
  assert.deepEqual(
    plains.monsters.map((monster) => monster.slug),
    ['arzuros', 'great-jaggi']
  )
})

test('buildLocationGroups deja el mapa desconocido al final', () => {
  const groups = buildLocationGroups(quests, monsters)
  const unknown = groups[groups.length - 1]
  assert.equal(unknown.key, 'unknown')
  assert.equal(unknown.name, 'Unknown')
  assert.equal(unknown.quests.length, 1)
  assert.deepEqual(unknown.monsters, [])
})

test('buildLocationGroups tolera listas vacías', () => {
  assert.deepEqual(buildLocationGroups(), [])
  assert.deepEqual(buildLocationGroups([], monsters), [])
})

test('filterLocationGroups filtra por mapa, monstruo y misión', () => {
  const groups = buildLocationGroups(quests, monsters)

  assert.deepEqual(
    filterLocationGroups(groups, 'sandy').map((group) => group.key),
    ['Plains']
  )

  const byMonster = filterLocationGroups(groups, 'arzuros')
  assert.equal(byMonster.length, 1)
  assert.deepEqual(
    byMonster[0].monsters.map((monster) => monster.slug),
    ['arzuros']
  )
  assert.deepEqual(
    byMonster[0].quests.map((quest) => quest.slug),
    ['arzuros-rush']
  )

  assert.deepEqual(filterLocationGroups(groups, 'nargacuga'), [])
  assert.equal(filterLocationGroups(groups, '   '), groups)
})
