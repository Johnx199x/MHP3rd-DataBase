import { useState, useEffect } from 'react'
import data from '../Assets/data.json'
import { toSlug } from '../utils/slug'

const MHP3RD = 'Monster Hunter Portable 3rd'
const FALLBACK_ICON = 'MH3U-Question_Mark_Icon.png'

/**
 * Prefiere la entrada de MHP3rd dentro de `games` (es la base de datos de la
 * que habla la app). Antes se leía `games[0]` a ciegas, así que Akantor,
 * Amatsu, Bulldrome, Brute Tigrex, Tigrex y Ukanlos —que solo traen datos de
 * otros juegos— mostraban la ficha equivocada.
 */
const pickGame = (games = []) =>
  games.find((g) => g.game === MHP3RD) || games[0] || {}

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
          const game = pickGame(ele.games)

          return {
            id: ele._id.$oid,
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
