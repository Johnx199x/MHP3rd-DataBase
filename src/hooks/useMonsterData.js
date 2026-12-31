import { useState, useEffect } from 'react'
import data from '../Assets/data.json'
import { toSlug } from '../utils/slug'

const FALLBACK_ICON = 'MH3U-Question_Mark_Icon.png'

/**
 * `data.json` guarda solo la entrada de MHP3rd por monstruo en `game`
 * (image, info, danger). El campo se normaliza en el hook para no exponer la
 * estructura cruda del JSON a los componentes.
 */
const pickGame = (game = {}) => game || {}

export const useMonsterData = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [allMonsters, setAllMonsters] = useState([])

  useEffect(() => {
    const fetchMonsters = () => {
      try {
        setLoading(true)
        setError(null)

        const allMonster = data.monsters.map((ele) => {
          const game = pickGame(ele.game)

          return {
            id: ele.id,
            name: ele.name,
            slug: toSlug(ele.name),
            type: ele.type,
            image: game.image || FALLBACK_ICON,
            info: game.info,
            danger: game.danger,
            ailments: ele.ailments,
            isLarge: ele.isLarge,
            element: ele.elements,
            weakness: ele.weakness,
            ...(ele.isLarge && ele.huntTips && {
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
