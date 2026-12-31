import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeMonsterName,
  toSlug,
  toQuestSlug,
  slugToName,
  findMonsterByName,
  findMonsterBySlug
} from '../src/utils/slug.js'

test('normalizeMonsterName unifica guiones bajos y espacios', () => {
  assert.equal(normalizeMonsterName('Great_Jaggi'), 'Great Jaggi')
  assert.equal(normalizeMonsterName('  great   jaggi '), 'great jaggi')
  assert.equal(normalizeMonsterName('Jhen-Mohran'), 'Jhen Mohran')
  assert.equal(normalizeMonsterName(), '')
})

test('toSlug elimina acentos y signos', () => {
  assert.equal(toSlug('Jhen Mohran'), 'jhen-mohran')
  assert.equal(toSlug('Great_Jaggi'), 'great-jaggi')
  assert.equal(toSlug('Rathalos (Dreadking)'), 'rathalos-dreadking')
  assert.equal(toSlug('  '), '')
})

test('toQuestSlug incluye tipo y dificultad para desambiguar', () => {
  const a = toQuestSlug({ name: 'Heavy Metal', questType: 'Guild', difficulty: '3' })
  const b = toQuestSlug({ name: 'Heavy Metal', questType: 'Village', difficulty: '2' })
  assert.equal(a, 'heavy-metal-guild-3')
  assert.notEqual(a, b)
})

test('slugToName reconstruye un nombre legible', () => {
  assert.equal(slugToName('great-jaggi'), 'Great Jaggi')
  assert.equal(slugToName(''), '')
})

test('findMonsterByName acepta targets con guion bajo', () => {
  const monsters = [{ name: 'Great Jaggi' }, { name: 'Arzuros' }]
  assert.equal(findMonsterByName('Great_Jaggi', monsters)?.name, 'Great Jaggi')
  assert.equal(findMonsterByName('great jaggi', monsters)?.name, 'Great Jaggi')
  assert.equal(findMonsterByName('Tigrex', monsters), undefined)
})

test('findMonsterBySlug resuelve por slug o nombre', () => {
  const monsters = [{ name: 'Great Jaggi' }, { name: 'Arzuros' }]
  assert.equal(findMonsterBySlug('great-jaggi', monsters)?.name, 'Great Jaggi')
  assert.equal(findMonsterBySlug('Great_Jaggi', monsters)?.name, 'Great Jaggi')
  assert.equal(findMonsterBySlug('', monsters), undefined)
})
