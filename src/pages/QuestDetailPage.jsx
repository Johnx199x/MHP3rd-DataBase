import { useMemo } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useQuestData } from '../hooks/useQuestData'
import useTargetImages from '../hooks/useTargetImages'
import { QuestDetails } from '../Components/quest/QuestDetails'
import { PageMeta } from '../Components/ui/PageMeta'
import { buildQuestMeta } from '../utils/seo'
import { useFavorites } from '../context/FavoritesContext'
import { HeartIcon } from '../Assets/icons/svgIcons'
import CustomLoader from '../Components/ui/CustomLoader'
import { formatMapName } from '../utils/quests'
import chest from '../Assets/icons/Others/Chest.webp'
import './QuestDetailPage.css'

/**
 * Ficha individual de una misión: `/quests/heavy-metal-guild-3`.
 *
 * Cada misión tiene URL propia con metadatos y descripción indexables; el
 * cuerpo reutiliza `QuestDetails`, igual que la fila desplegable del listado.
 */
export default function QuestDetailPage() {
  const { slug } = useParams()
  const { quest, loading, error } = useQuestData()
  const { isQuestFavorite, toggleQuest } = useFavorites()
  const [quests] = quest

  const current = useMemo(
    () => quests.find((q) => q.slug === slug),
    [quests, slug]
  )

  // Los hooks no pueden ir después de un return condicional.
  const targetImages = useTargetImages(current?.targets)
  const meta = useMemo(
    () => (current ? buildQuestMeta(current) : null),
    [current]
  )

  if (loading) return <CustomLoader />
  if (error) return <div>Error: {error}</div>
  if (!current) return <Navigate to='/quests' replace />

  return (
    <div className='detail-page quest-detail'>
      <PageMeta meta={meta} />

      <nav className='detail-breadcrumb' aria-label='Breadcrumb'>
        <Link to='/quests'>Quests</Link>
        <span aria-hidden='true'>/</span>
        <span aria-current='page'>{current.name}</span>
      </nav>

      <header className='detail-plate'>
        <img
          className='quest-detail-icon'
          src={chest}
          alt=''
          aria-hidden='true'
          loading='lazy'
        />
        <div className='detail-head'>
          <h2 className='detail-name'>{current.name}</h2>
          <p className='detail-meta'>
            <span>{current.questType}</span>
            <span className='detail-sep' aria-hidden='true'>·</span>
            <span>{current.difficulty}★</span>
            <span className='detail-sep' aria-hidden='true'>·</span>
            <span>{formatMapName(current.map)}</span>
            {current.isKey && (
              <>
                <span className='detail-sep' aria-hidden='true'>·</span>
                <span className='quest-detail-key'>Key quest</span>
              </>
            )}
          </p>
          <button
            type='button'
            className={`favorite-toggle${
              isQuestFavorite(current.id) ? ' is-active' : ''
            }`}
            aria-pressed={isQuestFavorite(current.id)}
            onClick={() => toggleQuest(current.id)}
          >
            {HeartIcon}
            <span>
              {isQuestFavorite(current.id)
                ? 'Saved to favorites'
                : 'Save favorite'}
            </span>
          </button>
        </div>
      </header>

      <div className='quest-detail-body'>
        <QuestDetails
          questId={current.id}
          client={current.client}
          description={current.description}
          reward={current.reward}
          map={current.map}
          objective={current.objective}
          targets={current.targets}
          images={targetImages}
        />
      </div>
    </div>
  )
}
