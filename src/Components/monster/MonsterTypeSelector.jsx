const OPTIONS = [
  { value: 'small', label: 'Small' },
  { value: 'large', label: 'Large' }
]

/**
 * Selector Small/Large. Antes mutaba clases del DOM (`classList.add/remove`)
 * a la vez que React controlaba `className`, y los `<li>` no eran alcanzables
 * por teclado. Ahora el estado manda: `role="tab"`, `aria-selected` real,
 * `tabIndex` y Enter/Espacio.
 */
export const MonsterTypeSelector = ({
  isSearching,
  monsterType,
  onMonsterTypeChange
}) => {
  const handleSelect = (type) => onMonsterTypeChange(type)

  const handleKeyDown = (type, event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleSelect(type)
    }
  }

  if (isSearching) {
    return (
      <nav className='monster-type-nav' aria-label='Monster size'>
        <ul className='item-type-select'>
          <li className='item-type-note'>Search Result:</li>
        </ul>
      </nav>
    )
  }

  return (
    <nav className='monster-type-nav' aria-label='Monster size'>
      <ul className='item-type-select item-type-select--fill' role='tablist'>
        {OPTIONS.map(({ value, label }) => {
          const isSelected = monsterType === value
          return (
            <li
              key={value}
              role='tab'
              aria-selected={isSelected}
              tabIndex={0}
              className={`item-type${isSelected ? ' item-type-selected' : ''}`}
              onClick={() => handleSelect(value)}
              onKeyDown={(event) => handleKeyDown(value, event)}
            >
              {label}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
