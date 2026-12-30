export const MonsterTypeSelector = ({
  isSearching,
  monsterType,
  onMonsterTypeChange
}) => {
  const handleTypeClick = (type, event) => {
    onMonsterTypeChange(type)

    const clickedElement = event.target
    const siblings = Array.from(clickedElement.parentElement.children)

    siblings.forEach(sibling => {
      sibling.classList.remove('item-type-selected')
    })

    clickedElement.classList.add('item-type-selected')
  }

  if (isSearching) {
    return (
      <nav style={{width:"100%"}}>
        <ul className='item-type-select'>
          <li className='item-type-note'>Search Result:</li>
        </ul>
      </nav>
    )
  }

  return (
    <nav style={{width:"100%"}}>
      <ul className='item-type-select item-type-select--fill'>
        <li
          className={`item-type ${
            monsterType === 'small' ? 'item-type-selected' : ''
          }`}
          onClick={e => handleTypeClick('small', e)}
        >
          Small
        </li>
        <li
          className={`item-type ${
            monsterType === 'largue' ? 'item-type-selected' : ''
          }`}
          onClick={e => handleTypeClick('largue', e)}
        >
          Large
        </li>
      </ul>
    </nav>
  )
}
