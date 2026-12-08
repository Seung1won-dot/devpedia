import { describe, it, expect } from 'vitest'
import type { PrepStage } from '../types'
import { EMPTY_STUDY, INTERVALS, MAX_BOX, addDays, checkKey, dayKey, daysBetween, dueIds, enqueue, grade, nextDue, parseStudy, stageFor, stageProgress, toggleCheck, whenLabel } from './study'

const T = '2026-12-04'

describe('dates', () => {
  it('builds a local day key and adds days across month and year ends', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(daysBetween('2026-12-04', '2026-12-11')).toBe(7)
    expect(daysBetween('2026-12-04', '2026-12-01')).toBe(-3)
  })

  it('says how far away a day is', () => {
    expect(whenLabel(1)).toBe('내일')
    expect(whenLabel(3)).toBe('3일 뒤')
  })
})

describe('review schedule', () => {
  it('moves a card up one box per correct answer and back to the start on a miss', () => {
    let s = grade(EMPTY_STUDY, 'ssh', true, T)
    expect(s.review.ssh).toEqual({ box: 1, due: addDays(T, INTERVALS[1]) })
    s = grade(s, 'ssh', true, T)
    expect(s.review.ssh).toEqual({ box: 2, due: addDays(T, INTERVALS[2]) })
    s = grade(s, 'ssh', false, T)
    expect(s.review.ssh).toEqual({ box: 0, due: addDays(T, 1) })
  })

  it('stops at the last box', () => {
    let s = EMPTY_STUDY
    for (let i = 0; i < 10; i++) s = grade(s, 'ssh', true, T)
    expect(s.review.ssh).toEqual({ box: MAX_BOX, due: addDays(T, INTERVALS[MAX_BOX]) })
  })

  it('queues a read card for tomorrow but never resets an existing schedule', () => {
    const s = enqueue(EMPTY_STUDY, 'port', T)
    expect(s.review.port).toEqual({ box: 0, due: addDays(T, 1) })
    const graded = grade(s, 'port', true, T)
    expect(enqueue(graded, 'port', T)).toBe(graded)
  })

  it('lists cards due today or earlier, most overdue first', () => {
    const s = { ...EMPTY_STUDY, review: { b: { box: 0, due: T }, a: { box: 0, due: T }, old: { box: 2, due: '2026-11-01' }, later: { box: 1, due: '2026-12-09' } } }
    expect(dueIds(s, T)).toEqual(['old', 'a', 'b'])
    expect(nextDue(s, T)).toBe('2026-12-09')
    expect(nextDue(EMPTY_STUDY, T)).toBeNull()
  })
})

describe('parseStudy', () => {
  it('keeps valid data and drops anything malformed', () => {
    const s = parseStudy({ year: 2, review: { ok: { box: 9, due: '2026-12-01' }, bad: { box: 1, due: 'soon' }, nul: null }, checks: ['a', 'a', 3] })
    expect(s).toEqual({ year: 2, review: { ok: { box: MAX_BOX, due: '2026-12-01' } }, checks: ['a'] })
    expect(parseStudy('nope')).toEqual(EMPTY_STUDY)
    expect(parseStudy({ year: 7 }).year).toBeNull()
  })
})

describe('prep checklist', () => {
  const stage = (id: string, year: 1 | 2 | 3 | 4, slot: 'before' | 'summer'): PrepStage => ({
    id, year, slot, when: id, title: id, summary: '', items: [{ title: '하나', detail: '', courses: [], terms: [] }, { title: '둘', detail: '', courses: [], terms: [] }],
  })
  const prep = [stage('b1', 1, 'before'), stage('s1', 1, 'summer'), stage('b2', 2, 'before'), stage('s2', 2, 'summer'), stage('b4', 4, 'before'), stage('s4', 4, 'summer')]

  it('toggles items and counts them per stage', () => {
    let s = toggleCheck(EMPTY_STUDY, checkKey('s1', '하나'))
    expect(stageProgress(prep[1], s.checks)).toEqual({ done: 1, total: 2 })
    expect(stageProgress(prep[0], s.checks)).toEqual({ done: 0, total: 2 })
    s = toggleCheck(s, checkKey('s1', '하나'))
    expect(s.checks).toEqual([])
  })

  it('picks the break that comes next for my year and month', () => {
    expect(stageFor(prep, null, 5)).toBeNull()
    expect(stageFor(prep, 0, 1)?.id).toBe('b1')
    expect(stageFor(prep, 1, 4)?.id).toBe('s1') // 1학기 → 여름방학
    expect(stageFor(prep, 1, 8)?.id).toBe('s1')
    expect(stageFor(prep, 1, 11)?.id).toBe('b2') // 2학기 → 겨울방학
    expect(stageFor(prep, 1, 2)?.id).toBe('b2')
    expect(stageFor(prep, 4, 12)?.id).toBe('s4') // 4학년 2학기는 졸업 전 준비
    expect(stageFor(prep, 3, 5)).toBeNull() // 그 시기 가이드가 없으면 없음
  })
})
