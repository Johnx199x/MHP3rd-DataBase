/**
 * Paginación pura para listas largas.
 *
 * Clampa la página pedida al rango [1, totalPages] para que un `?page=99`
 * no deje la vista vacía y muestre siempre la última página disponible.
 */
export const DEFAULT_PAGE_SIZE = 24

export function paginate(items = [], page = 1, pageSize = DEFAULT_PAGE_SIZE) {
  const totalItems = items.length
  const safeSize = Math.max(1, Number(pageSize) || DEFAULT_PAGE_SIZE)
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize))
  const requested = Math.floor(Number(page) || 1)
  const currentPage = Math.min(Math.max(1, requested), totalPages)
  const start = (currentPage - 1) * safeSize
  const end = start + safeSize
  return {
    items: items.slice(start, end),
    page: currentPage,
    pageSize: safeSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: Math.min(end, totalItems),
    hasPrev: currentPage > 1,
    hasNext: currentPage < totalPages
  }
}
