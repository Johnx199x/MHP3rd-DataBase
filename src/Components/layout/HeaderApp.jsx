import { useState, useEffect, useCallback, useMemo } from 'react'
import { useLocation } from 'react-router-dom'

import './HeaderApp.css'
import { SearchInput } from '../ui/SearchInput'
import { ThemeContext } from '../../context/ThemeContext'
import { useSearchContext } from '../../context/SearchContext'
import { MoonIcon,SunIcon } from '../../Assets/icons/svgIcons'

export const HeaderApp = () => {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem('theme')
    if (stored === 'lightTheme' || stored === 'darkTheme') return stored
    // Sin preferencia guardada, sigue la del sistema (antes siempre claro).
    const prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    return prefersDark ? 'darkTheme' : 'lightTheme'
  })
  const [showSideMenu, setShowSideMenu] = useState(false)
  const { setSearchValue } = useSearchContext()

  // Usar useLocation para obtener la ruta actual
  const location = useLocation()

  useEffect(() => {
    // Al cambiar de sección se limpia la búsqueda de la página anterior; en
    // `/search` el texto vive en la query string y no se toca.
    if (location.pathname !== '/search') {
      setSearchValue('')
    }
  }, [location.pathname, setSearchValue])

  useEffect(() => {
    // theme useEffect: persiste la elección y sincroniza el color de barra
    // del navegador (meta theme-color) con el tema activo.
    localStorage.setItem('theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', theme === 'lightTheme' ? '#eceae3' : '#12161e')
    }
  }, [theme])

  useEffect(() => {
    //sideMenu useEffect
    const $sideMenu = document.querySelector('.side-menu');
    const $sideOverlay =document.querySelector(".sidebar-overlay");
    if ($sideMenu) {
      $sideMenu.classList.toggle('show', showSideMenu)
      $sideOverlay.classList.toggle('show', showSideMenu)
    }
  }, [showSideMenu])

  const handleThemeToggle = useCallback(() => {
    setTheme(prevTheme =>
      prevTheme === 'lightTheme' ? 'darkTheme' : 'lightTheme'
    )
  }, [])


  const getPageTitle = useMemo(() => {
    const titles = {
      '/': 'MHP3RD Data-Base',
      '/monsters': 'Monsters Database',
      '/quests': 'Quest Database',
      '/items': 'Items Database',
      '/locations': 'Locations Database',
      '/about': 'About Project',
      '/search': 'Search Database',
      '/compare': 'Compare Monsters',
      '/favorites': 'Favorites'
    }
    if (titles[location.pathname]) return titles[location.pathname]
    if (location.pathname.startsWith('/monsters/')) return 'Monsters Database'
    if (location.pathname.startsWith('/quests/')) return 'Quest Database'
    return 'MHP3RD Data-Base'
  }, [location.pathname])

  return (
    <header>
      <button
        name='Hamburguer-menu'
        className={`panel-btn hamburger hamburger--collapse ${
          showSideMenu ? 'is-active' : ''
        }`}
        type='button'
        onClick={() => setShowSideMenu(!showSideMenu)}
        aria-label='Open nav menu'
        aria-controls='side-menu'
        aria-expanded={showSideMenu}
      >
        <span className='hamburger-box'>
          <span className='hamburger-inner'></span>
        </span>
      </button>
      
      <h1 className="header-title">{getPageTitle}</h1>
      
      <SearchInput />
      
      <button
        name='Theme button'
        className='themeBtn'
        onClick={handleThemeToggle}
        aria-label={theme === 'lightTheme' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
      >
        {theme === "lightTheme" ? MoonIcon : SunIcon}
      </button>
      
      <ThemeContext theme={theme} />
    </header>
  )
}