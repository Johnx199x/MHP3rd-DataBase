import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useSearchContext } from '../../context/SearchContext'
import { useSearchIndex } from '../../hooks/useSearchIndex'
import { formatMapName } from '../../utils/quests'
import {
  clearRecentSearches,
  loadRecentSearches,
  saveRecentSearch
} from '../../utils/searchHistory'
import { SearchIcon } from '../../Assets/icons/svgIcons'
import './SearchInput.css'

const SUGGESTION_LIMIT = 4

const getPlaceholder = (pathname) => {
  if (pathname.startsWith('/monsters')) return 'Arzuros, Tigrex, Zinogre...'
  if (pathname.startsWith('/quests')) return 'Quest name, client, monster...'
  if (pathname.startsWith('/items')) return 'Rathalos Scale, Wyvern Gem...'
  return 'Search monsters, quests, items...'
}

/**
 * Buscador global de la cabecera.
 *
 * - En `/monsters`, `/quests` e `/items` el texto sigue filtrando la página
 *   activa (el contexto compartido).
 * - En todas las rutas muestra un desplegable con resultados agrupados de
 *   monstruos, misiones y materiales; Enter abre `/search?q=...` con el
 *   listado completo.
 * - En `/search` el valor vive en la query string para que la URL sea
 *   compartible.
 */
export const SearchInput = () => {
  const { searchValue, setSearchValue } = useSearchContext()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [recentSearches, setRecentSearches] = useState(() =>
    loadRecentSearches()
  )
  const rootRef = useRef(null)

  const isSearchPage = location.pathname === '/search'
  const urlQuery = isSearchPage ? searchParams.get('q') || '' : ''
  const value = isSearchPage ? urlQuery : searchValue
  const { results, loading } = useSearchIndex(value)

  const trimmed = value.trim()
  const placeholder = getPlaceholder(location.pathname)

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  const handleChange = (event) => {
    const newValue = event.target.value
    setSearchValue(newValue)
    if (isSearchPage) {
      setSearchParams(newValue ? { q: newValue } : {}, { replace: true })
    }
    setShowSuggestions(true)
  }

  const rememberQuery = (query) => {
    const value = query.trim()
    if (!value) return
    setRecentSearches(saveRecentSearch(value))
  }

  const openSearch = (term) => {
    const value = term.trim()
    if (!value) return
    rememberQuery(value)
    setSearchValue(value)
    if (isSearchPage) {
      setSearchParams({ q: value }, { replace: true })
    } else {
      navigate(`/search?q=${encodeURIComponent(value)}`)
    }
    setShowSuggestions(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    openSearch(trimmed)
  }

  const handleRecentClick = (term) => {
    openSearch(term)
  }

  const handleClearRecent = () => {
    clearRecentSearches()
    setRecentSearches([])
  }

  const handleSuggestionClick = () => {
    rememberQuery(trimmed)
    setShowSuggestions(false)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') setShowSuggestions(false)
  }

  const openSuggestions = () => {
    if (trimmed || recentSearches.length > 0) setShowSuggestions(true)
  }

  const monsterHits = results.monsters.slice(0, SUGGESTION_LIMIT)
  const questHits = results.quests.slice(0, SUGGESTION_LIMIT)
  const itemHits = results.items.slice(0, SUGGESTION_LIMIT)

  return (
    <div className='search-root' ref={rootRef}>
      <form
        className={`search-container ${value !== '' ? 'search-notEmpty' : ''}`}
        onSubmit={handleSubmit}
        role='search'
      >
        <input
          type='search'
          name='search'
          className='search-input'
          placeholder={placeholder}
          aria-label={placeholder}
          aria-expanded={
            showSuggestions && (trimmed !== '' || recentSearches.length > 0)
          }
          aria-controls='search-suggestions'
          autoComplete='off'
          value={value}
          onChange={handleChange}
          onFocus={openSuggestions}
          onClick={openSuggestions}
          onKeyDown={handleKeyDown}
        />
        <button
          type='submit'
          className='search-icon'
          aria-label='Search'
          tabIndex={-1}
        >
          {SearchIcon}
        </button>
      </form>

      {showSuggestions && (trimmed !== '' || recentSearches.length > 0) && (
        <div
          id='search-suggestions'
          className='search-suggestions'
          aria-label='Search suggestions'
        >
          {trimmed === '' ? (
            <section className='search-suggestion-group'>
              <div className='search-recent-heading'>
                <h2 className='search-suggestion-heading'>Recent searches</h2>
                <button
                  type='button'
                  className='search-recent-clear'
                  onClick={handleClearRecent}
                >
                  Clear
                </button>
              </div>
              <ul>
                {recentSearches.map((term) => (
                  <li key={term}>
                    <button
                      type='button'
                      className='search-suggestion search-recent-item'
                      onClick={() => handleRecentClick(term)}
                    >
                      <span className='search-suggestion-name'>{term}</span>
                      <span className='search-suggestion-meta'>
                        Search again
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : loading && results.total === 0 ? (
            <p className='search-suggestions-empty'>Searching...</p>
          ) : results.total === 0 ? (
            <p className='search-suggestions-empty'>
              No results found for &ldquo;{trimmed}&rdquo;
            </p>
          ) : (
            <>
              {monsterHits.length > 0 && (
                <section className='search-suggestion-group'>
                  <h2 className='search-suggestion-heading'>
                    Monsters <span>{results.monsters.length}</span>
                  </h2>
                  <ul>
                    {monsterHits.map((monster) => (
                      <li key={monster.id}>
                        <Link
                          className='search-suggestion'
                          to={`/monsters/${monster.slug}`}
                          onClick={handleSuggestionClick}
                        >
                          <span className='search-suggestion-name'>
                            {monster.name}
                          </span>
                          <span className='search-suggestion-meta'>
                            {monster.type}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {questHits.length > 0 && (
                <section className='search-suggestion-group'>
                  <h2 className='search-suggestion-heading'>
                    Quests <span>{results.quests.length}</span>
                  </h2>
                  <ul>
                    {questHits.map((quest) => (
                      <li key={quest.id}>
                        <Link
                          className='search-suggestion'
                          to={`/quests/${quest.slug}`}
                          onClick={handleSuggestionClick}
                        >
                          <span className='search-suggestion-name'>
                            {quest.name}
                          </span>
                          <span className='search-suggestion-meta'>
                            {quest.questType} · {quest.difficulty}★ ·{' '}
                            {formatMapName(quest.map)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {itemHits.length > 0 && (
                <section className='search-suggestion-group'>
                  <h2 className='search-suggestion-heading'>
                    Items <span>{results.items.length}</span>
                  </h2>
                  <ul>
                    {itemHits.map((item) => (
                      <li key={item.name}>
                        <Link
                          className='search-suggestion'
                          to={`/items?q=${encodeURIComponent(item.name)}`}
                          onClick={handleSuggestionClick}
                        >
                          <span className='search-suggestion-name'>
                            {item.name}
                          </span>
                          <span className='search-suggestion-meta'>
                            {item.sources.length} source
                            {item.sources.length === 1 ? '' : 's'}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <Link
                className='search-all-link'
                to={`/search?q=${encodeURIComponent(trimmed)}`}
                onClick={() => {
                  rememberQuery(trimmed)
                  setShowSuggestions(false)
                }}
              >
                See all {results.total} result
                {results.total === 1 ? '' : 's'} for &ldquo;{trimmed}&rdquo;
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchInput
