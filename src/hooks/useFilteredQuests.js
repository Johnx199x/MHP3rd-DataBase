import { useMemo } from 'react'
import { useQuestData } from './useQuestData'
import { formatMapName } from '../utils/quests'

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
    keyOnly = false,
    sort = 'default'
  } = options
  const { quest, loading, error } = useQuestData()
  const [quests] = quest

  const maps = useMemo(() => {
    const values = new Set(quests.map((item) => item.map || 'unknown'))
    return [...values].sort((a, b) => formatMapName(a).localeCompare(formatMapName(b)))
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
  }, [quests, searchValue, map, keyOnly, sort, loading, error])

  return { filteredQuests, maps, totalQuests: quests.length, loading, error }
}
