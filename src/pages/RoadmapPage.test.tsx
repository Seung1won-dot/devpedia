// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, within, fireEvent } from '@testing-library/react'
import { RoadmapPage } from './RoadmapPage'
import { CoursePage } from './CoursePage'
import { PrepPage } from './PrepPage'
import { IDLE_STUDY } from '../hooks/useStudy'
import type { PageContext } from '../App'
import { TERMS, CATEGORIES, BODY_MAP, BUNDLE, CURRICULUM } from '../test/fixtures'
import { indexById } from '../lib/terms'
import { createSearch } from '../lib/search'

function ctxWith(over: Partial<PageContext> = {}, bundle = BUNDLE): PageContext {
  return {
    data: {
      state: 'ready',
      bundle,
      byId: indexById(TERMS),
      categories: new Map(CATEGORIES.map((c) => [c.code, c])),
      search: createSearch(TERMS),
      bodies: BODY_MAP,
      bodiesError: null,
      requestBodies: vi.fn(),
    },
    route: { kind: 'roadmap' },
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

describe('RoadmapPage', () => {
  afterEach(() => cleanup())

  it('groups courses by year and links each one', () => {
    render(<RoadmapPage ctx={ctxWith()} />)
    expect(screen.getByRole('heading', { level: 1, name: '컴퓨터공학 4년, 과목 순서대로' })).toBeTruthy()
    const y1 = screen.getByRole('region', { name: '기초' })
    expect(within(y1).getByRole('link', { name: /네트워크 기초/ }).getAttribute('href')).toBe('#/roadmap/net-basics')
    const y3 = screen.getByRole('region', { name: '핵심 전공' })
    expect(within(y3).getByRole('link', { name: /서버 운영/ }).textContent).toContain('단원 2 · 카드 3')
  })

  it('links each year to its break guides', () => {
    render(<RoadmapPage ctx={ctxWith()} />)
    const y1 = screen.getByRole('region', { name: '기초' })
    expect(within(y1).getByRole('link', { name: /입학 전/ }).getAttribute('href')).toBe('#/prep/before-admission')
    const y3 = screen.getByRole('region', { name: '핵심 전공' })
    expect(within(y3).getByRole('link', { name: /3학년 여름방학/ }).getAttribute('href')).toBe('#/prep/summer-3')
  })

  it('counts each read card once across courses', () => {
    render(<RoadmapPage ctx={ctxWith({ seen: new Set(['port', 'rag']) })} />)
    // port 는 두 과목에 나오지만 전체에서는 한 장, rag 는 로드맵에 없는 카드
    expect(screen.getByTestId('roadmap-total').textContent).toContain('1 / 3')
    expect(screen.getByRole('link', { name: /네트워크 기초/ }).textContent).toContain('100% 읽음')
    expect(screen.getByRole('link', { name: /서버 운영/ }).textContent).toContain('33% 읽음')
  })

  it('explains itself when the cached data has no curriculum', () => {
    render(<RoadmapPage ctx={ctxWith({}, { ...BUNDLE, curriculum: undefined })} />)
    expect(screen.getByRole('heading', { level: 1, name: '로드맵을 불러오지 못했어요' })).toBeTruthy()
  })
})

describe('PrepPage', () => {
  afterEach(() => cleanup())

  it('lists every stage in order with links to courses and cards', () => {
    render(<PrepPage ctx={ctxWith({ route: { kind: 'prep' }, seen: new Set(['port']) })} />)
    expect(screen.getByRole('heading', { level: 1, name: '학기 사이에 해 두면 좋은 것' })).toBeTruthy()
    const nav = screen.getByRole('navigation', { name: '시기 바로 가기' })
    expect(within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['#/prep/before-admission', '#/prep/summer-3'])

    const first = screen.getByRole('region', { name: '겁먹지 않을 만큼만' })
    expect(within(first).getByRole('heading', { level: 3, name: '포트 번호 알아 두기' })).toBeTruthy()
    expect(within(first).getByRole('link', { name: '네트워크 기초' }).getAttribute('href')).toBe('#/roadmap/net-basics')
    expect(within(first).getByRole('link', { name: /포트/ }).getAttribute('href')).toBe('#/t/port')
    expect(within(first).getByRole('link', { name: /포트/ }).textContent).toContain('읽음')
    expect(within(first).getByText('알고리즘 선행.')).toBeTruthy()
    // skip 이 없는 시기에는 상자가 없다
    expect(within(screen.getByRole('region', { name: '실전 경험 하나' })).queryByText('지금은 안 해도 되는 것')).toBeNull()
  })

  it('lets me tick off what I have done and counts it', () => {
    const toggleCheck = vi.fn()
    const state = { ...IDLE_STUDY.state, checks: ['before-admission/포트 번호 알아 두기'] }
    render(<PrepPage ctx={ctxWith({ route: { kind: 'prep' }, study: { ...IDLE_STUDY, state, toggleCheck } })} />)
    const done = screen.getByRole('checkbox', { name: /포트 번호 알아 두기/ })
    expect(done.getAttribute('aria-checked')).toBe('true')
    expect(screen.getByTestId('prep-count-before-admission').textContent).toBe('1 / 1 완료')
    const todo = screen.getByRole('checkbox', { name: /원격 접속 연습/ })
    expect(todo.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(todo)
    expect(toggleCheck).toHaveBeenCalledWith('summer-3/원격 접속 연습')
  })

  it('marks the stage from the address in the nav', () => {
    render(<PrepPage ctx={ctxWith({ route: { kind: 'prep', stage: 'summer-3' } })} stage="summer-3" />)
    const nav = screen.getByRole('navigation', { name: '시기 바로 가기' })
    expect(within(nav).getByRole('link', { name: /3학년 여름방학/ }).getAttribute('aria-current')).toBe('true')
  })

  it('explains itself when the cached data has no guide', () => {
    render(<PrepPage ctx={ctxWith({}, { ...BUNDLE, curriculum: { ...CURRICULUM, prep: undefined } })} />)
    expect(screen.getByRole('heading', { level: 1, name: '준비 가이드를 불러오지 못했어요' })).toBeTruthy()
  })
})

describe('CoursePage', () => {
  afterEach(() => cleanup())
  const ops = CURRICULUM.courses[1]

  it('shows why, units in order, and where the course sits', () => {
    render(<CoursePage ctx={ctxWith()} course={ops} />)
    expect(screen.getByRole('heading', { level: 1, name: '서버 운영' })).toBeTruthy()
    expect(screen.getByText('서비스를 띄우려면 필요하다.')).toBeTruthy()
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['왜 배우나요', '1단원. 원격 접속', '2단원. 프록시'])
    expect(screen.getByRole('link', { name: '네트워크 기초' }).getAttribute('href')).toBe('#/roadmap/net-basics')
    const units = screen.getAllByTestId('unit-terms')
    expect([...units[0].querySelectorAll('a.tcard')].map((a) => a.getAttribute('href'))).toEqual(['#/t/ssh', '#/t/port'])
    expect(screen.getByRole('link', { name: '이 과목 퀴즈' }).getAttribute('href')).toBe('#/quiz/course/server-ops')
  })

  it('starts at the first card, resumes after the last read one, and marks read cards', () => {
    const { unmount } = render(<CoursePage ctx={ctxWith()} course={ops} />)
    expect(screen.getByRole('link', { name: /첫 카드부터: SSH/ }).getAttribute('href')).toBe('#/t/ssh')
    unmount()
    render(<CoursePage ctx={ctxWith({ seen: new Set(['ssh']) })} course={ops} />)
    expect(screen.getByRole('link', { name: /이어서 읽기: 포트/ }).getAttribute('href')).toBe('#/t/port')
    expect(screen.getByTestId('course-progress').textContent).toContain('1 / 3')
    expect(document.querySelectorAll('.tcard.is-seen')).toHaveLength(1)
  })

  it('says so when every card has been read', () => {
    render(<CoursePage ctx={ctxWith({ seen: new Set(['ssh', 'port', 'reverse-proxy']) })} course={ops} />)
    expect(screen.getByText('모든 카드를 읽었어요')).toBeTruthy()
    expect(screen.queryByRole('link', { name: /이어서 읽기/ })).toBeNull()
  })
})
