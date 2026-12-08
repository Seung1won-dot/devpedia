// 퀴즈 범위: 전체 · 별표 · 오늘 복습 · 과목 · 분야 가운데 하나. <select> 의 값 한 줄로 다룬다.
import type { Category, Course, Term } from '../types'
import { courseTerms } from './curriculum'

export const SCOPE_ALL = 'all'
export const SCOPE_STARRED = 'starred'
export const SCOPE_REVIEW = 'review'
/** 과목 범위는 분야 코드와 겹치지 않게 접두어를 붙인다 */
const COURSE_PREFIX = 'course:'

export const courseScope = (courseId: string) => COURSE_PREFIX + courseId

/** 주소(#/quiz/review · #/quiz/course/<id> · #/quiz/<code>)로 들어왔을 때 미리 골라 둘 범위 */
export function initialScope({ review, course, code }: { review?: boolean; course?: string; code?: string }): string {
  if (review) return SCOPE_REVIEW
  if (course) return courseScope(course)
  return code ?? SCOPE_ALL
}

export interface ScopeSource {
  terms: Term[]
  stars: ReadonlySet<string>
  /** 오늘 복습할 카드 */
  dueTerms: Term[]
  courses: readonly Course[]
  byId: ReadonlyMap<string, Term>
  categories: ReadonlyMap<string, Category>
}

/** 고른 범위의 이름과 그 안의 용어 */
export function resolveScope(scope: string, src: ScopeSource): { name: string; terms: Term[] } {
  if (scope === SCOPE_ALL) return { name: '전체 분야', terms: src.terms }
  if (scope === SCOPE_STARRED) return { name: '별표한 용어', terms: src.terms.filter((t) => src.stars.has(t.id)) }
  if (scope === SCOPE_REVIEW) return { name: '오늘 복습', terms: src.dueTerms }
  if (scope.startsWith(COURSE_PREFIX)) {
    const course = src.courses.find((c) => c.id === scope.slice(COURSE_PREFIX.length))
    return { name: course?.name ?? scope, terms: course ? courseTerms(course, src.byId) : [] }
  }
  return { name: src.categories.get(scope)?.name ?? scope, terms: src.terms.filter((t) => t.category === scope) }
}
