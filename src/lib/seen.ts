// 읽은 카드 기록(로드맵 진도). 용어 페이지를 열면 쌓인다. 이 기기의 브라우저에만 저장한다.
import { loadList, saveList } from './storage'

export const SEEN_KEY = 'devpedia:seen'

export function loadSeen(): Set<string> {
  return new Set(loadList(SEEN_KEY))
}

export function saveSeen(seen: Set<string>): void {
  saveList(SEEN_KEY, [...seen])
}
