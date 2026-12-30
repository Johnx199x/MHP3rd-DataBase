import { useState, useEffect } from 'react'
import data from '../Assets/data.json'

export const useMonsterData = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [allMonsters, setAllMonsters] = useState([])

  useEffect(() => {
    const fetchMonsters = async () => {
      try {
        setLoading(true)
        setError(null)

        await new Promise(resolve => setTimeout(resolve, 100))

        const allMonster = []

        data.monsters.forEach((ele) => {
          const image = ele.games[0]?.image || 'MH3U-Question_Mark_Icon.png'

          let monster = {
            id: ele._id.$oid,
            name: ele.name,
            type: ele.type,
            image: image,
            info: ele.games[0].info,
            danger: ele.games[0].danger,
            ailments: ele.ailments,
            isLarge: ele.isLarge,
            element: ele.elements,
            weakness: ele.weakness,
            ...(ele.isLarge && {
              huntTips: [
                ele.huntTips.prepare,
                ele.huntTips.break,
                ele.huntTips.weaknessSign,
                ele.huntTips.image
              ]
            }),
            dropsLowRank: ele.drops.lowRank,
            dropsHighRank: ele.drops.highRank
          }
          allMonster.push(monster)
        })
        
        setAllMonsters(allMonster)
      } catch (error) {
        console.error('Error loading monsters:', error)
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }
    
    fetchMonsters()
  }, [])

  return {
    allMonsters,
    loading,
    error,
  }
}