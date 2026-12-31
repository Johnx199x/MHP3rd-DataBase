import './Pagination.css'

export const Pagination = ({
  page,
  totalPages,
  startIndex,
  endIndex,
  totalItems,
  hasPrev,
  hasNext,
  onPageChange,
  label = 'Pagination'
}) => {
  if (totalPages <= 1) return null

  return (
    <nav className='pagination' aria-label={label}>
      <button
        type='button'
        className='filter-clear pagination-btn'
        onClick={() => onPageChange(page - 1)}
        disabled={!hasPrev}
      >
        Previous
      </button>
      <span className='pagination-status' role='status'>
        Page {page} of {totalPages} · {startIndex}–{endIndex} of {totalItems}
      </span>
      <button
        type='button'
        className='filter-clear pagination-btn'
        onClick={() => onPageChange(page + 1)}
        disabled={!hasNext}
      >
        Next
      </button>
    </nav>
  )
}

export default Pagination
