import { createContext, useContext, useEffect, useState } from 'react'
import {
  loadCompletedQuestIds,
  saveCompletedQuestIds
} from '../utils/questTracker'

const QuestTrackerContext = createContext(null)

/**
 * Registro de misiones completadas, compartido por la lista, la ficha y el
 * resumen de progreso. Persiste en localStorage.
 */
export const QuestTrackerProvider = ({ children }) => {
  const [completedIds, setCompletedIds] = useState(
    () => new Set(loadCompletedQuestIds())
  )

  useEffect(() => {
    saveCompletedQuestIds(completedIds)
  }, [completedIds])

  const toggleQuest = (id) => {
    setCompletedIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const clearCompleted = () => setCompletedIds(new Set())

  const value = {
    completedIds,
    completedCount: completedIds.size,
    isCompleted: (id) => completedIds.has(id),
    toggleQuest,
    clearCompleted
  }

  return (
    <QuestTrackerContext.Provider value={value}>
      {children}
    </QuestTrackerContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useQuestTracker = () => useContext(QuestTrackerContext)
