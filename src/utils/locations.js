import { formatMapName } from './quests.js'
import { normalizeMonsterName, toSlug } from './slug.js'

/**
 * Agrupa las misiones por mapa para `/locations`.
 *
 * No hay datos de áreas ni puntos de recolección: cada grupo se deriva de las
 * misiones (`quest.map`) y de sus monstruos objetivo (`quest.targets`). El mapa
 * vacío/desconocido va al final como "Unknown location".
 */
export function buildLocationGroups(quests = [], monsters = []) {
  const monstersByName = new Map(
    monsters.map((monster) => [
      normalizeMonsterName(monster.name).toLowerCase(),
      monster
    ])
  )
  const groups = new Map()

  quests.forEach((quest) => {
    const key = quest.map || 'unknown'
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        name: formatMapName(key),
        quests: [],
        monsters: new Map()
      })
    }

    const group = groups.get(key)
    group.quests.push(quest)

    ;(quest.targets || []).forEach((target) => {
      const normalized = normalizeMonsterName(target).toLowerCase()
      if (!normalized || group.monsters.has(normalized)) return
      const monster = monstersByName.get(normalized)
      group.monsters.set(normalized, {
        name: monster?.name || normalizeMonsterName(target),
        slug: monster?.slug || toSlug(target)
      })
    })
  })

  const groupsArray = [...groups.values()].map((group) => ({
    ...group,
    quests: [...group.quests].sort(
      (a, b) =>
        Number(a.difficulty) - Number(b.difficulty) ||
        a.questType.localeCompare(b.questType) ||
        a.name.localeCompare(b.name)
    ),
    monsters: [...group.monsters.values()].sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  }))

  const isUnknown = (group) => group.key === 'unknown'
  return groupsArray.sort((a, b) => {
    if (isUnknown(a) !== isUnknown(b)) return isUnknown(a) ? 1 : -1
    return a.name.localeCompare(b.name)
  })
}

/**
 * Filtra los grupos de `/locations` por texto (mapa, monstruo o misión).
 *
 * Varios términos separados por espacios deben coincidir todos (AND). Si el
 * texto coincide con el nombre del mapa, se conserva el grupo completo; si
 * no, se recortan las misiones y monstruos que coinciden.
 */
export function filterLocationGroups(groups = [], query = '') {
  const tokens = (query || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return groups

  const matchesAll = (text) => {
    const haystack = (text || '').toLowerCase()
    return tokens.every((token) => haystack.includes(token))
  }

  return groups
    .map((group) => {
      const groupMatches = matchesAll(`${group.name} ${group.key}`)
      if (groupMatches) return group

      const quests = group.quests.filter((quest) =>
        matchesAll(
          [
            quest.name,
            quest.client,
            quest.objective,
            quest.description,
            ...(quest.targets || [])
          ]
            .filter(Boolean)
            .join(' ')
        )
      )
      const monsters = group.monsters.filter((monster) =>
        matchesAll(monster.name)
      )

      if (quests.length === 0 && monsters.length === 0) return null
      return { ...group, quests, monsters }
    })
    .filter(Boolean)
}
