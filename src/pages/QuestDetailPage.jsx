import { useMemo } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useQuestData } from '../hooks/useQuestData'
import useTargetImages from '../hooks/useTargetImages'
import { QuestDetails } from '../Components/quest/QuestDetails'
import { PageMeta } from '../Components/ui/PageMeta'
import CustomLoader from '../Components/ui/CustomLoader'
import { formatMapName } from '../utils/quests'
import chest from '../Assets/icons/Others/Chest.webp'
import './QuestDetailPage.css'

const SITE_NAME = 'MHP3rd Database'

/**
 * Ficha individual de una misión: `/quests/heavy-metal-guild-3`.
 *
 * Cada misión tiene URL propia con metadatos y descripción indexables; el
 * cuerpo reutiliza `QuestDetails`, igual que la fila desplegable del listado.
 */
export default function QuestDetailPage() {
  const { slug } = useParams()
  const { quest, loading, error } = useQuestData()
  const [quests] = quest

  const current = useMemo(
    () => quests.find((q) => q.slug === slug),
    [quests, slug]
  )

  // Los hooks no pueden ir después de un return condicional.
  const targetImages = useTargetImages(current?.targets)

  if (loading) return <CustomLoader />
  if (error) return <div>Error: {error}</div>
  if (!current) return <Navigate to='/quests' replace />

  const rewardText = current.reward
    ? `${current.reward.toLocaleString()}z`
    : 'No reward'

  const meta = {
    title: `${current.name} (${current.questType} ${current.difficulty}★) — ${SITE_NAME}`,
    description:
      `${current.name}: ${current.questType} ${current.difficulty}★ quest in Monster ` +
      `Hunter Portable 3rd. Objective: ${current.objective}. ` +
      `Client: ${current.client}. Reward: ${rewardText}. ` +
      `Location: ${formatMapName(current.map)}.`,
    path: `/quests/${current.slug}`
  }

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
