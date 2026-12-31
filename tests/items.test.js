import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildItemCatalog } from '../src/utils/items.js'

const data = JSON.parse(
  readFileSync(new URL('../src/Assets/data.json', import.meta.url), 'utf8')
)

test('buildItemCatalog agrupa fuentes por material y rango', () => {
  const monsters = [
    {
      id: 'm1',
      name: 'Test Wyvern',
      slug: 'test-wyvern',
      isLarge: true,
      drops: {
        lowRank: [['Test Scale', 40, 20, 0, 0, 0]],
        highRank: [['Test Scale', 25, 0, 'Head-50', 0, 0]]
      }
    },
    {
      id: 'm2',
      name: 'Test Small',
      slug: 'test-small',
      isLarge: false,
      drops: {
        lowRank: [['Test Scale', 30, 'BodyCarves']],
        highRank: []
      }
    }
  ]

  const catalog = buildItemCatalog(monsters)
  assert.equal(catalog.length, 1)

  const [item] = catalog
  assert.equal(item.name, 'Test Scale')
  assert.equal(item.sources.length, 3)
  assert.deepEqual(
    item.sources.map((source) => [source.monsterName, source.rank, source.maxRate]),
    [
      ['Test Wyvern', 'Low Rank', 40],
      ['Test Wyvern', 'High Rank', 50],
      ['Test Small', 'Low Rank', 30]
    ]
  )
  assert.equal(item.maxRate, 50)
  assert.equal(item.sources[2].rates[0].label, 'BodyCarves')
})

test('buildItemCatalog ignora tasas vacías y filas inválidas', () => {
  const catalog = buildItemCatalog([
    {
      name: 'Edge',
      slug: 'edge',
      isLarge: true,
      drops: {
        lowRank: [['Edge Fang', 0, '-', '', null, null], 'not-a-row', [null]],
        highRank: undefined
      }
    }
  ])
  assert.equal(catalog.length, 0)
})

test('el catálogo real de data.json tiene materiales únicos y con fuentes', () => {
  const monsters = data.monsters.map((monster) => ({
    id: monster.id,
    name: monster.name,
    slug: monster.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    isLarge: monster.isLarge,
    drops: monster.drops
  }))
  const catalog = buildItemCatalog(monsters)
  assert.equal(catalog.length, 378)
  assert.ok(catalog.every((item) => item.sources.length > 0))
  assert.equal(new Set(catalog.map((item) => item.name)).size, catalog.length)
  assert.ok(catalog.some((item) => item.name === 'Rathalos Scale'))
  assert.ok(catalog.some((item) => item.name === 'Monster Fluid'))
  assert.ok(!catalog.some((item) => /^(BodyCarves|BlueSac|Island&forest)-/.test(item.name)))
})
