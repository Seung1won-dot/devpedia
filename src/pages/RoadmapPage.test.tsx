// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import { RoadmapPage } from './RoadmapPage'
import { CoursePage } from './CoursePage'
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
