import './MonstersPage.css'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { MonsterTypeSelector } from '../Components/monster/MonsterTypeSelector'
import { MonsterList } from '../Components/monster/MonsterList'
import CustomLoader from '../Components/ui/CustomLoader'
import { useSearchContext } from '../context/SearchContext.jsx'
import useFilteredMonsters from '../hooks/useFilteredMonster'

const SORT_OPTIONS = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'danger', label: 'Danger (high–low)' },
  { value: 'type', label: 'Monster type' }
]

export default function MonstersPage () {
  const { searchValue, setSearchValue } = useSearchContext()

  const [searchParams, setSearchParams] = useSearchParams()
  const [monsterType, setMonsterType] = useState('small')
  const typeFilter = searchParams.get('type') || 'all'
  const weaknessFilter = searchParams.get('weakness') || 'all'
  const sort = searchParams.get('sort') || 'name'

  const updateFilter = (key, value, fallback) => {
    const next = new URLSearchParams(searchParams)
    if (value === fallback) next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }
  const setTypeFilter = (value) => updateFilter('type', value, 'all')
  const setWeaknessFilter = (value) => updateFilter('weakness', value, 'all')
  const setSort = (value) => updateFilter('sort', value, 'name')

  const { filteredMonsters, filterOptions, error, loading } = useFilteredMonsters(
    searchValue,
    monsterType,
    { type: typeFilter, weakness: weaknessFilter, sort }
  )

  if (loading) return <CustomLoader />
  if (error) return <div>Error: {error}</div>

  const trimmedSearch = searchValue.trim()
  const hasActiveFilters =
    trimmedSearch !== '' || typeFilter !== 'all' || weaknessFilter !== 'all' || sort !== 'name'

  const clearFilters = () => {
    setSearchValue('')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className='monsters-container'>
        <header className='monsters-toolbar'>
        <MonsterTypeSelector 
            isSearching={trimmedSearch !== ''}
            monsterType={monsterType}
            onMonsterTypeChange={setMonsterType}
        />

        <div className='filter-bar' role='group' aria-label='Monster filters'>
          <label className='filter-field'>
            <span>Type</span>
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value='all'>All types</option>
              {filterOptions.types.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>

          <label className='filter-field'>
            <span>Weakness</span>
            <select
              value={weaknessFilter}
              onChange={(event) => setWeaknessFilter(event.target.value)}
            >
              <option value='all'>Any weakness</option>
              {filterOptions.weaknesses.map((weakness) => (
                <option key={weakness} value={weakness}>{weakness}</option>
              ))}
            </select>
          </label>

          <label className='filter-field'>
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          {hasActiveFilters && (
            <button type='button' className='filter-clear' onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
        
        {hasActiveFilters && (
            <div className="search-results-indicator" role="status">
                <span className="results-count">
                    {filteredMonsters.length}{' '}
                    {trimmedSearch !== ''
                      ? `results found for "${trimmedSearch}"`
                      : `monster${filteredMonsters.length === 1 ? '' : 's'} shown`}
                </span>
                {filteredMonsters.length === 0 && (
                    <span className="no-results">
                        Try adjusting your search or filters
                    </span>
                )}
            </div>
        )}
        </header>
        
        <MonsterList monsters={filteredMonsters} />
    </div>
);
}
