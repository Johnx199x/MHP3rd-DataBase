import { useEffect, useMemo, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useMonsterData } from '../hooks/useMonsterData'
import { getMonsterImage } from '../utils/imageHelper'
import { MonstersDescription } from '../Components/monster/MonsterDesc'
import { DangerRating } from '../Components/monster/DangerRating'
import { PageMeta } from '../Components/ui/PageMeta'
import { buildMonsterMeta } from '../utils/seo'
import { useFavorites } from '../context/FavoritesContext'
import { HeartIcon } from '../Assets/icons/svgIcons'
import CustomLoader from '../Components/ui/CustomLoader'
import './MonsterDetailPage.css'

/**
 * Ficha individual de un monstruo: `/monsters/agnaktor`.
 *
 * Reutiliza `MonstersDescription` (mismos campos que en la lista) pero como
 * página completa, con migas y metadatos propios: cada monstruo es una URL
 * compartible e indexable.
 */
export default function MonsterDetailPage () {
  const { slug } = useParams()
  const { allMonsters, loading, error } = useMonsterData()
  const { isMonsterFavorite, toggleMonster } = useFavorites()

  const monster = useMemo(
    () => allMonsters.find((m) => m.slug === slug),
    [allMonsters, slug]
  )
  const meta = useMemo(
    () => (monster ? buildMonsterMeta(monster) : null),
    [monster]
  )
  const [iconSrc, setIconSrc] = useState(null)

  useEffect(() => {
    if (!monster?.image) return
    let active = true
    getMonsterImage(monster.image).then((src) => {
      if (active) setIconSrc(src)
    })
    return () => {
      active = false
    }
  }, [monster?.image])

  if (loading) return <CustomLoader />
  if (error) return <div>Error: {error}</div>
  if (!monster) return <Navigate to='/monsters' replace />

  return (
    <div className='detail-page'>
      <PageMeta meta={meta} />

      <nav className='detail-breadcrumb' aria-label='Breadcrumb'>
        <Link to='/monsters'>Monsters</Link>
        <span aria-hidden='true'>/</span>
        <span aria-current='page'>{monster.name}</span>
      </nav>

      <header className='detail-plate'>
        {iconSrc && (
          <img
            className='monster-detail-icon'
            src={iconSrc}
            alt={`${monster.name} icon`}
            width='96'
            height='96'
          />
        )}
        <div className='detail-head'>
          {/* `h1` vive en el header global: aquí es `h2` (jerarquía). */}
          <h2 className='detail-name'>{monster.name}</h2>
          <p className='detail-meta'>
            <span>{monster.type}</span>
            <span className='detail-sep' aria-hidden='true'>·</span>
            <span>{monster.isLarge ? 'Large monster' : 'Small monster'}</span>
            <span className='detail-sep' aria-hidden='true'>·</span>
            <DangerRating danger={monster.danger} />
          </p>
          <button
            type='button'
            className={`favorite-toggle${
              isMonsterFavorite(monster.slug) ? ' is-active' : ''
            }`}
            aria-pressed={isMonsterFavorite(monster.slug)}
            onClick={() => toggleMonster(monster.slug)}
          >
            {HeartIcon}
            <span>
              {isMonsterFavorite(monster.slug)
                ? 'Saved to favorites'
                : 'Save favorite'}
            </span>
          </button>
        </div>
      </header>

      <MonstersDescription
        name={monster.name}
        info={monster.info}
        type={monster.type}
        danger={monster.danger}
        element={monster.element}
        weakness={monster.weakness}
        ailments={monster.ailments}
        huntTips={monster.huntTips}
        dropsLowRank={monster.dropsLowRank}
        dropsHighRank={monster.dropsHighRank}
        isLarge={monster.isLarge}
      />
    </div>
  )
}
