import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useItemData } from '../hooks/useItemData'
import { CollapsibleSection } from '../Components/ui/CollapsibleSection'
import { toSlug } from '../utils/slug'
import { SearchIcon } from '../Assets/icons/svgIcons'
import { Pagination } from '../Components/ui/Pagination'
import { paginate } from '../utils/pagination'
import './ItemsPage.css'

const PAGE_SIZE = 24

const RANK_FILTERS = [
  { value: 'all', label: 'All ranks' },
  { value: 'Low Rank', label: 'Low Rank' },
  { value: 'High Rank', label: 'High Rank' }
]

const SORT_OPTIONS = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'drop', label: 'Best drop rate' },
  { value: 'sources', label: 'Most sources' }
]

export default function ItemsPage() {
  const { allItems } = useItemData()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const rawPage = Number(searchParams.get('page')) || 1
  const setQuery = (value) => {
    const next = new URLSearchParams()
    if (value) next.set('q', value)
    setSearchParams(next, { replace: true })
  }
  const setPage = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value <= 1) next.delete('page')
    else next.set('page', String(value))
    setSearchParams(next, { replace: true })
  }
  const [rank, setRank] = useState('all')
  const [sort, setSort] = useState('name')

  const items = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)

    const filtered = allItems
      .map((item) => {
        const sources =
          rank === 'all'
            ? item.sources
            : item.sources.filter((source) => source.rank === rank)
        const visibleMaxRate = sources.reduce(
          (max, source) => Math.max(max, source.maxRate || 0),
          0
        )
        return { ...item, sources, visibleMaxRate }
      })
      .filter((item) => {
        if (item.sources.length === 0) return false
        if (tokens.length === 0) return true
        const haystack = [
          item.name,
          ...item.sources.map((source) => source.monsterName)
        ]
          .join(' ')
          .toLowerCase()
        return tokens.every((token) => haystack.includes(token))
      })

    return filtered.sort((a, b) => {
      if (sort === 'drop') {
        return b.visibleMaxRate - a.visibleMaxRate || a.name.localeCompare(b.name)
      }
      if (sort === 'sources') {
        return b.sources.length - a.sources.length || a.name.localeCompare(b.name)
      }
      return a.name.localeCompare(b.name)
    })
  }, [allItems, query, rank, sort])

  const pagination = useMemo(
    () => paginate(items, rawPage, PAGE_SIZE),
    [items, rawPage]
  )
  const visibleItems = pagination.items

  const hasActiveFilters = query.trim() !== '' || rank !== 'all' || sort !== 'name'

  return (
    <div className='items-page'>
      <section className='items-toolbar' aria-label='Item filters'>
        <div className='items-search-wrap'>
          <span className='items-search-icon' aria-hidden='true'>
            {SearchIcon}
          </span>
          <input
            type='search'
            className='items-search-input'
            placeholder='Search items or monsters...'
            aria-label='Search items or monsters'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className='items-filters'>
          <div
            className='item-type-select items-rank-filter'
            role='group'
            aria-label='Filter by rank'
          >
            {RANK_FILTERS.map((option) => {
              const isActive = rank === option.value
              return (
                <button
                  key={option.value}
                  type='button'
                  className={`item-type${isActive ? ' item-type-selected' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => {
                    setRank(option.value)
                    setPage(1)
                  }}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <label className='items-sort'>
            <span>Sort:</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value)
                setPage(1)
              }}
              aria-label='Sort items'
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className='items-results-indicator' role='status'>
          <span className='results-count'>
            {items.length} item{items.length === 1 ? '' : 's'} found
            {pagination.totalPages > 1
              ? ` · showing ${pagination.startIndex}–${pagination.endIndex}`
              : ''}
            {query.trim() !== '' ? ` for "${query.trim()}"` : ''}
          </span>
          {items.length === 0 && (
            <span className='no-results'>
              Try a different name or clear the filters
            </span>
          )}
          {hasActiveFilters && (
            <button
              type='button'
              className='items-clear-filters'
              onClick={() => {
                setQuery('')
                setRank('all')
                setSort('name')
              }}
            >
              Clear filters
            </button>
          )}
        </p>
      </section>

      <ul className='items-list'>
        {visibleItems.map((item) => (
          <li key={item.name} className='items-list-item'>
            <CollapsibleSection
              title={
                <span className='item-row-title'>
                  <span className='item-row-name'>{item.name}</span>
                  <span className='item-row-count'>
                    {item.sources.length} source
                    {item.sources.length === 1 ? '' : 's'} · best{' '}
                    {item.visibleMaxRate}%
                  </span>
                </span>
              }
              label={item.name}
            >
              <div className='item-sources'>
                <table className='item-sources-table'>
                  <caption className='item-sources-caption'>
                    Drop sources for {item.name}
                  </caption>
                  <thead>
                    <tr>
                      <th scope='col'>Monster</th>
                      <th scope='col'>Rank</th>
                      <th scope='col'>Drop sources</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.sources.map((source, index) => (
                      <tr key={`${source.monsterName}-${source.rank}-${index}`}>
                        <td>
                          <Link
                            className='item-source-link'
                            to={`/monsters/${toSlug(source.monsterName)}`}
                          >
                            {source.monsterName}
                          </Link>
                        </td>
                        <td>
                          <span
                            className={`item-rank-badge ${
                              source.rank === 'High Rank'
                                ? 'item-rank-badge--high'
                                : 'item-rank-badge--low'
                            }`}
                          >
                            {source.rank}
                          </span>
                        </td>
                        <td>
                          <ul className='item-rates'>
                            {source.rates.map((rate) => (
                              <li key={rate.label} className='item-rate'>
                                <span className='item-rate-label'>
                                  {rate.label}
                                </span>
                                <span className='item-rate-value'>{rate.value}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CollapsibleSection>
          </li>
        ))}
      </ul>

      <Pagination
        {...pagination}
        onPageChange={setPage}
        label='Items pagination'
      />
    </div>
  )
}
