import { getMonsterImage } from '../../utils/imageHelper'
import { toSlug, normalizeMonsterName } from '../../utils/slug'
import { Link } from 'react-router-dom'
import { CollapsibleSection } from '../ui/CollapsibleSection'
import { useEffect,useState } from 'react'
import chest from "../../Assets/icons/Others/Chest.webp"

export const QuestInfo = ({
  name,
  client,
  description,
  reward,
  map,
  isKey,
  objective,
  targets
}) => {
  const [imageSrc, setImageSrc] = useState([]);

  useEffect(() => {
    if (!targets || targets.length === 0) return

    let cancelled = false

    const loadImages = async () => {
      try {
        const images = await Promise.all(
          targets.map((monster) => getMonsterImage(`MH3U-${monster}_Icon.png`))
        )
        if (!cancelled) setImageSrc(images)
      } catch (error) {
        console.error('Error loading images:', error)
      }
    }

    loadImages()

    return () => {
      cancelled = true
    }
  }, [targets]);

  return (
    <li className='search-item quest'>
      <CollapsibleSection
        title={
          <span className={`monsters-info-tag ${isKey ? 'key-quest' : ''}`}>
            {name}
          </span>
        }
        label={name}
        imgArr = {imageSrc.length !=0 ? imageSrc : [chest] }
      >
        <div className="quest-item-desc">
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
              <span>{reward?.toLocaleString() || reward}z</span>
            </li>

            <li className='list-item'>
              <span className='item-tag'>Map:</span>
              <span>{map || 'Unknown'}</span>
            </li>

            <li className='list-item'>
              <span className='item-tag'>Objective:</span>
              <span>{objective}</span>
            </li>

            {targets && targets.length > 0 && (
              <li className='list-item list-item-monster-icon'>
                <span className='item-tag'>Target Monsters:</span>
                <div className='monster-icons-container'>
                  {imageSrc.map((ele, index) => {
                    const monster = targets[index]
                    return (
                      <Link
                        key={index}
                        to={`/monsters/${toSlug(monster)}`}
                        className='monster-target-link'
                        title={`Ver ficha de ${normalizeMonsterName(monster)}`}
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
        </div>
      </CollapsibleSection>
    </li>
  )
}
