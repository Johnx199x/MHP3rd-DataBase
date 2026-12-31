import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildBreadcrumbJsonLd,
  buildMonsterMeta,
  buildQuestMeta
} from '../src/utils/seo.js'

const monster = {
  name: 'Great Jaggi',
  slug: 'great-jaggi',
  type: 'Bird Wyvern',
  element: ['Fire'],
  info: 'A pack leader.'
}

const quest = {
  name: 'Hunt a Great Jaggi',
  slug: 'hunt-a-great-jaggi',
  questType: 'Village',
  difficulty: '2',
  map: 'Plains',
  objective: 'Hunt a Great Jaggi',
  client: 'Village Chief',
  reward: 1500
}

test('buildBreadcrumbJsonLd numera las migas y resuelve URLs', () => {
  const data = buildBreadcrumbJsonLd(
    [
      { name: 'Monsters', path: '/monsters' },
      { name: 'Great Jaggi', path: '/monsters/great-jaggi' }
    ],
    'https://example.test'
  )
  assert.equal(data['@type'], 'BreadcrumbList')
  assert.deepEqual(data.itemListElement, [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Monsters',
      item: 'https://example.test/monsters'
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Great Jaggi',
      item: 'https://example.test/monsters/great-jaggi'
    }
  ])
})

test('buildMonsterMeta genera metadatos y JSON-LD de la ficha', () => {
  const meta = buildMonsterMeta(monster, 'https://example.test')
  assert.equal(meta.title, 'Great Jaggi — MHP3rd Database')
  assert.equal(meta.path, '/monsters/great-jaggi')
  assert.match(meta.description, /Bird Wyvern/)
  assert.match(meta.description, /fire/)
  assert.equal(meta.jsonLd.length, 2)
  assert.equal(meta.jsonLd[0]['@type'], 'BreadcrumbList')
  assert.equal(meta.jsonLd[0].itemListElement[0].item, 'https://example.test/monsters')
  assert.equal(meta.jsonLd[1]['@type'], 'WebPage')
  assert.equal(meta.jsonLd[1].url, 'https://example.test/monsters/great-jaggi')
  assert.equal(meta.jsonLd[1].mainEntity.name, 'Great Jaggi')
})

test('buildQuestMeta incluye mapa, recompensa y JSON-LD', () => {
  const meta = buildQuestMeta(quest, 'https://example.test')
  assert.equal(meta.title, 'Hunt a Great Jaggi (Village 2★) — MHP3rd Database')
  assert.equal(meta.path, '/quests/hunt-a-great-jaggi')
  assert.match(meta.description, /Sandy Plains/)
  assert.match(meta.description, /1,?500z/)
  assert.equal(meta.jsonLd[0].itemListElement[0].item, 'https://example.test/quests')
  assert.equal(meta.jsonLd[1].url, 'https://example.test/quests/hunt-a-great-jaggi')
})
