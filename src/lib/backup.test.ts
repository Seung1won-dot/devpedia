// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { buildBackup, importBackup, mergeStudy, parseBackup } from './backup'
import { loadSeen, saveSeen } from './seen'
import { loadStars } from './stars'
import { EMPTY_STUDY, loadStudy, saveStudy, type StudyState } from './study'

const study = (over: Partial<StudyState>): StudyState => ({ ...EMPTY_STUDY, ...over })

describe('backup', () => {
  beforeEach(() => localStorage.clear())

  it('내보낸 것을 다시 읽으면 같은 기록이다', () => {
    const s = study({ year: 2, review: { tcp: { box: 2, due: '2026-12-10' } }, checks: ['summer-1/C 복습'] })
    const back = parseBackup(JSON.stringify(buildBackup(s, ['tcp', 'udp'], ['tcp'])))
    expect(back?.study).toEqual(s)
    expect(back?.seen).toEqual(['tcp', 'udp'])
    expect(back?.stars).toEqual(['tcp'])
  })

  it('devpedia 백업이 아니면 받지 않는다', () => {
    expect(parseBackup('안녕')).toBeNull()
    expect(parseBackup('[]')).toBeNull()
    expect(parseBackup(JSON.stringify({ app: 'other', version: 1 }))).toBeNull()
    expect(parseBackup(JSON.stringify({ app: 'devpedia', version: 99 }))).toBeNull()
  })

  it('모양이 틀린 값은 버리고 나머지만 받는다', () => {
    const back = parseBackup(JSON.stringify({ app: 'devpedia', version: 1, study: { year: 9, review: { a: { box: 1, due: 'x' } } }, seen: ['a', 3], stars: 'no' }))
    expect(back?.study).toEqual(EMPTY_STUDY)
    expect(back?.seen).toEqual(['a'])
    expect(back?.stars).toEqual([])
  })

  it('합칠 때 더 많이 진행한 복습 일정을 따르고, 내 학년은 그대로 둔다', () => {
    const mine = study({ year: 3, review: { a: { box: 3, due: '2026-12-20' }, b: { box: 0, due: '2026-12-06' } }, checks: ['x'] })
    const theirs = study({ year: 1, review: { a: { box: 1, due: '2026-12-30' }, b: { box: 2, due: '2026-12-08' }, c: { box: 0, due: '2026-12-06' } }, checks: ['x', 'y'] })
    const m = mergeStudy(mine, theirs)
    expect(m.year).toBe(3)
    expect(m.review.a.box).toBe(3)
    expect(m.review.b).toEqual({ box: 2, due: '2026-12-08' })
    expect(m.review.c).toBeDefined()
    expect(m.checks).toEqual(['x', 'y'])
    expect(mergeStudy(study({}), theirs).year).toBe(1)
  })

  it('가져오면 지금 기록에 더해지고 지워지는 것은 없다', () => {
    saveStudy(study({ review: { a: { box: 1, due: '2026-12-08' } } }))
    saveSeen(new Set(['a']))
    const res = importBackup(buildBackup(study({ review: { b: { box: 0, due: '2026-12-06' } }, checks: ['k'] }), ['a', 'b'], ['b']))
    expect(res.added).toBe(4)
    expect(Object.keys(loadStudy().review).sort()).toEqual(['a', 'b'])
    expect([...loadSeen()].sort()).toEqual(['a', 'b'])
    expect([...loadStars()]).toEqual(['b'])
    expect(res.changed).toBe(true)
    const again = importBackup(buildBackup(loadStudy(), loadSeen(), loadStars()))
    expect(again.added).toBe(0)
    expect(again.changed).toBe(false)
  })

  it('새 카드가 없어도 복습 일정이 앞선 쪽으로 바뀌면 changed 다', () => {
    saveStudy(study({ review: { a: { box: 1, due: '2026-12-08' } } }))
    const res = importBackup(buildBackup(study({ review: { a: { box: 3, due: '2026-12-20' } } }), [], []))
    expect(res.added).toBe(0)
    expect(res.changed).toBe(true)
    expect(loadStudy().review.a).toEqual({ box: 3, due: '2026-12-20' })
  })

  it('비어 있던 학년이 채워져도 changed 다', () => {
    saveStudy(study({}))
    const res = importBackup(buildBackup(study({ year: 2 }), [], []))
    expect(res.added).toBe(0)
    expect(res.changed).toBe(true)
    expect(loadStudy().year).toBe(2)
  })
})
