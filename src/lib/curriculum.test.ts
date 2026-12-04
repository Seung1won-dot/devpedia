import { describe, it, expect } from 'vitest'
import { courseTermIds, courseTerms, coursesOfTerm, followUps, nextUnseen, percent, progressOf, stepInCourse } from './curriculum'
import { CURRICULUM, TERMS } from '../test/fixtures'
import { indexById } from './terms'

const [basics, ops] = CURRICULUM.courses

describe('curriculum helpers', () => {
  it('lists a course\'s cards in unit order and skips missing ones', () => {
    expect(courseTermIds(ops)).toEqual(['ssh', 'port', 'reverse-proxy'])
    const byId = indexById(TERMS.filter((t) => t.id !== 'port'))
    expect(courseTerms(ops, byId).map((t) => t.id)).toEqual(['ssh', 'reverse-proxy'])
  })

  it('counts progress and finds where to resume', () => {
    const seen = new Set(['ssh'])
    expect(progressOf(courseTermIds(ops), seen)).toEqual({ done: 1, total: 3 })
    expect(percent({ done: 1, total: 3 })).toBe(33)
    expect(percent({ done: 0, total: 0 })).toBe(0)
    expect(nextUnseen(ops, seen)).toBe('port')
    expect(nextUnseen(ops, new Set(['ssh', 'port', 'reverse-proxy']))).toBeNull()
  })

  it('links courses forward through prerequisites', () => {
    expect(followUps(CURRICULUM, basics.id).map((c) => c.id)).toEqual(['server-ops'])
    expect(followUps(CURRICULUM, ops.id)).toEqual([])
  })

  it('finds the courses and unit a card belongs to, and its neighbours', () => {
    expect(coursesOfTerm(CURRICULUM, 'port').map((x) => [x.course.id, x.unit])).toEqual([
      ['net-basics', '주소'],
      ['server-ops', '원격 접속'],
    ])
    expect(coursesOfTerm(CURRICULUM, 'rag')).toEqual([])
    expect(stepInCourse(ops, 'port')).toEqual({ prev: 'ssh', next: 'reverse-proxy', index: 1, total: 3 })
    expect(stepInCourse(ops, 'reverse-proxy').next).toBeNull()
  })
})
