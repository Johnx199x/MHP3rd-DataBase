import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMonsterData } from '../hooks/useMonsterData'
import { PageMeta } from '../Components/ui/PageMeta'
import CustomLoader from '../Components/ui/CustomLoader'
import './ComparePage.css'

const SITE_NAME = 'MHP3rd Database'

const formatList = (values) =>
  values && values.length > 0 ? values.join(', ') : 'None'

const formatDrops = (drops) => {
  if (!drops || drops.length === 0) return 'No drops listed'
  return drops
    .slice(0, 6)
    .map((row) => `${row[0]} (${row[1]}%)`)
    .join(', ')
}

const MonsterSelect = ({ label, value, monsters, onChange }) => (
  <label className='compare-select'>
    <span>{label}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      {monsters.map((monster) => (
        <option key={monster.slug} value={monster.slug}>
          {monster.name}
        </option>
      ))}
    </select>
  </label>
)

export default function ComparePage() {
  const { allMonsters, loading, error } = useMonsterData()
  const [searchParams, setSearchParams] = useSearchParams()

  const sortedMonsters = useMemo(
    () => [...allMonsters].sort((a, b) => a.name.localeCompare(b.name)),
    [allMonsters]
  )

  const fallbackA =
    sortedMonsters.find((monster) => monster.slug === 'tigrex')?.slug ||
    sortedMonsters[0]?.slug ||
    ''
  const fallbackB =
    sortedMonsters.find((monster) => monster.slug === 'nargacuga')?.slug ||
    sortedMonsters.find((monster) => monster.slug !== fallbackA)?.slug ||
    ''

  const slugA = searchParams.get('a') || fallbackA
  const slugB = searchParams.get('b') || fallbackB
  const left = sortedMonsters.find((monster) => monster.slug === slugA)
  const right = sortedMonsters.find((monster) => monster.slug === slugB)

  const updateSelection = (key, value) => {
    const next = new URLSearchParams(searchParams)
    next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  const swap = () => {
    const next = new URLSearchParams(searchParams)
    next.set('a', slugB)
    next.set('b', slugA)
    setSearchParams(next, { replace: true })
  }

  const meta = {
    title: `Compare monsters — ${SITE_NAME}`,
    description:
      'Compare two monsters from Monster Hunter Portable 3rd side by side: ' +
      'weaknesses, elements, ailments, danger and drop rates.',
    path: '/compare'
  }

  if (loading) return <CustomLoader />
  if (error) return <div>Error: {error}</div>

  const rows = [
    ['Type', (monster) => monster.type || '—'],
    ['Size', (monster) => (monster.isLarge ? 'Large' : 'Small')],
    ['Danger', (monster) => monster.danger || '—'],
    ['Element', (monster) => formatList(monster.element)],
    ['Weakness', (monster) => formatList(monster.weakness)],
    ['Ailments', (monster) => formatList(monster.ailments)],
    ['Low Rank drops', (monster) => formatDrops(monster.dropsLowRank)],
    ['High Rank drops', (monster) => formatDrops(monster.dropsHighRank)],
    [
      'Hunt tips',
      (monster) =>
        monster.huntTips
          ? `Prepare: ${monster.huntTips[0] || '—'} · Break: ${
              monster.huntTips[1] || '—'
            } · Sign: ${monster.huntTips[2] || '—'}`
          : 'No hunt tips'
    ]
  ]

  return (
    <div className='compare-page'>
      <PageMeta meta={meta} />

      <p className='compare-intro'>
        Pick two monsters to compare their hunt data side by side.
      </p>

      <div className='compare-controls'>
        <MonsterSelect
          label='First monster'
          value={slugA}
          monsters={sortedMonsters}
          onChange={(value) => updateSelection('a', value)}
        />
        <button type='button' className='filter-clear' onClick={swap}>
          Swap
        </button>
        <MonsterSelect
          label='Second monster'
          value={slugB}
          monsters={sortedMonsters}
          onChange={(value) => updateSelection('b', value)}
        />
      </div>

      {left && right ? (
        <div className='compare-table-wrap'>
          <table className='compare-table'>
            <caption className='compare-caption'>
              {left.name} vs {right.name}
            </caption>
            <thead>
              <tr>
                <th scope='col'>Field</th>
                <th scope='col'>
                  <Link to={`/monsters/${left.slug}`}>{left.name}</Link>
                </th>
                <th scope='col'>
                  <Link to={`/monsters/${right.slug}`}>{right.name}</Link>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, getValue]) => (
                <tr key={label}>
                  <th scope='row'>{label}</th>
                  <td>{getValue(left)}</td>
                  <td>{getValue(right)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className='compare-empty'>Select two monsters to compare.</p>
      )}
    </div>
  )
}
