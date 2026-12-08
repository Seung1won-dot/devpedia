import { describe, it, expect } from 'vitest'
import { SCOPE_ALL, SCOPE_REVIEW, SCOPE_STARRED, courseScope, initialScope, resolveScope, type ScopeSource } from './quizScope'
import { CATEGORIES, CURRICULUM, TERMS } from '../test/fixtures'
import { indexById } from './terms'

const byId = indexById(TERMS)
const SRC: ScopeSource = {
  terms: TERMS,
  stars: new Set(['port']),
  dueTerms: [byId.get('ssh')!],
  courses: CURRICULUM.courses,
  byId,
  categories: new Map(CATEGORIES.map((c) => [c.code, c])),
}
const ids = (scope: string) => resolveScope(scope, SRC).terms.map((t) => t.id)

describe('initialScope', () => {
  it('prefers review, then a course, then a category, then everything', () => {
    expect(initialScope({ review: true, course: 'x', code: 'ai' })).toBe(SCOPE_REVIEW)
    expect(initialScope({ course: 'x', code: 'ai' })).toBe(courseScope('x'))
    expect(initialScope({ code: 'ai' })).toBe('ai')
    expect(initialScope({})).toBe(SCOPE_ALL)
  })
})

describe('resolveScope', () => {
  it('names and fills the fixed scopes', () => {
    expect(resolveScope(SCOPE_ALL, SRC)).toEqual({ name: '전체 분야', terms: TERMS })
    expect(resolveScope(SCOPE_STARRED, SRC).name).toBe('별표한 용어')
    expect(ids(SCOPE_STARRED)).toEqual(['port'])
    expect(resolveScope(SCOPE_REVIEW, SRC).name).toBe('오늘 복습')
    expect(ids(SCOPE_REVIEW)).toEqual(['ssh'])
  })

  it('resolves a category by its code', () => {
    expect(resolveScope('ai', SRC).name).toBe('AI / ML / LLM')
    expect(ids('ai')).toEqual(['rag'])
  })

  it('resolves a course to its cards in unit order', () => {
    const course = CURRICULUM.courses[0]
    const found = resolveScope(courseScope(course.id), SRC)
    expect(found.name).toBe(course.name)
    expect(found.terms.map((t) => t.id)).toEqual(course.units.flatMap((u) => u.terms).filter((id) => byId.has(id)))
  })

  it('falls back to the raw value for an unknown scope', () => {
    expect(resolveScope(courseScope('nope'), SRC)).toEqual({ name: 'course:nope', terms: [] })
    expect(resolveScope('nope', SRC)).toEqual({ name: 'nope', terms: [] })
  })
})
