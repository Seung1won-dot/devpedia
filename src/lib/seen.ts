// 읽은 카드 기록(로드맵 진도). 용어 페이지를 열면 쌓인다. 이 기기의 브라우저에만 저장한다.
export const SEEN_KEY = 'devpedia:seen'

export function loadSeen(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_KEY)
    if (!raw) return new Set()
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((x): x is string => typeof x === 'string'))
  } catch {
    return new Set()
  }
}

export function saveSeen(seen: Set<string>): void {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]))
  } catch {
    /* 저장 불가 환경 — 메모리 상태만 유지 */
  }
}
