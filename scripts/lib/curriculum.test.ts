import { describe, it, expect } from 'vitest'
import { validateCurriculum, UNIT_MAX_TERMS } from './curriculum'

const IDS = new Set(['a', 'b', 'c'])
const base = `
years:
  - { year: 1, title: 기초, summary: 첫 해 }
  - { year: 2, title: 뼈대, summary: 둘째 해 }
courses:
  - id: intro
    year: 1
    track: foundation
    name: 개론
    summary: 요약
    why: 이유
    units:
      - { title: 하나, goal: 목표, terms: [a, b] }
  - id: next
    year: 2
    track: core
    name: 다음
    aka: [다른 이름]
    summary: 요약
    why: 이유
    prereq: [intro]
    units:
      - { title: 둘, goal: 목표, terms: [c] }
`
const errors = (src: string, ids = IDS) => validateCurriculum(src, ids).issues.filter((i) => i.level === 'error').map((i) => i.message)

describe('validateCurriculum', () => {
  it('accepts a well-formed curriculum and fills defaults', () => {
    const r = validateCurriculum(base, IDS)
    expect(r.issues).toEqual([])
    expect(r.curriculum?.courses.map((c) => c.id)).toEqual(['intro', 'next'])
    expect(r.curriculum?.courses[0]).toMatchObject({ aka: [], prereq: [] })
  })

  it('rejects cards that do not exist', () => {
    const msgs = errors(base, new Set(['a', 'b']))
    expect(msgs).toHaveLength(1)
    expect(msgs[0]).toContain('"c"')
    expect(validateCurriculum(base, new Set(['a', 'b'])).curriculum).toBeNull()
  })

  it('rejects unknown, self and later-year prerequisites', () => {
    expect(errors(base.replace('prereq: [intro]', 'prereq: [nope]'))[0]).toContain('선수 과목 "nope"')
    expect(errors(base.replace('prereq: [intro]', 'prereq: [next]'))[0]).toContain('자기 자신')
    const swapped = base.replace('id: intro\n    year: 1', 'id: intro\n    year: 2').replace('id: next\n    year: 2', 'id: next\n    year: 1')
    expect(errors(swapped)[0]).toContain('더 높은 학년')
  })

  it('rejects duplicate course ids and a card repeated inside one course', () => {
    expect(errors(base.replace('id: next', 'id: intro').replace('prereq: [intro]', 'prereq: []'))).toContain('과목 id 중복')
    expect(errors(base.replace('terms: [a, b]', 'terms: [a, a]'))[0]).toContain('두 번')
  })

  it('rejects a year without a description, unknown keys and broken YAML', () => {
    expect(errors(base.replace('  - { year: 2, title: 뼈대, summary: 둘째 해 }\n', ''))[0]).toContain('2학년 설명이 없음')
    expect(errors(base.replace('name: 개론', 'name: 개론\n    credits: 3')).length).toBeGreaterThan(0)
    expect(errors('years: [')[0]).toContain('YAML')
  })

  it('warns when a unit is too long to read in one go', () => {
    const many = Array.from({ length: UNIT_MAX_TERMS + 1 }, (_, i) => `t${i}`)
    const r = validateCurriculum(base.replace('terms: [c]', `terms: [${many.join(', ')}]`), new Set([...IDS, ...many]))
    expect(r.issues.map((i) => i.level)).toEqual(['warn'])
    expect(r.curriculum).not.toBeNull()
  })
})
