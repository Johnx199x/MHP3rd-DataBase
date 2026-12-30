import { useEffect } from 'react'
import { applyPageMeta } from '../../utils/seo'

/**
 * Escribe en el `<head>` los metadatos de una **ruta dinámica** (p. ej.
 * `/monsters/agnaktor`), que `PAGE_META` no puede conocer de antemano porque
 * depende de los datos.
 */
export const PageMeta = ({ meta }) => {
  useEffect(() => {
    if (meta) applyPageMeta(meta)
  }, [meta])

  return null
}
