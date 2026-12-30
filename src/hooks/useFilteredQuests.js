import { useMemo } from 'react'
import { useQuestData } from './useQuestData'

/**
 * Filtra las misiones por el texto del buscador.
 *
 * Antes `QuestCard` pintaba las 129 misiones **sin filtrar** cuando había
 * texto en el buscador (solo ocultaba la fila de estrellas): se buscaba y se
 * veía el listado completo. Aquí se aplica el mismo criterio que en la
 * búsqueda de monstruos —varios términos separados por espacios, todos deben
 * coincidir— sobre nombre, cliente, objetivo, descripción, mapa y monstruos
 * objetivo.
 */
export default function useFilteredQuests(searchValue) {
  const { quest, loading, error } = useQuestData()
  const [quests] = quest

  const filteredQuests = useMemo(() => {
    if (loading || error || !quests.length) return []

    const term = (searchValue || '').trim().toLowerCase()
    if (!term) return quests

    const tokens = term.split(/\s+/)

    return quests.filter((item) => {
      const haystack = [
        item.name,
        item.client,
        item.objective,
        item.description,
        item.map,
        ...(item.targets || [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return tokens.every((token) => haystack.includes(token))
    })
  }, [quests, searchValue, loading, error])

  return { filteredQuests, loading, error }
}
