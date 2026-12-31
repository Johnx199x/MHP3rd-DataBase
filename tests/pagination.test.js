import test from 'node:test'
import assert from 'node:assert/strict'
import { paginate } from '../src/utils/pagination.js'

const items = Array.from({ length: 10 }, (_, index) => index + 1)

test('paginate devuelve la página solicitada con índices', () => {
  const result = paginate(items, 2, 4)
  assert.deepEqual(result.items, [5, 6, 7, 8])
  assert.equal(result.page, 2)
  assert.equal(result.totalPages, 3)
  assert.equal(result.startIndex, 5)
  assert.equal(result.endIndex, 8)
  assert.equal(result.hasPrev, true)
  assert.equal(result.hasNext, true)
})

test('paginate clampa páginas fuera de rango y última página parcial', () => {
  assert.equal(paginate(items, 99, 4).page, 3)
  assert.deepEqual(paginate(items, 99, 4).items, [9, 10])
  assert.equal(paginate(items, 0, 4).page, 1)
  assert.equal(paginate(items, 1, 4).hasPrev, false)
  assert.equal(paginate(items, 3, 4).hasNext, false)
})

test('paginate tolera listas vacías', () => {
  const result = paginate([], 1, 24)
  assert.deepEqual(result.items, [])
  assert.equal(result.totalPages, 1)
  assert.equal(result.startIndex, 0)
  assert.equal(result.endIndex, 0)
  assert.equal(result.hasPrev, false)
  assert.equal(result.hasNext, false)
})
