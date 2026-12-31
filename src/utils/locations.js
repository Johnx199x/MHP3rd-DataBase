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
