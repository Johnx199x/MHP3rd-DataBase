import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuestData } from '../hooks/useQuestData'
import { useMonsterData } from '../hooks/useMonsterData'
import {
  buildLocationGroups,
  filterLocationGroups
} from '../utils/locations'
import { PageMeta } from '../Components/ui/PageMeta'
import CustomLoader from '../Components/ui/CustomLoader'
import { SearchIcon } from '../Assets/icons/svgIcons'
import './LocationsPage.css'

const SITE_NAME = 'MHP3rd Database'

export default function LocationsPage() {
  const { quest, loading: questsLoading, error } = useQuestData()
  const [quests] = quest
  const { allMonsters, loading: monstersLoading } = useMonsterData()
  const [query, setQuery] = useState('')

  const groups = useMemo(
    () => buildLocationGroups(quests, allMonsters),
    [quests, allMonsters]
  )
  const visibleGroups = useMemo(
    () => filterLocationGroups(groups, query),
    [groups, query]
  )

  const meta = {
    title: `Locations — ${SITE_NAME}`,
    description:
      'Hunting grounds in Monster Hunter Portable 3rd derived from quest data: ' +
      'every location with its quests and target monsters.',
    path: '/locations'
  }

  if (questsLoading || monstersLoading) return <CustomLoader />
  if (error) return <div>Error: {error}</div>

  const trimmedQuery = query.trim()

  return (
    <div className='locations-page'>
      <PageMeta meta={meta} />

      <p className='locations-intro'>
        Hunting grounds derived from quest data.{' '}
        {groups.length} location{groups.length === 1 ? '' : 's'} with their
        quests and target monsters.
      </p>

      <div className='locations-toolbar'>
        <div className='locations-search-wrap'>
          <span className='locations-search-icon' aria-hidden='true'>
            {SearchIcon}
          </span>
          <input
            type='search'
            className='locations-search-input'
            placeholder='Filter by location, monster or quest...'
            aria-label='Filter locations, monsters or quests'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {trimmedQuery !== '' && (
          <p className='locations-results-indicator' role='status'>
            {visibleGroups.length} location
            {visibleGroups.length === 1 ? '' : 's'} matching &ldquo;
            {trimmedQuery}&rdquo;
            <button
              type='button'
              className='filter-clear'
              onClick={() => setQuery('')}
            >
              Clear
            </button>
          </p>
        )}
      </div>

      {visibleGroups.length === 0 ? (
        <p className='locations-empty' role='status'>
          No locations match &ldquo;{trimmedQuery}&rdquo;. Try another monster,
          quest or map name.
        </p>
      ) : (
        <div className='location-grid'>
          {visibleGroups.map((group) => (
            <section
              key={group.key}
              className='location-card'
              aria-labelledby={`location-${group.key}`}
            >
              <header className='location-card-head'>
                <div className='location-title-group'>
                  <span className='location-index' aria-hidden='true'>
                    {String(group.quests.length).padStart(2, '0')}
                  </span>
                  <h2 id={`location-${group.key}`} className='location-name'>
                    {group.name}
                  </h2>
                </div>
                <span className='location-count'>
                  {group.monsters.length} monster
                  {group.monsters.length === 1 ? '' : 's'}
                </span>
              </header>

              {group.monsters.length > 0 && (
                <div className='location-monsters'>
                  <span className='location-label'>Target monsters</span>
                  <ul className='location-monster-list'>
                    {group.monsters.map((monster) => (
                      <li key={monster.slug}>
                        <Link
                          className='location-monster-link'
                          to={`/monsters/${monster.slug}`}
                        >
                          {monster.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <details className='location-quests'>
                <summary className='location-quests-summary'>
                  <span className='location-label'>Quests</span>
                  <span className='location-quests-count'>
                    {group.quests.length}
                  </span>
                  <span className='location-quests-chevron' aria-hidden='true'>
                    ▾
                  </span>
                </summary>
                <ul className='location-quest-list'>
                  {group.quests.map((questItem) => (
                    <li key={questItem.id}>
                      <Link
                        className='location-quest-link'
                        to={`/quests/${questItem.slug}`}
                      >
                        <span className='location-quest-name'>
                          {questItem.name}
                          {questItem.isKey && (
                            <span className='location-quest-key'>KEY</span>
                          )}
                        </span>
                        <span className='location-quest-meta'>
                          {questItem.questType} · {questItem.difficulty}★
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>

              <Link
                className='location-browse-link'
                to={`/quests?map=${encodeURIComponent(group.key)}`}
              >
                Browse quests in {group.name}
              </Link>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
