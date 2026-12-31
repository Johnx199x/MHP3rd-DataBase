import { createContext, useContext, useEffect, useState } from 'react'
import { loadFavorites, saveFavorites } from '../utils/favorites'

const FavoritesContext = createContext(null)

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => loadFavorites())

  useEffect(() => {
    saveFavorites(favorites)
  }, [favorites])

  const toggleMonster = (slug) => {
    setFavorites((prev) => {
      const has = prev.monsters.includes(slug)
      return {
        ...prev,
        monsters: has
          ? prev.monsters.filter((entry) => entry !== slug)
          : [...prev.monsters, slug]
      }
    })
  }

  const toggleQuest = (id) => {
    setFavorites((prev) => {
      const key = String(id)
      const has = prev.quests.includes(key)
      return {
        ...prev,
        quests: has
          ? prev.quests.filter((entry) => entry !== key)
          : [...prev.quests, key]
      }
    })
  }

  const isMonsterFavorite = (slug) => favorites.monsters.includes(slug)
  const isQuestFavorite = (id) => favorites.quests.includes(String(id))

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleMonster,
        toggleQuest,
        isMonsterFavorite,
        isQuestFavorite
      }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useFavorites = () => useContext(FavoritesContext)
