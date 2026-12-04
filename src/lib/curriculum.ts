// 전공 로드맵을 화면에서 쓰기 좋게 다루는 순수 함수들.
import type { Course, CourseTrack, Curriculum, Term } from '../types'

export const EMPTY_CURRICULUM: Curriculum = { years: [], courses: [] }

export const TRACK_LABEL: Record<CourseTrack, string> = { foundation: '기초', core: '핵심', elective: '선택' }
export const TRACK_HINT: Record<CourseTrack, string> = {
  foundation: '전공을 시작하기 전에 깔아 두는 과목',
  core: '대부분의 학교에서 필수이거나 사실상 필수인 과목',
  elective: '관심 분야에 따라 골라 듣는 과목',
}

/** 과목에 나오는 카드 id (단원 순서대로) */
export function courseTermIds(course: Course): string[] {
  return course.units.flatMap((u) => u.terms)
}

/** 과목의 카드 중 실제로 있는 것만, 단원 순서대로 */
export function courseTerms(course: Course, byId: ReadonlyMap<string, Term>): Term[] {
  return courseTermIds(course)
    .map((id) => byId.get(id))
    .filter((t): t is Term => Boolean(t))
}

export interface Progress {
  done: number
  total: number
}

export function progressOf(ids: readonly string[], seen: ReadonlySet<string>): Progress {
  let done = 0
  for (const id of ids) if (seen.has(id)) done++
  return { done, total: ids.length }
}

export function percent(p: Progress): number {
  return p.total === 0 ? 0 : Math.round((p.done / p.total) * 100)
}

/** 아직 읽지 않은 첫 카드 — "이어서 읽기" 가 가리키는 곳. 다 읽었으면 null. */
export function nextUnseen(course: Course, seen: ReadonlySet<string>): string | null {
  return courseTermIds(course).find((id) => !seen.has(id)) ?? null
}

/** 이 과목을 선수 과목으로 삼는 과목들 (다음에 들을 과목) */
export function followUps(cur: Curriculum, courseId: string): Course[] {
  return cur.courses.filter((c) => c.prereq.includes(courseId))
}

/** 이 카드가 나오는 과목과 단원 */
export function coursesOfTerm(cur: Curriculum, termId: string): { course: Course; unit: string }[] {
  const out: { course: Course; unit: string }[] = []
  for (const course of cur.courses) {
    const unit = course.units.find((u) => u.terms.includes(termId))
    if (unit) out.push({ course, unit: unit.title })
  }
  return out
}

/** 과목 안에서 이 카드의 앞·뒤 카드 (단원을 넘어 이어진다) */
export function stepInCourse(course: Course, termId: string): { prev: string | null; next: string | null; index: number; total: number } {
  const ids = courseTermIds(course)
  const i = ids.indexOf(termId)
  return { prev: i > 0 ? ids[i - 1] : null, next: i >= 0 && i < ids.length - 1 ? ids[i + 1] : null, index: i, total: ids.length }
}
