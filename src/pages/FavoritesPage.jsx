import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useMonsterData } from '../hooks/useMonsterData'
import { useQuestData } from '../hooks/useQuestData'
import { useFavorites } from '../context/FavoritesContext'
import { PageMeta } from '../Components/ui/PageMeta'
import CustomLoader from '../Components/ui/CustomLoader'
import { formatMapName } from '../utils/quests'
import './FavoritesPage.css'

const SITE_NAME = 'MHP3rd Database'

export default function FavoritesPage() {
  const { allMonsters, loading: monstersLoading } = useMonsterData()
  const { quest, loading: questsLoading } = useQuestData()
  const [quests] = quest
  const { favorites, toggleMonster, toggleQuest } = useFavorites()

  const favoriteMonsters = useMemo(
    () =>
      favorites.monsters
        .map((slug) => allMonsters.find((monster) => monster.slug === slug))
        .filter(Boolean),
    [favorites.monsters, allMonsters]
  )

  const favoriteQuests = useMemo(
    () =>
      favorites.quests
        .map((id) => quests.find((questItem) => String(questItem.id) === id))
        .filter(Boolean),
    [favorites.quests, quests]
  )

  const meta = {
    title: `Favorites — ${SITE_NAME}`,
    description:
      'Your saved monsters and quests from Monster Hunter Portable 3rd, ' +
      'stored locally in this browser.',
    path: '/favorites'
  }

  if (monstersLoading || questsLoading) return <CustomLoader />

  const isEmpty =
    favoriteMonsters.length === 0 && favoriteQuests.length === 0

  return (
    <div className='favorites-page'>
      <PageMeta meta={meta} />

      <p className='favorites-intro'>
        Saved monsters and quests. Stored only in this browser.
      </p>

      {isEmpty ? (
        <div className='favorites-empty'>
          <p>No favorites yet.</p>
          <p>
            Open a monster or quest and press <strong>Save favorite</strong> to
            keep it here.
          </p>
          <div className='favorites-shortcuts'>
            <Link to='/monsters'>Browse monsters</Link>
            <Link to='/quests'>Browse quests</Link>
          </div>
        </div>
      ) : (
        <div className='favorites-sections'>
          <section aria-labelledby='favorite-monsters'>
            <h2 id='favorite-monsters' className='favorites-heading'>
              Monsters <span>{favoriteMonsters.length}</span>
            </h2>
            {favoriteMonsters.length === 0 ? (
              <p className='favorites-none'>No favorite monsters yet.</p>
            ) : (
              <ul className='favorites-list'>
                {favoriteMonsters.map((monster) => (
                  <li key={monster.slug} className='favorites-row'>
                    <Link
                      className='favorites-link'
                      to={`/monsters/${monster.slug}`}
                    >
                      <span className='favorites-name'>{monster.name}</span>
                      <span className='favorites-meta'>{monster.type}</span>
                    </Link>
                    <button
                      type='button'
                      className='filter-clear'
                      onClick={() => toggleMonster(monster.slug)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby='favorite-quests'>
            <h2 id='favorite-quests' className='favorites-heading'>
              Quests <span>{favoriteQuests.length}</span>
            </h2>
            {favoriteQuests.length === 0 ? (
              <p className='favorites-none'>No favorite quests yet.</p>
            ) : (
              <ul className='favorites-list'>
                {favoriteQuests.map((questItem) => (
                  <li key={questItem.id} className='favorites-row'>
                    <Link
                      className='favorites-link'
                      to={`/quests/${questItem.slug}`}
                    >
                      <span className='favorites-name'>
                        {questItem.name}
                        {questItem.isKey && (
                          <span className='favorites-key'>KEY</span>
                        )}
                      </span>
                      <span className='favorites-meta'>
                        {questItem.questType} · {questItem.difficulty}★ ·{' '}
                        {formatMapName(questItem.map)}
                      </span>
                    </Link>
                    <button
                      type='button'
                      className='filter-clear'
                      onClick={() => toggleQuest(questItem.id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
