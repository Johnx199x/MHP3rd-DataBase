import { CollapsibleSection } from '../ui/CollapsibleSection'
import useTargetImages from '../../hooks/useTargetImages'
import { useQuestTracker } from '../../context/QuestTrackerContext'
import { QuestDetails } from './QuestDetails'
import chest from '../../Assets/icons/Others/Chest.webp'

export const QuestInfo = ({
  id,
  slug,
  name,
  client,
  description,
  reward,
  map,
  isKey,
  objective,
  targets
}) => {
  const imageSrc = useTargetImages(targets)
  const { isCompleted } = useQuestTracker()
  const completed = isCompleted(id)

  return (
    <li className={`search-item quest${completed ? ' quest-completed' : ''}`}>
      <CollapsibleSection
        title={
          <span
            className={`monsters-info-tag ${isKey ? 'key-quest' : ''}${
              completed ? ' quest-completed-title' : ''
            }`}
          >
            {name}
            {completed && (
              <span className='quest-done-mark' aria-hidden='true'>
                {' '}✓
              </span>
            )}
          </span>
        }
        titleLink={slug ? `/quests/${slug}` : undefined}
        label={name}
        imgArr={imageSrc.length !== 0 ? imageSrc : [chest]}
      >
        <QuestDetails
          questId={id}
          client={client}
          description={description}
          reward={reward}
          map={map}
          objective={objective}
          targets={targets}
          images={imageSrc}
        />
      </CollapsibleSection>
    </li>
  )
}
