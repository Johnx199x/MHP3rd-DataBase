import './QuestStarSelection.css'

export const QuestStarSelection = ({
  starLevels = [],
  questLevel,
  searchValue,
  setQuestLevel
}) => {
  const handleStarSelect = (starLevel) => {
    setQuestLevel(starLevel)
  }

  const handleKeyDown = (starLevel, event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleStarSelect(starLevel)
    }
  }

  if (searchValue !== '' || starLevels.length === 0) {
    return null
  }

  return (
    <nav
      className='quest-navigation'
      aria-label='Quest difficulty selection'
    >
      <ul className='item-type-select' role='tablist'>
        {starLevels.map((starLevel) => {
          const isSelected = questLevel === starLevel
          return (
            <li
              key={starLevel}
              role='tab'
              aria-selected={isSelected}
              aria-label={`${starLevel} difficulty quests`}
              tabIndex={0}
              className={`quest-star item-type${
                isSelected ? ' item-type-selected quest-star-selected' : ''
              }`}
              onClick={() => handleStarSelect(starLevel)}
              onKeyDown={(event) => handleKeyDown(starLevel, event)}
            >
              {starLevel.replace('★', '')}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
