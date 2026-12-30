import { useEffect, useState } from 'react'
import { getMonsterImage } from '../utils/imageHelper'

/**
 * Resuelve las URLs de los iconos de los monstruos objetivo de una misión.
 * Compartido por la fila de misión y su ficha individual para no duplicar la
 * carga de imágenes.
 */
export default function useTargetImages(targets) {
  const [images, setImages] = useState([])

  useEffect(() => {
    if (!targets || targets.length === 0) return

    let cancelled = false

    const loadImages = async () => {
      try {
        const urls = await Promise.all(
          targets.map((monster) => getMonsterImage(`MH3U-${monster}_Icon.png`))
        )
        if (!cancelled) setImages(urls)
      } catch (error) {
        console.error('Error loading images:', error)
      }
    }

    loadImages()

    return () => {
      cancelled = true
    }
  }, [targets])

  return images
}
