import { describe, it, expect } from 'vitest'
import { detectMac } from './platform'

describe('detectMac', () => {
  it('recognises Apple devices by platform', () => {
    expect(detectMac({ platform: 'MacIntel', userAgent: '' })).toBe(true)
    expect(detectMac({ platform: 'iPhone', userAgent: '' })).toBe(true)
  })

  it('falls back to the user agent when platform is empty', () => {
    expect(detectMac({ platform: '', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' })).toBe(true)
    expect(detectMac({ platform: '', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' })).toBe(false)
  })

  it('is false elsewhere and when there is no navigator', () => {
    expect(detectMac({ platform: 'Win32', userAgent: '' })).toBe(false)
    expect(detectMac({ platform: 'Linux x86_64', userAgent: '' })).toBe(false)
    expect(detectMac(undefined)).toBe(false)
  })
})
