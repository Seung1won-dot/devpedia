// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, within, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { BUNDLE, BODY_BUNDLE } from '../test/fixtures'

function stub() {
  vi.stubGlobal('fetch', vi.fn(async (u: RequestInfo | URL) => ({ ok: true, status: 200, json: async () => (String(u).endsWith('terms-body.json') ? BODY_BUNDLE : BUNDLE) })))
  vi.stubGlobal('scrollTo', vi.fn())
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }),
  })
}

describe('HomePage', () => {
  beforeEach(() => {
    stub()
    history.replaceState(null, '', window.location.pathname)
    try { localStorage.clear() } catch { /* ignore */ }
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the hero, totals, today’s term and one tile per category', async () => {
    render(<App />)
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toMatch(/순서대로/)
    expect(screen.getByText(/개 용어 ·/).textContent).toMatch(/4개 용어 · 3개 분야/)
    expect(screen.getByRole('heading', { name: '오늘의 용어' })).toBeTruthy()
    const tiles = within(screen.getByRole('region', { name: '분야' })).getAllByRole('link')
    expect(tiles.map((a) => a.getAttribute('href'))).toEqual(['#/c/network', '#/c/infra', '#/c/ai'])
    expect(screen.getAllByRole('img', { name: /난이도 비율/ })).toHaveLength(3)
  })

  it('starts the "now" panel empty and asks for my year', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('heading', { name: '지금 할 일' })).toBeTruthy()
    expect(screen.getByTestId('now-review').textContent).toContain('0장')
    expect(screen.getByTestId('now-review').textContent).toContain('내일부터 복습할 카드가 생겨요')
    // 읽은 것이 없으면 1학년 첫 과목의 첫 카드
    expect(screen.getByTestId('now-read').getAttribute('href')).toBe('#/t/port')
    expect(screen.getByTestId('now-prep').textContent).toContain('내 학년을 골라 주세요')
  })

  it('builds the "now" panel from my saved record', async () => {
    localStorage.setItem('devpedia:seen', JSON.stringify(['port']))
    localStorage.setItem(
      'devpedia:study',
      JSON.stringify({ year: 0, review: { ssh: { box: 0, due: '2020-01-01' }, port: { box: 2, due: '2999-01-01' } }, checks: [] }),
    )
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    const review = screen.getByTestId('now-review')
    expect(review.textContent).toContain('1장')
    expect(review.getAttribute('href')).toBe('#/quiz/review')
    // port 는 읽었으니 다음 과목(서버 운영)의 첫 안 읽은 카드
    expect(screen.getByTestId('now-read').getAttribute('href')).toBe('#/t/ssh')
    const prep = screen.getByTestId('now-prep')
    expect(prep.getAttribute('href')).toBe('#/prep/before-admission')
    expect(prep.textContent).toContain('0 / 1 완료')
  })

  it('remembers the year I pick', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    fireEvent.change(screen.getByRole('combobox', { name: '내 학년' }), { target: { value: '0' } })
    expect(screen.getByTestId('now-prep').getAttribute('href')).toBe('#/prep/before-admission')
    expect(JSON.parse(localStorage.getItem('devpedia:study')!).year).toBe(0)
  })

  it('hides recent and starred sections until there is something to show', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('heading', { name: '최근 본 용어' })).toBeNull()
    expect(screen.queryByRole('heading', { name: '별표한 용어' })).toBeNull()
  })

  it('lists recently viewed and starred terms from this device', async () => {
    localStorage.setItem('devpedia:recent-terms', JSON.stringify(['rag', 'ghost', 'ssh']))
    localStorage.setItem('devpedia:stars', JSON.stringify(['port']))
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    const recent = screen.getByRole('region', { name: '최근 본 용어' })
    expect(within(recent).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['#/t/rag', '#/t/ssh'])
    const starred = screen.getByRole('region', { name: '별표한 용어' })
    expect(within(starred).getByRole('link', { name: /포트/ })).toBeTruthy()
  })

  it('opens the search palette from the hero search box', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    await user.click(document.querySelector('.hero__search') as HTMLElement)
    expect(screen.getByRole('dialog', { name: '용어 검색' })).toBeTruthy()
  })

  it('records a visited term as recently viewed', async () => {
    window.location.hash = '#/t/ssh'
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'SSH' })
    expect(JSON.parse(localStorage.getItem('devpedia:recent-terms') ?? '[]')).toEqual(['ssh'])
  })
  it('다른 파일을 고르면 받지 않고 알려 준다', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    const input = screen.getByTestId('backup-file') as HTMLInputElement
    const file = new File(['{"app":"other"}'], 'x.json', { type: 'application/json' })
    file.text = async () => '{"app":"other"}'
    fireEvent.change(input, { target: { files: [file] } })
    expect(await screen.findByText(/devpedia 기록 파일이 아니에요/)).toBeTruthy()
  })
})
