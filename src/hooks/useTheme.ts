import { useCallback, useEffect, useState } from 'react'
import { loadTheme, nextTheme, saveTheme, type ThemePref } from '../lib/theme'

/**
 * 시스템 설정을 따르되, 토글로 light/dark 를 고정한다. <html data-theme> 로 CSS 토큰이 바뀐다.
 * 'system' 일 때는 data-theme 를 지워 CSS 의 prefers-color-scheme 규칙이 알아서 고르게 둔다.
 */
export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(loadTheme)

  useEffect(() => {
    const root = document.documentElement
    if (pref === 'system') delete root.dataset.theme
    else root.dataset.theme = pref
  }, [pref])

  const cycle = useCallback(() => {
    setPref((p) => {
      const n = nextTheme(p)
      saveTheme(n)
      return n
    })
  }, [])

  return { pref, cycle }
}
