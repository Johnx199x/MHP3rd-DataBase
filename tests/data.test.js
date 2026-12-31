import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { toSlug, toQuestSlug } from '../src/utils/slug.js'

const data = JSON.parse(
  readFileSync(new URL('../src/Assets/data.json', import.meta.url), 'utf8')
)

test('data.json tiene 60 monstruos y 129 misiones con ids únicos', () => {
  assert.equal(data.monsters.length, 60)
  assert.equal(data.quests.length, 129)
  assert.equal(new Set(data.monsters.map((monster) => monster.id)).size, 60)
  assert.equal(new Set(data.quests.map((quest) => quest.id)).size, 129)
})

test('cada monstruo trae su ficha de MHP3rd y un icono referenciado', () => {
  for (const monster of data.monsters) {
    assert.ok(monster.game?.image, `${monster.name} sin icono`)
    assert.ok(monster.game?.danger, `${monster.name} sin danger`)
    assert.ok(monster.game?.info, `${monster.name} sin info`)
    assert.ok(
      monster.drops?.lowRank === undefined || Array.isArray(monster.drops.lowRank),
      `${monster.name} lowRank inválido`
    )
    assert.ok(Array.isArray(monster.drops?.highRank), `${monster.name} sin highRank`)
  }
})

test('todos los slugs de monstruo y misión son únicos', () => {
  const monsterSlugs = data.monsters.map((monster) => toSlug(monster.name))
  assert.equal(new Set(monsterSlugs).size, monsterSlugs.length)

  const questSlugs = data.quests.map((quest) => toQuestSlug(quest))
  assert.equal(new Set(questSlugs).size, questSlugs.length)
})

test('los targets de misión apuntan a monstruos existentes', () => {
  const names = new Set(
    data.monsters.map((monster) =>
      monster.name.toLowerCase().replace(/[^a-z0-9]+/g, '')
    )
  )
  for (const quest of data.quests) {
    for (const target of quest.targets || []) {
      const key = target.toLowerCase().replace(/[^a-z0-9]+/g, '')
      assert.ok(names.has(key), `Target desconocido: ${target} (${quest.name})`)
    }
  }
})

test('los mapas usan solo claves normalizadas', () => {
  const allowed = new Set([
    '',
    'Plains',
    'Forest',
    'Island',
    'Tundra',
    'Volcano',
    'Desert',
    'Misty Peaks'
  ])
  for (const quest of data.quests) {
    const map = quest.map ?? ''
    assert.ok(allowed.has(map), `Mapa inesperado: ${map} (${quest.name})`)
  }
})
