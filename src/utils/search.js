import { formatMapName } from './quests.js'

/**
 * Búsqueda global sobre monstruos, misiones y materiales.
 *
 * Varios términos separados por espacios deben coincidir todos (AND). El
 * resultado se ordena por relevancia: coincidencia exacta, prefijo, subcadena
 * y resto, y después alfabéticamente.
 */
export function searchDatabase(query, { monsters = [], quests = [], items = [] } = {}) {
  const term = (query || '').trim().toLowerCase()
  if (!term) {
    return { monsters: [], quests: [], items: [], total: 0 }
  }

  const tokens = term.split(/\s+/)

  const matches = (fields) => {
    const haystack = fields.filter(Boolean).join(' ').toLowerCase()
    return tokens.every((token) => haystack.includes(token))
  }

  const score = (name) => {
    const text = (name || '').toLowerCase()
    if (text === term) return 0
    if (text.startsWith(term)) return 1
    if (text.includes(term)) return 2
    return 3
  }

  const byRelevance = (a, b) =>
    score(a.name) - score(b.name) || a.name.localeCompare(b.name)

  const monsterResults = monsters
    .filter((monster) =>
      matches([
        monster.name,
        monster.type,
        monster.danger,
        ...(monster.element || []),
        ...(monster.weakness || []),
        ...(monster.ailments || [])
      ])
    )
    .sort(byRelevance)

  const questResults = quests
    .filter((quest) =>
      matches([
        quest.name,
        quest.client,
        quest.objective,
        quest.description,
        quest.map,
        formatMapName(quest.map),
        ...(quest.targets || [])
      ])
    )
    .sort(byRelevance)

  const itemResults = items
    .filter((item) =>
      matches([item.name, ...item.sources.map((source) => source.monsterName)])
    )
    .sort(byRelevance)

  return {
    monsters: monsterResults,
    quests: questResults,
    items: itemResults,
    total: monsterResults.length + questResults.length + itemResults.length
  }
}
