/**
 * Catálogo de materiales a partir de las tablas de drops de los monstruos.
 *
 * Cada fila de `monster.drops.{lowRank,highRank}` es
 * `[item, ...valores]` y las columnas dependen del tipo de monstruo:
 *  - pequeño: `[item, Monster Reward]` o `[item, tasa, fuente]` (BodyCarves, Dead, ...)
 *  - Jhen Mohran: `[item, Body Carves (x8), Wound Reward, Inside Mouth Carves]`
 *  - grande: `[item, Body Carves, Capture Reward, Wound Rewards, Shiny Drops,
 *             Tail Carves?, Head Carves?]`
 *
 * Se agrupan por nombre de objeto para que `/items` muestre todas las fuentes
 * (monstruo + rango + probabilidad) de cada material.
 */

const LARGE_COLUMNS = [
  'Body Carves',
  'Capture Reward',
  'Wound Rewards',
  'Shiny Drops',
  'Tail Carves',
  'Head Carves'
]

const JHEN_COLUMNS = [
  'Body Carves (x8)',
  'Wound Reward',
  'Inside Mouth Carves'
]

const SMALL_COLUMNS = ['Monster Reward']

const RANK_LABELS = {
  lowRank: 'Low Rank',
  highRank: 'High Rank'
}

function columnsFor(monster, row) {
  if (!monster.isLarge) {
    // Los monstruos pequeños guardan la fuente en la tercera columna
    // (`[item, tasa, 'BodyCarves' | 'Dead' | ...]`).
    return [row[2] || SMALL_COLUMNS[0]]
  }
  if (monster.name === 'Jhen Mohran' || row.length === 4) return JHEN_COLUMNS
  return LARGE_COLUMNS
}

function formatRate(value) {
  if (value === null || value === undefined || value === '-' || value === 0 || value === '0') {
    return null
  }
  if (typeof value === 'number') return `${value}%`
  const text = String(value).trim()
  return text || null
}

/** Valor numérico aproximado para ordenar por "mejor probabilidad". */
function numericRate(value) {
  if (typeof value === 'number') return value
  const match = String(value).match(/\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : 0
}

export function buildItemCatalog(monsters = []) {
  const byName = new Map()

  monsters.forEach((monster) => {
    ;['lowRank', 'highRank'].forEach((rankKey) => {
      const rows = monster.drops?.[rankKey] || []
      rows.forEach((row) => {
        if (!Array.isArray(row)) return
        const name = row[0]
        if (!name || typeof name !== 'string') return

        const columns = columnsFor(monster, row)
        const rates = []
        let maxRate = 0

        columns.forEach((label, index) => {
          const raw = row[index + 1]
          const formatted = formatRate(raw)
          if (!formatted) return
          rates.push({ label, value: formatted })
          maxRate = Math.max(maxRate, numericRate(raw))
        })

        if (rates.length === 0) return

        if (!byName.has(name)) {
          byName.set(name, {
            name,
            sources: [],
            maxRate: 0
          })
        }

        const item = byName.get(name)
        item.sources.push({
          monsterName: monster.name,
          isLarge: monster.isLarge,
          rank: RANK_LABELS[rankKey],
          rates,
          maxRate
        })
        item.maxRate = Math.max(item.maxRate, maxRate)
      })
    })
  })

  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name))
}
