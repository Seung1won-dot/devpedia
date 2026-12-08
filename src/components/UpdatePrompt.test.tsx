// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react'

type Registered = (url: string, registration: ServiceWorkerRegistration | undefined) => void
const state = { needRefresh: false, offlineReady: false, update: vi.fn(), onRegisteredSW: undefined as Registered | undefined }

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: (options?: { onRegisteredSW?: Registered }) => {
    state.onRegisteredSW = options?.onRegisteredSW
    return {
      needRefresh: [state.needRefresh, vi.fn()],
      offlineReady: [state.offlineReady, vi.fn()],
      updateServiceWorker: state.update,
    }
  },
}))

import { UpdatePrompt } from './UpdatePrompt'

describe('UpdatePrompt', () => {
  afterEach(() => {
    cleanup()
    state.needRefresh = false
    state.offlineReady = false
    state.update.mockReset()
  })

  it('renders nothing when there is nothing to say', () => {
    render(<UpdatePrompt />)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('offers a refresh when a new version is waiting', () => {
    state.needRefresh = true
    render(<UpdatePrompt />)
    expect(screen.getByRole('status').textContent).toMatch(/새 버전/)
    fireEvent.click(screen.getByRole('button', { name: /새로고침/ }))
    expect(state.update).toHaveBeenCalledWith(true)
  })

  it('announces offline readiness', () => {
    state.offlineReady = true
    render(<UpdatePrompt />)
    expect(screen.getByRole('status').textContent).toMatch(/오프라인/)
  })

  it('checks for a new version every hour and stops when unmounted', () => {
    vi.useFakeTimers()
    try {
      const registration = { update: vi.fn() }
      const { unmount } = render(<UpdatePrompt />)
      act(() => state.onRegisteredSW?.('sw.js', registration as unknown as ServiceWorkerRegistration))

      vi.advanceTimersByTime(60 * 60 * 1000)
      expect(registration.update).toHaveBeenCalledTimes(1)

      unmount()
      vi.advanceTimersByTime(3 * 60 * 60 * 1000)
      expect(registration.update).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })
})
