import test from 'node:test'
import assert from 'node:assert/strict'
import { formatMapName } from '../src/utils/quests.js'

test('formatMapName traduce las abreviaturas de data.json', () => {
  assert.equal(formatMapName('Plains'), 'Sandy Plains')
  assert.equal(formatMapName('Forest'), 'Flooded Forest')
  assert.equal(formatMapName('Island'), 'Deserted Island')
  assert.equal(formatMapName('Desert'), 'Desert')
  assert.equal(formatMapName('Misty Peaks'), 'Misty Peaks')
})

test('formatMapName cubre mapas vacíos o desconocidos', () => {
  assert.equal(formatMapName(''), 'Unknown')
  assert.equal(formatMapName(undefined), 'Unknown')
  assert.equal(formatMapName('unknown'), 'Unknown')
})

test('formatMapName devuelve el valor original si no hay etiqueta', () => {
  assert.equal(formatMapName('New Area'), 'New Area')
})
