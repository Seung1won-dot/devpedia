// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useStudy } from './useStudy'

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state })
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('useStudy', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
  })
  afterEach(() => {
    vi.useRealTimers()
    Reflect.deleteProperty(document, 'visibilityState')
  })

  it('moves to the new date when the tab is shown again after midnight', () => {
    vi.setSystemTime(new Date(2026, 11, 4, 23, 50))
    const { result } = renderHook(() => useStudy())
    expect(result.current.today).toBe('2026-12-04')

    // 탭을 숨긴 채 자정이 지난다 — 숨겨질 때는 그대로 둔다
    vi.setSystemTime(new Date(2026, 11, 5, 0, 10))
    act(() => setVisibility('hidden'))
    expect(result.current.today).toBe('2026-12-04')

    act(() => setVisibility('visible'))
    expect(result.current.today).toBe('2026-12-05')
  })

  it('shows cards that became due on the new date', () => {
    vi.setSystemTime(new Date(2026, 11, 4, 23, 50))
    const { result } = renderHook(() => useStudy())
    act(() => result.current.enqueue('ssh'))
    expect(result.current.due).toEqual([])

    vi.setSystemTime(new Date(2026, 11, 5, 0, 10))
    act(() => setVisibility('visible'))
    expect(result.current.due).toEqual(['ssh'])
  })
})
