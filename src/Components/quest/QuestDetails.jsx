import { Link } from 'react-router-dom'
import { toSlug, normalizeMonsterName } from '../../utils/slug'
import { formatMapName } from '../../utils/quests'
import { useQuestTracker } from '../../context/QuestTrackerContext'

/**
 * Cuerpo de una misión (cliente, descripción, recompensa, mapa, objetivo y
 * monstruos objetivo). Lo comparten la fila plegable del listado y la ficha
 * individual `/quests/:slug`.
 */
export const QuestDetails = ({
  questId,
  client,
  description,
  reward,
  map,
  objective,
  targets,
  images = []
}) => {
  const { isCompleted, toggleQuest } = useQuestTracker()
  const completed = questId ? isCompleted(questId) : false

  return (
    <div className='quest-item-desc'>
      <ul className='quest-item-desc-list'>
        <li className='list-item'>
          <span className='item-tag'>Client:</span>
          <span>{client}</span>
        </li>

        <li className='list-item'>
          <span className='item-tag'>Description:</span>
          <span>{description}</span>
        </li>

        <li className='list-item'>
          <span className='item-tag'>Reward:</span>
          <span>{reward ? `${reward.toLocaleString()}z` : `${reward}z`}</span>
        </li>

        <li className='list-item'>
          <span className='item-tag'>Map:</span>
          <span>{formatMapName(map)}</span>
        </li>

        <li className='list-item'>
          <span className='item-tag'>Objective:</span>
          <span>{objective}</span>
        </li>

        {targets && targets.length > 0 && (
          <li className='list-item list-item-monster-icon'>
            <span className='item-tag'>Target Monsters:</span>
            <div className='monster-icons-container'>
              {images.map((ele, index) => {
                const monster = targets[index]
                return (
                  <Link
                    key={index}
                    to={`/monsters/${toSlug(monster)}`}
                    className='monster-target-link'
                    title={`View ${normalizeMonsterName(monster)} details`}
                  >
                    <img
                      src={ele}
                      alt={normalizeMonsterName(monster)}
                      loading='lazy'
                    />
                    <span className='monster-target-name'>
                      {normalizeMonsterName(monster)}
                    </span>
                  </Link>
                )
              })}
            </div>
          </li>
        )}
      </ul>

      {questId && (
        <div className='quest-tracker-actions'>
          <button
            type='button'
            className={`quest-tracker-toggle${completed ? ' is-completed' : ''}`}
            aria-pressed={completed}
            onClick={() => toggleQuest(questId)}
          >
            {completed ? '✓ Completed — click to undo' : 'Mark as completed'}
          </button>
        </div>
      )}
    </div>
  )
}
