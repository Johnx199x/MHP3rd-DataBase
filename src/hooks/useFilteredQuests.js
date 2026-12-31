import { useMemo } from 'react'
import { useQuestData } from './useQuestData'
import { formatMapName } from '../utils/quests'
import { normalizeMonsterName } from '../utils/slug'

/**
 * Filtra y ordena las misiones por el texto del buscador y por los filtros
 * de la barra (ubicación, solo clave, orden).
 *
 * Antes `QuestCard` pintaba las 129 misiones **sin filtrar** cuando había
 * texto en el buscador (solo ocultaba la fila de estrellas): se buscaba y se
 * veía el listado completo. Aquí se aplica el mismo criterio que en la
 * búsqueda de monstruos —varios términos separados por espacios, todos deben
 * coincidir— sobre nombre, cliente, objetivo, descripción, mapa y monstruos
 * objetivo.
 */
export default function useFilteredQuests(searchValue, options = {}) {
  const {
    map = 'all',
    target = 'all',
    keyOnly = false,
    sort = 'default'
  } = options
  const { quest, loading, error } = useQuestData()
  const [quests] = quest

  const maps = useMemo(() => {
    const values = new Set(quests.map((item) => item.map || 'unknown'))
    return [...values].sort((a, b) => formatMapName(a).localeCompare(formatMapName(b)))
  }, [quests])

  // Monstruos objetivo disponibles, normalizados para que "Great_Jaggi" y
  // "Great Jaggi" sean la misma opción.
  const targets = useMemo(() => {
    const values = new Map()
    quests.forEach((item) => {
      ;(item.targets || []).forEach((target) => {
        const name = normalizeMonsterName(target)
        if (!name) return
        const key = name.toLowerCase()
        if (!values.has(key)) values.set(key, name)
      })
    })
    return [...values.values()].sort((a, b) => a.localeCompare(b))
  }, [quests])

  // Niveles de dificultad que existen de verdad en data.json para cada tipo
  // (Guild solo tiene 1★–3★; antes la UI ofrecía hasta 8★ vacías).
  const levelsByType = useMemo(() => {
    const byType = {}
    quests.forEach((item) => {
      if (!item.questType) return
      const difficulty = Number(item.difficulty)
      if (Number.isNaN(difficulty)) return
      if (!byType[item.questType]) byType[item.questType] = new Set()
      byType[item.questType].add(difficulty)
    })
    const result = {}
    Object.entries(byType).forEach(([type, values]) => {
      result[type] = [...values]
        .sort((a, b) => a - b)
        .map((value) => `${value}★`)
    })
    return result
  }, [quests])

  const filteredQuests = useMemo(() => {
    if (loading || error || !quests.length) return []

    const term = (searchValue || '').trim().toLowerCase()
    const tokens = term ? term.split(/\s+/) : []

    const filtered = quests.filter((item) => {
      if (map === 'unknown') {
        if (item.map) return false
      } else if (map !== 'all' && item.map !== map) {
        return false
      }

      if (keyOnly && !item.isKey) return false

      if (target !== 'all') {
        const matchesTarget = (item.targets || []).some(
          (value) => normalizeMonsterName(value).toLowerCase() === target.toLowerCase()
        )
        if (!matchesTarget) return false
      }

      if (tokens.length === 0) return true

      const haystack = [
        item.name,
        item.client,
        item.objective,
        item.description,
        item.map,
        formatMapName(item.map),
        ...(item.targets || [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return tokens.every((token) => haystack.includes(token))
    })

    if (sort === 'reward') {
      return [...filtered].sort(
        (a, b) => (Number(b.reward) || 0) - (Number(a.reward) || 0) || a.name.localeCompare(b.name)
      )
    }
    if (sort === 'name') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    }
    return filtered
  }, [quests, searchValue, map, target, keyOnly, sort, loading, error])

  return {
    filteredQuests,
    maps,
    targets,
    levelsByType,
    totalQuests: quests.length,
    loading,
    error
  }
}
