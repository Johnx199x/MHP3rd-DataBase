import { useMemo } from 'react'
import data from '../Assets/data.json'
import { buildItemCatalog } from '../utils/items'

/** Índice de materiales derivado de las tablas de drops de `data.json`. */
export const useItemData = () => {
  const allItems = useMemo(() => buildItemCatalog(data.monsters), [])

  return { allItems, loading: false, error: null }
}
