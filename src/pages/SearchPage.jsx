import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSearchIndex } from '../hooks/useSearchIndex'
import { PageMeta } from '../Components/ui/PageMeta'
import { formatMapName } from '../utils/quests'
import CustomLoader from '../Components/ui/CustomLoader'
import { Pagination } from '../Components/ui/Pagination'
import { paginate } from '../utils/pagination'
import './SearchPage.css'

const PAGE_SIZE = 12

const SITE_NAME = 'MHP3rd Database'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = (searchParams.get('q') || '').trim()
  const { results, loading } = useSearchIndex(query)
  const [pages, setPages] = useState({ monsters: 1, quests: 1, items: 1 })
  const [lastQuery, setLastQuery] = useState(query)

  if (lastQuery !== query) {
    setLastQuery(query)
    setPages({ monsters: 1, quests: 1, items: 1 })
  }

  const setSectionPage = (section) => (page) => {
    setPages((prev) => ({ ...prev, [section]: page }))
  }
  const monsterPage = paginate(results.monsters, pages.monsters, PAGE_SIZE)
  const questPage = paginate(results.quests, pages.quests, PAGE_SIZE)
  const itemPage = paginate(results.items, pages.items, PAGE_SIZE)

  const meta = useMemo(
    () => ({
      title: query
        ? `Search: "${query}" — ${SITE_NAME}`
        : `Search — ${SITE_NAME}`,
      description: query
        ? `Monster Hunter Portable 3rd search results for "${query}": ` +
          `${results.total} matches across monsters, quests and items.`
        : 'Search monsters, quests and items in the Monster Hunter Portable 3rd database.',
      path: query ? `/search?q=${encodeURIComponent(query)}` : '/search'
    }),
    [query, results.total]
  )

  const isEmptySearch = query === ''

  return (
    <div className='search-page'>
      <PageMeta meta={meta} />

      {isEmptySearch ? (
        <div className='search-page-empty'>
          <h2>Search the database</h2>
          <p>
            Type a monster, quest or item in the search box above to search
            across every table at once.
          </p>
          <div className='search-page-shortcuts'>
            <Link to='/monsters'>Browse monsters</Link>
            <Link to='/quests'>Browse quests</Link>
            <Link to='/items'>Browse items</Link>
          </div>
        </div>
      ) : loading && results.total === 0 ? (
        <CustomLoader />
      ) : results.total === 0 ? (
        <p className='search-page-empty-message' role='status'>
          No results found for &ldquo;{query}&rdquo;. Try a different name or a
          single keyword.
        </p>
      ) : (
        <>
          <p className='search-page-summary' role='status'>
            {results.total} result{results.total === 1 ? '' : 's'} for &ldquo;
            {query}&rdquo; across monsters, quests and items.
          </p>

          {results.monsters.length > 0 && (
            <section className='search-result-section' aria-labelledby='search-monsters'>
              <h2 id='search-monsters' className='search-result-heading'>
                Monsters <span>{results.monsters.length}</span>
              </h2>
              <ul className='search-result-list'>
                {monsterPage.items.map((monster) => (
                  <li key={monster.id}>
                    <Link
                      className='search-result-link'
                      to={`/monsters/${monster.slug}`}
                    >
                      <span className='search-result-name'>{monster.name}</span>
                      <span className='search-result-meta'>
                        {monster.type} · {monster.isLarge ? 'Large' : 'Small'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Pagination
                {...monsterPage}
                onPageChange={setSectionPage('monsters')}
                label='Monster search results pagination'
              />
            </section>
          )}

          {results.quests.length > 0 && (
            <section className='search-result-section' aria-labelledby='search-quests'>
              <h2 id='search-quests' className='search-result-heading'>
                Quests <span>{results.quests.length}</span>
              </h2>
              <ul className='search-result-list'>
                {questPage.items.map((quest) => (
                  <li key={quest.id}>
                    <Link
                      className='search-result-link'
                      to={`/quests/${quest.slug}`}
                    >
                      <span className='search-result-name'>
                        {quest.name}
                        {quest.isKey && (
                          <span className='search-result-key'>KEY</span>
                        )}
                      </span>
                      <span className='search-result-meta'>
                        {quest.questType} · {quest.difficulty}★ ·{' '}
                        {formatMapName(quest.map)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Pagination
                {...questPage}
                onPageChange={setSectionPage('quests')}
                label='Quest search results pagination'
              />
            </section>
          )}

          {results.items.length > 0 && (
            <section className='search-result-section' aria-labelledby='search-items'>
              <h2 id='search-items' className='search-result-heading'>
                Items <span>{results.items.length}</span>
              </h2>
              <ul className='search-result-list'>
                {itemPage.items.map((item) => (
                  <li key={item.name}>
                    <Link
                      className='search-result-link'
                      to={`/items?q=${encodeURIComponent(item.name)}`}
                    >
                      <span className='search-result-name'>{item.name}</span>
                      <span className='search-result-meta'>
                        {item.sources.length} source
                        {item.sources.length === 1 ? '' : 's'} · best{' '}
                        {item.maxRate}%
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Pagination
                {...itemPage}
                onPageChange={setSectionPage('items')}
                label='Item search results pagination'
              />
            </section>
          )}
        </>
      )}
    </div>
  )
}
