// 내 공부 기록(복습 일정 · 준비 체크 · 읽은 카드 · 별표)을 파일로 내보내고 다른 기기에서 합친다.
// 기록이 브라우저 한 곳에만 있어서, 기기를 바꾸거나 저장소를 지우면 사라지는 것을 막는다.
import { loadSeen, saveSeen } from './seen'
import { loadStars, saveStars } from './stars'
import { loadStudy, parseStudy, saveStudy, type StudyState } from './study'

export const BACKUP_VERSION = 1

export interface Backup {
  app: 'devpedia'
  version: number
  exportedAt: string
  study: StudyState
  seen: string[]
  stars: string[]
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [])

export function buildBackup(study: StudyState, seen: Iterable<string>, stars: Iterable<string>, now: Date = new Date()): Backup {
  return { app: 'devpedia', version: BACKUP_VERSION, exportedAt: now.toISOString(), study, seen: [...seen], stars: [...stars] }
}

/** 파일 내용을 믿지 않고 모양을 확인한다. devpedia 백업이 아니면 null. */
export function parseBackup(text: string): Backup | null {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (o.app !== 'devpedia' || typeof o.version !== 'number' || o.version > BACKUP_VERSION) return null
  return {
    app: 'devpedia',
    version: o.version,
    exportedAt: typeof o.exportedAt === 'string' ? o.exportedAt : '',
    study: parseStudy(o.study),
    seen: strings(o.seen),
    stars: strings(o.stars),
  }
}

/**
 * 두 기기의 기록을 합친다. 어느 쪽 기록도 지우지 않는다.
 * 같은 카드의 복습 일정은 더 많이 진행한 쪽(상자 번호가 큰 쪽, 같으면 날짜가 늦은 쪽)을 따른다.
 */
export function mergeStudy(mine: StudyState, theirs: StudyState): StudyState {
  const review = { ...mine.review }
  for (const [id, e] of Object.entries(theirs.review)) {
    const cur = review[id]
    if (!cur || e.box > cur.box || (e.box === cur.box && e.due > cur.due)) review[id] = e
  }
  return { year: mine.year ?? theirs.year, review, checks: [...new Set([...mine.checks, ...theirs.checks])] }
}

export interface ImportResult {
  /** 새로 들어온 복습 카드 · 읽은 카드 · 별표 · 체크 수 */
  added: number
  /**
   * 저장된 기록이 하나라도 달라졌는지. 새 항목이 없어도(added 0) 같은 카드의 복습 일정이
   * 더 진행된 쪽으로 바뀌거나 학년이 채워지면 true 다. 화면을 다시 읽을지는 이 값으로 정한다.
   */
  changed: boolean
}

/** 백업을 지금 기록에 합쳐 저장한다. 화면 상태는 호출한 쪽에서 새로 읽어야 한다. */
export function importBackup(backup: Backup): ImportResult {
  const study = loadStudy()
  const seen = loadSeen()
  const stars = loadStars()
  const merged = mergeStudy(study, backup.study)
  const nextSeen = new Set([...seen, ...backup.seen])
  const nextStars = new Set([...stars, ...backup.stars])
  const added =
    Object.keys(merged.review).length -
    Object.keys(study.review).length +
    (merged.checks.length - study.checks.length) +
    (nextSeen.size - seen.size) +
    (nextStars.size - stars.size)
  const reviewMoved = Object.entries(merged.review).some(([id, e]) => {
    const cur = study.review[id]
    return !cur || cur.box !== e.box || cur.due !== e.due
  })
  const changed = added > 0 || reviewMoved || merged.year !== study.year
  saveStudy(merged)
  saveSeen(nextSeen)
  saveStars(nextStars)
  return { added, changed }
}

export function backupFileName(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `devpedia-기록-${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}.json`
}
