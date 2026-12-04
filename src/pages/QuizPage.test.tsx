// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { QuizPage } from './QuizPage'
import { IDLE_STUDY } from '../hooks/useStudy'
import type { PageContext } from '../App'
import { TERMS, CATEGORIES, BODY_MAP, BUNDLE } from '../test/fixtures'
import { indexById } from '../lib/terms'
import { createSearch } from '../lib/search'

function ctxWith(over: Partial<PageContext> = {}): PageContext {
  return {
    data: {
      state: 'ready',
      bundle: BUNDLE,
      byId: indexById(TERMS),
      categories: new Map(CATEGORIES.map((c) => [c.code, c])),
      search: createSearch(TERMS),
      bodies: BODY_MAP,
      bodiesError: null,
      requestBodies: vi.fn(),
    },
    route: { kind: 'quiz' },
    navigate: vi.fn(),
    stars: new Set(),
    seen: new Set(),
    study: IDLE_STUDY,
    toggleStar: vi.fn(),
    recentTerms: [],
    openSearch: vi.fn(),
    ...over,
  }
}

const start = () => fireEvent.click(screen.getByRole('button', { name: '시작하기' }))
const options = () => screen.getAllByTestId('quiz-option')
/** 지금 문제의 정답 용어 */
const answerOf = () => TERMS.find((t) => t.definition === screen.getByTestId('quiz-definition').textContent)!
const optionFor = (name: string) => options().find((o) => o.textContent?.includes(name))!

describe('QuizPage', () => {
  afterEach(() => cleanup())

  it('starts on the setup screen with the scope picker', () => {
    render(<QuizPage ctx={ctxWith()} />)
    expect(screen.getByRole('heading', { level: 1, name: '용어 퀴즈' })).toBeTruthy()
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('all')
    expect(screen.getByText(/낼 수 있는 문제 4개 중 4문제/)).toBeTruthy()
  })

  it('preselects the category from the address', () => {
    render(<QuizPage ctx={ctxWith()} code="ai" />)
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('ai')
    expect(screen.getByText(/낼 수 있는 문제 1개 중 1문제/)).toBeTruthy()
  })

  it('disables start when the starred scope is empty', () => {
    render(<QuizPage ctx={ctxWith()} />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'starred' } })
    expect((screen.getByRole('button', { name: '시작하기' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText(/별표한 용어가 없어요/)).toBeTruthy()
  })

  it('records each answer in the review schedule', () => {
    const grade = vi.fn()
    render(<QuizPage ctx={ctxWith({ study: { ...IDLE_STUDY, grade } })} />)
    start()
    const first = answerOf()
    fireEvent.click(optionFor(first.term))
    expect(grade).toHaveBeenLastCalledWith(first.id, true)
    fireEvent.click(screen.getByRole('button', { name: /다음 문제/ }))
    const second = answerOf()
    const wrong = TERMS.find((t) => t.id !== second.id)!
    fireEvent.click(optionFor(wrong.term))
    expect(grade).toHaveBeenLastCalledWith(second.id, false)
    expect(grade).toHaveBeenCalledTimes(2)
  })

  it('asks only the cards that are due when opened as today’s review', () => {
    render(<QuizPage ctx={ctxWith({ study: { ...IDLE_STUDY, due: ['ssh', 'nope'] } })} review />)
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('review')
    expect(screen.getByText(/낼 수 있는 문제 1개 중 1문제/)).toBeTruthy()
    start()
    expect(answerOf().id).toBe('ssh')
  })

  it('says when the next review is if nothing is due today', () => {
    const study = { ...IDLE_STUDY, today: '2026-12-04', state: { ...IDLE_STUDY.state, review: { ssh: { box: 1, due: '2026-12-07' } } } }
    render(<QuizPage ctx={ctxWith({ study })} review />)
    expect(screen.getByText('오늘 복습할 카드는 다 했어요. 다음 복습은 3일 뒤예요.')).toBeTruthy()
    expect((screen.getByRole('button', { name: '시작하기' }) as HTMLButtonElement).disabled).toBe(true)
    cleanup()
    render(<QuizPage ctx={ctxWith()} review />)
    expect(screen.getByText(/아직 복습할 카드가 없어요/)).toBeTruthy()
  })

  it('shows a definition with four options and marks a right answer', () => {
    render(<QuizPage ctx={ctxWith()} />)
    start()
    expect(options()).toHaveLength(4)
    const answer = answerOf()
    fireEvent.click(optionFor(answer.term))
    expect(screen.getByRole('status').textContent).toBe('맞았어요.')
    expect(optionFor(answer.term).className).toContain('is-correct')
    expect(document.activeElement?.textContent).toContain('다음 문제')
  })

  it('shows the right answer after a wrong pick and ignores further picks', () => {
    render(<QuizPage ctx={ctxWith()} />)
    start()
    const answer = answerOf()
    const wrong = options().find((o) => !o.textContent?.includes(answer.term))!
    fireEvent.click(wrong)
    expect(screen.getByRole('status').textContent).toBe(`아쉬워요. 정답: ${answer.term}`)
    expect(wrong.className).toContain('is-wrong')
    expect(optionFor(answer.term).className).toContain('is-correct')
    fireEvent.click(optionFor(answer.term))
    expect(wrong.className).toContain('is-wrong')
  })

  it('picks with number keys', () => {
    render(<QuizPage ctx={ctxWith()} />)
    start()
    fireEvent.keyDown(window, { key: '2' })
    expect(options()[1].className).toMatch(/is-correct|is-wrong/)
  })

  it('ends with a score, per-category rows and the missed terms', () => {
    const toggleStar = vi.fn()
    render(<QuizPage ctx={ctxWith({ toggleStar })} />)
    start()
    // infra 문제만 맞히고 나머지는 틀린다
    for (let i = 0; i < 4; i++) {
      const answer = answerOf()
      const target = answer.category === 'infra' ? optionFor(answer.term) : options().find((o) => !o.textContent?.includes(answer.term))!
      fireEvent.click(target)
      fireEvent.click(screen.getByRole('button', { name: i === 3 ? /결과 보기/ : /다음 문제/ }))
    }
    expect(screen.getByTestId('quiz-score').textContent).toContain('2 / 4')
    expect(screen.getByRole('heading', { level: 2, name: '분야별 점수' })).toBeTruthy()
    const missed = screen.getByTestId('quiz-missed')
    expect(missed.querySelectorAll('a.tcard')).toHaveLength(2)
    expect(missed.querySelector('a[href="#/t/port"]')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /모두 별표에 추가/ }))
    expect(toggleStar.mock.calls.map((c) => c[0]).sort()).toEqual(['port', 'rag'])
    fireEvent.click(screen.getByRole('button', { name: '범위 바꾸기' }))
    expect(screen.getByRole('heading', { level: 1, name: '용어 퀴즈' })).toBeTruthy()
  })
})
