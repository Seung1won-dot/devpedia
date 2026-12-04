// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, act, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from './App'
import { BUNDLE, BODY_BUNDLE } from './test/fixtures'

function fetchStub(opts: { index?: unknown; bodies?: unknown; indexOk?: boolean; hang?: boolean } = {}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    if (opts.hang) return new Promise(() => {})
    if (url.endsWith('terms-body.json')) return { ok: true, status: 200, json: async () => opts.bodies ?? BODY_BUNDLE }
    return { ok: opts.indexOk ?? true, status: opts.indexOk === false ? 404 : 200, json: async () => opts.index ?? BUNDLE }
  })
}

export function stubEnvironment(width = 1024) {
  vi.stubGlobal('fetch', fetchStub())
  vi.stubGlobal('scrollTo', vi.fn())
  const matchMedia = vi.fn((query: string) => {
    const m = /min-width:\s*(\d+)px/.exec(query)
    return {
      matches: m ? width >= Number(m[1]) : false,
      media: query, onchange: null,
      addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
    }
  })
  Object.defineProperty(window, 'matchMedia', { value: matchMedia, writable: true, configurable: true })
}

async function setHash(hash: string) {
  await act(async () => {
    window.location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

describe('App shell', () => {
  beforeEach(() => {
    stubEnvironment()
    history.replaceState(null, '', window.location.pathname)
    try { localStorage.clear() } catch { /* ignore */ }
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('renders the header and a skeleton while the index is loading', () => {
    vi.stubGlobal('fetch', fetchStub({ hang: true }))
    render(<App />)
    expect(screen.getAllByRole('button', { name: /용어 검색/ })[0]).toBeTruthy()
    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(0)
  })

  it('redirects a legacy #<id> share link to #/t/<id> without adding history', async () => {
    window.location.hash = '#ssh'
    const before = history.length
    render(<App />)
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe('SSH')
    expect(window.location.hash).toBe('#/t/ssh')
    expect(history.length).toBe(before)
    expect(document.title).toBe('SSH · Devpedia')
  })

  it('redirects a legacy #c/<code> link and shows that category', async () => {
    window.location.hash = '#c/ai'
    render(<App />)
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toContain('AI')
    expect(window.location.hash).toBe('#/c/ai')
  })

  it('renders a not-found page for unknown terms, categories and paths', async () => {
    window.location.hash = '#/t/nonexistent'
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1, name: /찾을 수 없/ })).toBeTruthy()
    expect(screen.getByRole('link', { name: '홈으로' })).toBeTruthy()
    await setHash('#/c/nope')
    expect(await screen.findByRole('heading', { level: 1, name: /분야/ })).toBeTruthy()
    await setHash('#/a/b/c')
    expect(await screen.findByRole('heading', { level: 1, name: /페이지/ })).toBeTruthy()
  })

  it('opens the category menu with every category and closes it on Escape', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 1 })
    const btn = screen.getByRole('button', { name: /분야/ })
    await user.click(btn)
    expect(btn.getAttribute('aria-expanded')).toBe('true')
    const nav = screen.getByRole('navigation', { name: '주 메뉴' })
    const links = within(nav).getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('#/c/'))
    expect(links).toHaveLength(3)
    await user.keyboard('{Escape}')
    expect(btn.getAttribute('aria-expanded')).toBe('false')
  })

  it('cycles the theme system → light → dark → system and keeps the state in the button name', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 1 })
    const toggle = screen.getByRole('button', { name: /테마/ })
    expect(toggle.textContent).toContain('시스템')
    await user.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('light')
    await user.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('dark')
    await user.click(toggle)
    expect(document.documentElement.dataset.theme).toBeUndefined()
  })

  it('shows a retryable error when the index cannot be fetched', async () => {
    vi.stubGlobal('fetch', fetchStub({ indexOk: false }))
    render(<App />)
    expect(await screen.findByText(/불러오지 못했/)).toBeTruthy()
    expect(screen.getByRole('button', { name: '다시 시도' })).toBeTruthy()
  })
})

describe('App pages', () => {
  beforeEach(() => {
    stubEnvironment()
    history.replaceState(null, '', window.location.pathname)
    try { localStorage.clear() } catch { /* ignore */ }
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the stats page with totals and per-category bars', async () => {
    window.location.hash = '#/stats'
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1, name: '통계' })).toBeTruthy()
    expect(screen.getByTestId('stats-total').textContent).toBe('4')
    const bars = screen.getAllByTestId('stats-cat-bar')
    expect(bars).toHaveLength(3)
    expect(bars[1].getAttribute('aria-valuenow')).toBe('2')
  })

  it('suggests similar terms on a missing term page', async () => {
    window.location.hash = '#/t/reverse-proxi'
    render(<App />)
    expect(await screen.findByRole('heading', { name: /혹시 이 용어/ })).toBeTruthy()
    expect(screen.getByRole('link', { name: /리버스 프록시/ })).toBeTruthy()
  })

  it('opens the quiz from the header and reports unknown quiz categories as not found', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    const link = within(screen.getByRole('navigation', { name: '주 메뉴' })).getByRole('link', { name: '퀴즈' })
    expect(link.getAttribute('href')).toBe('#/quiz')
    await setHash('#/quiz')
    expect(await screen.findByRole('heading', { level: 1, name: '용어 퀴즈' })).toBeTruthy()
    expect(document.title).toMatch(/^퀴즈 · /)
    await setHash('#/quiz/nope')
    expect(await screen.findByRole('heading', { level: 1, name: '분야를 찾을 수 없어요' })).toBeTruthy()
  })

  it('opens the roadmap, a course, and records a card as read when it is opened', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    expect(within(screen.getByRole('navigation', { name: '주 메뉴' })).getByRole('link', { name: '로드맵' }).getAttribute('href')).toBe('#/roadmap')
    await setHash('#/roadmap')
    expect(await screen.findByRole('heading', { level: 1, name: '컴퓨터공학 4년, 과목 순서대로' })).toBeTruthy()
    expect(screen.getByTestId('roadmap-total').textContent).toContain('0 / 3')
    await setHash('#/roadmap/server-ops')
    expect(await screen.findByRole('heading', { level: 1, name: '서버 운영' })).toBeTruthy()
    expect(document.title).toMatch(/^서버 운영 · /)
    await setHash('#/t/ssh')
    await screen.findByRole('heading', { level: 1, name: 'SSH' })
    expect(JSON.parse(localStorage.getItem('devpedia:seen') ?? '[]')).toEqual(['ssh'])
    expect(screen.getByRole('heading', { level: 2, name: '로드맵에서' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /다음 카드.*포트/ }).getAttribute('href')).toBe('#/t/port')
    await setHash('#/roadmap/nope')
    expect(await screen.findByRole('heading', { level: 1, name: '과목을 찾을 수 없어요' })).toBeTruthy()
    await setHash('#/quiz/course/server-ops')
    expect(await screen.findByRole('heading', { level: 1, name: '용어 퀴즈' })).toBeTruthy()
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('course:server-ops')
  })

  it('shows an empty state on the starred page and lists starred terms', async () => {
    window.location.hash = '#/starred'
    render(<App />)
    expect(await screen.findByText(/아직 별표한 용어가 없어요/)).toBeTruthy()
    cleanup()
    localStorage.setItem('devpedia:stars', JSON.stringify(['ssh']))
    render(<App />)
    const grid = await screen.findByTestId('term-grid')
    expect(within(grid).getAllByRole('link')).toHaveLength(1)
  })

  it('moves focus to the main region after navigating', async () => {
    render(<App />)
    await screen.findAllByRole('heading', { level: 1 })
    await setHash('#/t/ssh')
    await screen.findByRole('heading', { level: 1, name: 'SSH' })
    expect(document.activeElement?.id).toBe('main')
  })
})
