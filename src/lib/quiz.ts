// 랜덤 퀴즈: 한 줄 정의를 보고 맞는 용어를 고르는 4지선다. 화면(QuizPage)과 분리한 순수 함수라 난수만 바꿔 테스트한다.
import type { Term } from '../types'

export const QUIZ_SIZE = 10
export const OPTION_COUNT = 4

export interface QuizQuestion {
  /** 정답 용어. 문제로는 이 용어의 한 줄 정의를 보인다 */
  term: Term
  /** 보기 4개 (정답 포함, 섞인 순서) */
  options: Term[]
}

export type Rng = () => number

/** 용어 이름을 `/`·괄호·쉼표로 나눈 조각들 ("ps/kill(프로세스 관리 명령)" → ps, kill, 프로세스 관리 명령) */
function nameParts(name: string): string[] {
  return name
    .split(/[/()·,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
}

/** 정의 안에 자기 이름이나 별칭이 그대로 나오면 문제로 낼 수 없다 (답이 보인다). 오답 보기로는 쓸 수 있다. */
export function isAskable(t: Term): boolean {
  const def = t.definition.toLowerCase()
  if (!def.trim()) return false
  const names = [t.term, ...t.aliases].flatMap((n) => [n, ...nameParts(n)]).filter((n) => n.trim().length >= 2)
  return !names.some((n) => def.includes(n.trim().toLowerCase()))
}

/** Fisher–Yates. 원본은 바꾸지 않는다. */
export function shuffle<T>(list: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * 오답 보기 3개. 같은 분야에서 먼저 고르고(그래야 헷갈린다), 모자라면 다른 분야에서 채운다.
 * 이름이 같은 카드는 보기에 두 번 나오지 않게 뺀다.
 */
function pickDistractors(answer: Term, pool: readonly Term[], rng: Rng): Term[] {
  const seen = new Set([answer.term])
  const picked: Term[] = []
  const take = (candidates: Term[]) => {
    for (const t of shuffle(candidates, rng)) {
      if (picked.length >= OPTION_COUNT - 1) return
      if (t.id === answer.id || seen.has(t.term)) continue
      seen.add(t.term)
      picked.push(t)
    }
  }
  take(pool.filter((t) => t.category === answer.category))
  take(pool.filter((t) => t.category !== answer.category))
  return picked
}

/**
 * 문제 만들기.
 * @param scope 문제로 낼 용어 범위 (분야 하나, 별표한 용어 등)
 * @param pool  오답 보기를 고를 전체 용어
 * 보기 4개를 채울 수 없으면(전체 용어가 4개 미만) 빈 배열.
 */
export function makeQuiz(scope: readonly Term[], pool: readonly Term[], rng: Rng = Math.random, size = QUIZ_SIZE): QuizQuestion[] {
  const questions: QuizQuestion[] = []
  for (const term of shuffle(scope.filter(isAskable), rng)) {
    if (questions.length >= size) break
    const distractors = pickDistractors(term, pool, rng)
    if (distractors.length < OPTION_COUNT - 1) continue
    questions.push({ term, options: shuffle([term, ...distractors], rng) })
  }
  return questions
}

export interface CategoryScore {
  code: string
  correct: number
  total: number
}

/** 분야별 점수. 문제가 나온 순서대로 분야를 나열한다. */
export function scoreByCategory(questions: readonly QuizQuestion[], answers: readonly (string | undefined)[]): CategoryScore[] {
  const map = new Map<string, CategoryScore>()
  questions.forEach((q, i) => {
    if (answers[i] === undefined) return
    const row = map.get(q.term.category) ?? { code: q.term.category, correct: 0, total: 0 }
    row.total++
    if (answers[i] === q.term.id) row.correct++
    map.set(q.term.category, row)
  })
  return [...map.values()]
}
