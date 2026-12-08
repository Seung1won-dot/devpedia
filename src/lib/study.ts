// 내 공부 상태: 복습 일정(간격 반복) · 방학 준비 체크 · 내 학년. 이 기기의 브라우저에만 저장한다.
// 화면과 분리한 순수 함수라 날짜만 바꿔 테스트한다.
import type { PrepStage } from '../types'

export const STUDY_KEY = 'devpedia:study'

/** 상자 번호 → 다음 복습까지 날 수. 맞히면 한 칸 올라가고, 틀리면 0번으로 돌아간다 (라이트너 방식). */
export const INTERVALS = [1, 3, 7, 14, 30] as const
export const MAX_BOX = INTERVALS.length - 1

export interface ReviewEntry {
  box: number
  /** 다음 복습 날짜 (YYYY-MM-DD, 기기 시간대) */
  due: string
}

/** 0 은 입학 전, null 은 아직 고르지 않음 */
export type MyYear = 0 | 1 | 2 | 3 | 4 | null

export interface StudyState {
  year: MyYear
  review: Record<string, ReviewEntry>
  /** 끝낸 방학 준비 항목 (checkKey) */
  checks: string[]
}

export const EMPTY_STUDY: StudyState = { year: null, review: {}, checks: [] }

const pad = (n: number) => String(n).padStart(2, '0')

/** 기기 시간대 기준 날짜 키. 문자열 비교가 곧 날짜 비교다. */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}

/** 두 날짜 키 사이의 날 수 (b - a) */
export function daysBetween(a: string, b: string): number {
  const at = (k: string) => {
    const [y, m, d] = k.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((at(b) - at(a)) / 86_400_000)
}

/** 며칠 뒤인지를 말로 */
export function whenLabel(days: number): string {
  return days <= 1 ? '내일' : `${days}일 뒤`
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

/** 저장된 값을 믿지 않고 모양을 확인한다 (손으로 고쳤거나 예전 버전일 수 있다) */
export function parseStudy(raw: unknown): StudyState {
  if (!raw || typeof raw !== 'object') return EMPTY_STUDY
  const o = raw as Record<string, unknown>
  const year = [0, 1, 2, 3, 4].includes(o.year as number) ? (o.year as MyYear) : null
  const review: Record<string, ReviewEntry> = {}
  if (o.review && typeof o.review === 'object') {
    for (const [id, v] of Object.entries(o.review as Record<string, unknown>)) {
      const e = v as Partial<ReviewEntry> | null
      if (!e || typeof e.due !== 'string' || !DAY_RE.test(e.due)) continue
      const box = Number.isInteger(e.box) ? Math.min(Math.max(e.box as number, 0), MAX_BOX) : 0
      review[id] = { box, due: e.due }
    }
  }
  const checks = Array.isArray(o.checks) ? [...new Set(o.checks.filter((x): x is string => typeof x === 'string'))] : []
  return { year, review, checks }
}

export function loadStudy(): StudyState {
  try {
    const raw = localStorage.getItem(STUDY_KEY)
    return raw ? parseStudy(JSON.parse(raw)) : EMPTY_STUDY
  } catch {
    return EMPTY_STUDY
  }
}

export function saveStudy(state: StudyState): void {
  try {
    localStorage.setItem(STUDY_KEY, JSON.stringify(state))
  } catch {
    /* 저장 불가 환경 — 메모리 상태만 유지 */
  }
}

/** 퀴즈에서 답한 결과를 반영한다. 처음 맞힌 카드는 1번 상자(3일 뒤)에서 시작한다. */
export function grade(state: StudyState, id: string, correct: boolean, today: string): StudyState {
  const prev = state.review[id]
  const box = correct ? Math.min((prev?.box ?? 0) + 1, MAX_BOX) : 0
  return { ...state, review: { ...state.review, [id]: { box, due: addDays(today, INTERVALS[box]) } } }
}

/** 카드를 읽으면 다음 날 복습 목록에 올린다. 이미 일정이 있으면 건드리지 않는다. */
export function enqueue(state: StudyState, id: string, today: string): StudyState {
  if (state.review[id]) return state
  return { ...state, review: { ...state.review, [id]: { box: 0, due: addDays(today, INTERVALS[0]) } } }
}

/** 오늘까지 복습할 카드 id — 오래 밀린 것부터 */
export function dueIds(state: StudyState, today: string): string[] {
  return Object.entries(state.review)
    .filter(([, e]) => e.due <= today)
    .sort(([a, ea], [b, eb]) => (ea.due === eb.due ? a.localeCompare(b) : ea.due < eb.due ? -1 : 1))
    .map(([id]) => id)
}

/** 가장 가까운 다음 복습 날짜 (오늘 것이 없을 때 "언제 다시 오면 되는지") */
export function nextDue(state: StudyState, today: string): string | null {
  let best: string | null = null
  for (const e of Object.values(state.review)) if (e.due > today && (best === null || e.due < best)) best = e.due
  return best
}

export const checkKey = (stageId: string, itemTitle: string) => `${stageId}/${itemTitle}`

export function toggleCheck(state: StudyState, key: string): StudyState {
  const has = state.checks.includes(key)
  return { ...state, checks: has ? state.checks.filter((k) => k !== key) : [...state.checks, key] }
}

export function stageProgress(stage: PrepStage, checks: readonly string[]): { done: number; total: number } {
  const set = new Set(checks)
  return { done: stage.items.filter((i) => set.has(checkKey(stage.id, i.title))).length, total: stage.items.length }
}

/**
 * 내 학년과 달(1~12)로 "지금 챙길 방학 준비"를 고른다.
 * 3~8월은 그 학년의 여름방학, 9~2월은 다음 학년으로 올라가기 전 겨울 준비. 4학년 2학기는 졸업 전 준비를 그대로 둔다.
 */
export function stageFor(prep: readonly PrepStage[], year: MyYear, month: number): PrepStage | null {
  if (year === null) return null
  const find = (y: number, slot: PrepStage['slot']) => prep.find((s) => s.year === y && s.slot === slot) ?? null
  if (year === 0) return find(1, 'before')
  if (month >= 3 && month <= 8) return find(year, 'summer')
  return year >= 4 ? find(4, 'summer') : find(year + 1, 'before')
}
