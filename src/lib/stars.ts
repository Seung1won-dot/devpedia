// 별표(복습 목록). localStorage 접근은 storage.ts 가 try/catch 로 감싼다 (프라이빗 창 등에서 막혀 있을 수 있다).
import { loadList, saveList } from './storage'

export const STARS_KEY = 'devpedia:stars'

export function loadStars(): Set<string> {
  return new Set(loadList(STARS_KEY))
}

export function saveStars(stars: Set<string>): void {
  saveList(STARS_KEY, [...stars])
}

export function toggleStar(stars: Set<string>, id: string): Set<string> {
  const next = new Set(stars)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}
