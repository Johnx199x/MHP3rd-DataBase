import { useState } from 'react'
import './QuestStarSelection.css'

export const QuestStarSelection = ({
  questType,
  searchValue,
  setQuestLevel
}) => {
  const starLevels =
    questType === 'Village'
      ? ['1★', '2★', '3★', '4★', '5★', '6★']
      : ['1★', '2★', '3★', '4★', '5★', '6★', '7★', '8★']

  // Número de estrella seleccionada (1..8). Antes se guardaba el texto del
  // `innerText` y se comparaba con `==`; además `aria-selected` estaba fijado
  // a `index === 0`, así que solo la primera pestaña se anunciaba activa.
  const [selectedStar, setSelectedStar] = useState(1)

  const handleStarSelect = (starNumber) => {
    setSelectedStar(starNumber)
    setQuestLevel(`${starNumber}★`)
  }

  const handleKeyDown = (starNumber, event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleStarSelect(starNumber)
    }
  }

  if (searchValue !== '') {
    return null
  }

  return (
    <nav
      className='quest-navigation'
      aria-label='Quest difficulty selection'
    >
      <ul className='item-type-select' role='tablist'>
        {starLevels.map((starLevel, index) => {
          const starNumber = index + 1
          const isSelected = selectedStar === starNumber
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
              onClick={() => handleStarSelect(starNumber)}
              onKeyDown={(event) => handleKeyDown(starNumber, event)}
            >
              {starLevel.replace('★', '')}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
