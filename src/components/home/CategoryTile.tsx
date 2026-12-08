import type { ReactNode } from 'react'
import { m } from 'motion/react'
import type { Category, Term } from '../../types'
import { toHash } from '../../lib/route'
import { levelCounts, representative, LEVEL_LABEL, LEVELS } from '../../lib/terms'
import { canObserve, EASE_OUT } from '../../lib/motion'

function LevelMix({ counts, total }: { counts: Record<1 | 2 | 3, number>; total: number }) {
  const label = LEVELS.map((l) => `${LEVEL_LABEL[l]} ${counts[l]}`).join(', ')
  return (
    <span className="mix" role="img" aria-label={`난이도 비율: ${label}`} title={label}>
      {LEVELS.map((l) => (
        <span key={l} className={`mix__seg mix__seg--${l}`} style={{ flexGrow: counts[l] || 0, flexBasis: 0 }} />
      ))}
      {total === 0 && <span className="mix__seg" style={{ flexGrow: 1 }} />}
    </span>
  )
}

// 분야 타일: 그룹이 화면에 들어오면 타일이 순서대로 떠오른다 (그룹당 한 번)
const TILE = { hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } } }
const TILE_LIST = { hidden: {}, shown: { transition: { staggerChildren: 0.04 } } }

export function TileList({ children }: { children: ReactNode }) {
  const view = canObserve() ? { whileInView: 'shown', viewport: { once: true, margin: '0px 0px -10% 0px' } } : { animate: 'shown' }
  return (
    <m.ul className="catgrid" variants={TILE_LIST} initial="hidden" {...view}>
      {children}
    </m.ul>
  )
}

export function CategoryTile({ cat, terms }: { cat: Category; terms: Term[] }) {
  const counts = levelCounts(terms)
  const reps = representative(terms, 3)
  return (
    <m.li className="cattile" variants={TILE}>
      <a className="cattile__link" href={toHash({ kind: 'category', code: cat.code })}>
        <span className="cattile__name">{cat.name}</span>
      </a>
      <span className="cattile__count">{terms.length}</span>
      <LevelMix counts={counts} total={terms.length} />
      <p className="cattile__reps">{reps.map((t) => t.term).join(' · ')}</p>
    </m.li>
  )
}
