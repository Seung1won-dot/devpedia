import { useCallback, useState } from 'react'
import { loadSeen, saveSeen } from '../lib/seen'

/** 읽은 카드 집합. mark 는 이미 있는 id 면 상태를 바꾸지 않는다(불필요한 렌더 방지). */
export function useSeen() {
  const [seen, setSeen] = useState<Set<string>>(loadSeen)
  const mark = useCallback((id: string) => {
    setSeen((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      saveSeen(next)
      return next
    })
  }, [])
  return { seen, mark }
}
