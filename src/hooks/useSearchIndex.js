import { useMemo } from 'react'
import { useMonsterData } from './useMonsterData'
import { useQuestData } from './useQuestData'
import { useItemData } from './useItemData'
import { searchDatabase } from '../utils/search'

/**
 * Índice de búsqueda global (monstruos + misiones + materiales). Devuelve los
 * datos crudos para el buscador de la cabecera y la página `/search`.
 */
export function useSearchIndex(query) {
  const { allMonsters, loading: monstersLoading } = useMonsterData()
  const { quest, loading: questsLoading } = useQuestData()
  const [quests] = quest
  const { allItems } = useItemData()

  const results = useMemo(
    () => searchDatabase(query, { monsters: allMonsters, quests, items: allItems }),
    [query, allMonsters, quests, allItems]
  )

  return {
    results,
    loading: monstersLoading || questsLoading
  }
}
