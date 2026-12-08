type NavigatorInfo = Pick<Navigator, 'platform' | 'userAgent'>

/** 애플 기기인지 (단축키를 ⌘ 로 적을지 Ctrl 로 적을지 고를 때 쓴다) */
export function detectMac(nav: NavigatorInfo | undefined): boolean {
  return nav !== undefined && /Mac|iPhone|iPad/.test(nav.platform || nav.userAgent)
}

export const isMac = detectMac(typeof navigator !== 'undefined' ? navigator : undefined)
