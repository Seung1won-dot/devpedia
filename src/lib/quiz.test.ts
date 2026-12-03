import { describe, it, expect } from 'vitest'
import { isAskable, makeQuiz, scoreByCategory, shuffle, OPTION_COUNT } from './quiz'
import { TERMS, makeTerm } from '../test/fixtures'

/** 테스트용 고정 난수 (mulberry32) */
function seeded(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('isAskable', () => {
  it('rejects definitions that give the answer away', () => {
    expect(isAskable(makeTerm({ id: 'a', term: '스레드', definition: '한 프로세스 안의 실행 흐름.' }))).toBe(true)
    expect(isAskable(makeTerm({ id: 'b', term: '프로세스', definition: '실행 중인 프로세스 하나.' }))).toBe(false)
    expect(isAskable(makeTerm({ id: 'c', term: '포트', aliases: ['Port'], definition: 'A port number.' }))).toBe(false)
    expect(isAskable(makeTerm({ id: 'd', term: 'sudo/root', definition: '관리자 계정(root) 권한을 빌려 쓰는 명령.' }))).toBe(false)
    expect(isAskable(makeTerm({ id: 'e', term: '빈칸', definition: '  ' }))).toBe(false)
  })
})

describe('shuffle', () => {
  it('keeps every item and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5]
    const out = shuffle(input, seeded(1))
    expect([...out].sort()).toEqual(input)
    expect(input).toEqual([1, 2, 3, 4, 5])
  })
})

describe('makeQuiz', () => {
  it('gives every question four distinct options including the answer', () => {
    const quiz = makeQuiz(TERMS, TERMS, seeded(7))
    expect(quiz).toHaveLength(TERMS.length)
    for (const q of quiz) {
      expect(q.options).toHaveLength(OPTION_COUNT)
      expect(new Set(q.options.map((o) => o.id)).size).toBe(OPTION_COUNT)
      expect(q.options.some((o) => o.id === q.term.id)).toBe(true)
    }
    expect(new Set(quiz.map((q) => q.term.id)).size).toBe(quiz.length)
  })

  it('asks only from the scope but draws wrong options from the whole pool', () => {
    const scope = TERMS.filter((t) => t.category === 'ai')
    const quiz = makeQuiz(scope, TERMS, seeded(3))
    expect(quiz.map((q) => q.term.id)).toEqual(['rag'])
    expect(quiz[0].options).toHaveLength(OPTION_COUNT)
  })

  it('prefers wrong options from the same category', () => {
    const extra = ['a', 'b', 'c', 'd'].map((id) => makeTerm({ id: `infra-${id}`, category: 'infra' }))
    const quiz = makeQuiz([TERMS[0]], [...TERMS, ...extra], seeded(11))
    expect(quiz[0].options.every((o) => o.category === 'infra')).toBe(true)
  })

  it('respects the size limit and skips unaskable terms', () => {
    const many = Array.from({ length: 30 }, (_, i) => makeTerm({ id: `t${i}`, term: `용어${i}`, definition: `설명 ${i}번.` }))
    const leaky = makeTerm({ id: 'leak', term: '누설', definition: '누설되는 정의.' })
    const quiz = makeQuiz([...many, leaky], [...many, leaky], seeded(5), 10)
    expect(quiz).toHaveLength(10)
    expect(quiz.some((q) => q.term.id === 'leak')).toBe(false)
  })

  it('returns nothing when four options cannot be filled', () => {
    expect(makeQuiz(TERMS.slice(0, 3), TERMS.slice(0, 3), seeded(1))).toEqual([])
  })

  it('never shows two options with the same name', () => {
    const twin = makeTerm({ id: 'ssh-2', term: 'SSH', category: 'infra' })
    const quiz = makeQuiz([TERMS[0]], [...TERMS, twin], seeded(2))
    const names = quiz[0].options.map((o) => o.term)
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('scoreByCategory', () => {
  it('counts answered questions per category', () => {
    const quiz = makeQuiz(TERMS, TERMS, seeded(9))
    const answers = quiz.map((q) => (q.term.category === 'infra' ? q.term.id : 'wrong'))
    const rows = scoreByCategory(quiz, answers)
    expect(rows.find((r) => r.code === 'infra')).toEqual({ code: 'infra', correct: 2, total: 2 })
    expect(rows.find((r) => r.code === 'network')).toEqual({ code: 'network', correct: 0, total: 1 })
    expect(scoreByCategory(quiz, [])).toEqual([])
  })
})
