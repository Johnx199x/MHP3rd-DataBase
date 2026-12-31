import './MonstersPage.css'
import { useState } from 'react'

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

  const [monsterType, setMonsterType] = useState('small')
  const [typeFilter, setTypeFilter] = useState('all')
  const [weaknessFilter, setWeaknessFilter] = useState('all')
  const [sort, setSort] = useState('name')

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
    setTypeFilter('all')
    setWeaknessFilter('all')
    setSort('name')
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
