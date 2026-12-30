import { CollapsibleSection } from '../ui/CollapsibleSection'
import useTargetImages from '../../hooks/useTargetImages'
import { QuestDetails } from './QuestDetails'
import chest from '../../Assets/icons/Others/Chest.webp'

export const QuestInfo = ({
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

  return (
    <li className='search-item quest'>
      <CollapsibleSection
        title={
          <span className={`monsters-info-tag ${isKey ? 'key-quest' : ''}`}>
            {name}
          </span>
        }
        titleLink={slug ? `/quests/${slug}` : undefined}
        label={name}
        imgArr={imageSrc.length !== 0 ? imageSrc : [chest]}
      >
        <QuestDetails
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
