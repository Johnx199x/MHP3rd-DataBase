import { useMemo } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useMonsterData } from '../hooks/useMonsterData'
import { MonstersDescription } from '../Components/monster/MonsterDesc'
import { DangerRating } from '../Components/monster/DangerRating'
import { PageMeta } from '../Components/ui/PageMeta'
import CustomLoader from '../Components/ui/CustomLoader'
import './MonsterDetailPage.css'

const SITE_NAME = 'MHP3rd Database'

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

  const monster = useMemo(
    () => allMonsters.find((m) => m.slug === slug),
    [allMonsters, slug]
  )

  if (loading) return <CustomLoader />
  if (error) return <div>Error: {error}</div>
  if (!monster) return <Navigate to='/monsters' replace />

  const elementText = monster.element?.length
    ? monster.element.join(', ').toLowerCase()
    : 'no element'

  const meta = {
    title: `${monster.name} — ${SITE_NAME}`,
    description:
      `${monster.name} (${monster.type}) in Monster Hunter Portable 3rd: ` +
      `danger rating, ${elementText}, weaknesses, ailments, breakable parts, ` +
      `drop rates and hunt tips.`,
    path: `/monsters/${monster.slug}`
  }

  return (
    <div className='monster-detail'>
      <PageMeta meta={meta} />

      <nav className='monster-breadcrumb' aria-label='Breadcrumb'>
        <Link to='/monsters'>Monsters</Link>
        <span aria-hidden='true'>/</span>
        <span aria-current='page'>{monster.name}</span>
      </nav>

      <header className='monster-detail-plate'>
        <img
          className='monster-detail-icon'
          src={monster.image}
          alt={`${monster.name} icon`}
          loading='lazy'
        />
        <div className='monster-detail-head'>
          {/* `h1` vive en el header global: aquí es `h2` (jerarquía). */}
          <h2 className='monster-detail-name'>{monster.name}</h2>
          <p className='monster-detail-meta'>
            <span>{monster.type}</span>
            <span className='monster-detail-sep' aria-hidden='true'>·</span>
            <span>{monster.isLarge ? 'Large monster' : 'Small monster'}</span>
            <span className='monster-detail-sep' aria-hidden='true'>·</span>
            <DangerRating danger={monster.danger} />
          </p>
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
