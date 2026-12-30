import { useState, useEffect } from 'react'
import data from '../Assets/data.json'

export const useQuestData = () => {
  const [questState, setQuestState] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchQuests = () => {
      try {
        setLoading(true)
        setError(null)

        const questArr = []

        data.quests.forEach((ele) => {
          let quest = {
            id: ele._id.$oid,
            client: ele.client,
            name: ele.name,
            description: ele.description,
            reward: ele.reward,
            map: ele.map,
            isKey: ele.isKey,
            questType: ele.questType,
            game: ele.game,
            difficulty: ele.difficulty,
            objetive: ele.objective,
            targets: ele.targets || undefined
          }
          questArr.push(quest)
        })

        setQuestState(questArr)
      } catch (error) {
        console.error('Error loading quests:', error)
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchQuests()
  }, [])

  return {
    quest: [questState, setQuestState],
    loading,
    error
  }
}