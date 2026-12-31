import { useCallback, useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import './SideBar.css'

import {
  HomeIcon,
  HeartIcon,
  LightBulbIcon
} from '../../Assets/icons/svgIcons'
import MonsterIcon from '../../Assets/icons/Others/Book-White.webp'
import QuestIcon from '../../Assets/icons/Others/Ticket-White.webp'
import UbiIcon from '../../Assets/icons/Others/Map_Icon.png'
import ItemIcon from '../../Assets/icons/Others/Chest.webp'
import AboutIcon from '../../Assets/icons/Others/Question_Mark_Icon_Orange.png'

export const SideBar = () => {
  const $sideMenu = useRef(null)
  const $overlay = useRef(null)

  const handleClick = useCallback(() => {
    if ($sideMenu.current?.classList.contains('show')) {
      $sideMenu.current.classList.remove('show')
    }
    
    if ($overlay.current?.classList.contains('show')) {
      $overlay.current.classList.remove('show')
    }

    if (document.querySelector('.panel-btn')?.classList.contains('is-active')) {
      document.querySelector('.panel-btn').classList.remove('is-active')
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') handleClick()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleClick])

  const handleOverlayClick = () => {
    handleClick()
  }

  return (
    <>
      {/* Overlay para cerrar el sidebar */}
      <div 
        className="sidebar-overlay" 
        ref={$overlay}
        onClick={handleOverlayClick}
      />
      
      <nav
        id='side-menu'
        className='side-menu'
        aria-label='Main navigation'
        ref={$sideMenu}
      >
        <ul className='side-list'>
          <li>
            <NavLink 
              to="/"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              
              {HomeIcon}
              <span style={{marginLeft:"0.5rem"}}>Home</span>
            </NavLink>
          </li>
          
          <li>
            <NavLink 
              to="/monsters"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              <img src={MonsterIcon} alt='monster-Book-Icon'
                style={{ marginRight: '0.5rem' }}
                loading="lazy"
              />
              Monsters
            </NavLink>
          </li>
          
          <li>
            <NavLink 
              to="/quests"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              <img src={QuestIcon} alt='Quest-icon'
                style={{ marginRight: '0.5rem' }}
                loading="lazy"
              />
              Quest
            </NavLink>
          </li>
          
          <li>
            <NavLink 
              to="/items"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              <img src={ItemIcon} alt='Item Icon'
                style={{ marginRight: '0.5rem' }}
                loading="lazy"
              />
              Items
            </NavLink>
          </li>
          
          <li>
            <NavLink 
              to="/locations"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              <img src={UbiIcon} alt='Map icon'
                style={{ marginRight: '0.5rem' }}
                loading="lazy"
              />
              Locations
            </NavLink>
          </li>
          
          <li>
            <NavLink
              to="/compare"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              <span className='side-svg-icon' aria-hidden='true'>
                {LightBulbIcon}
              </span>
              Compare
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/favorites"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              <span className='side-svg-icon' aria-hidden='true'>
                {HeartIcon}
              </span>
              Favorites
            </NavLink>
          </li>

          <li>
            <NavLink 
              to="/about"
              onClick={handleClick}
              className={({isActive}) => `side-list-item ${isActive ? 'active' : ''}`}
            >
              <img src={AboutIcon} alt='About icon'
                style={{ marginRight: '0.5rem' }}
                loading="lazy"
              />
              <span>About</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </>
  )
}