import { useCallback, useEffect, useMemo, useState } from 'react'
import { EMPTY_STUDY, dayKey, dueIds, enqueue, grade, loadStudy, saveStudy, toggleCheck, type MyYear, type StudyState } from '../lib/study'

export interface StudyApi {
  state: StudyState
  /** 오늘 날짜 키 (화면을 열었을 때, 그리고 탭으로 돌아올 때마다 다시 잰다) */
  today: string
  /** 오늘까지 복습할 카드 id */
  due: string[]
  grade: (id: string, correct: boolean) => void
  enqueue: (id: string) => void
  toggleCheck: (key: string) => void
  setYear: (year: MyYear) => void
}

const noop = () => {}
/** 저장하지 않는 빈 상태 — 테스트와 데이터가 없을 때 쓴다 */
export const IDLE_STUDY: StudyApi = { state: EMPTY_STUDY, today: '2026-01-01', due: [], grade: noop, enqueue: noop, toggleCheck: noop, setYear: noop }

/** 오늘 날짜 키. 탭을 열어 둔 채 자정이 지나도 다시 볼 때 새 날짜가 되도록, 탭이 보일 때마다 다시 잰다. */
function useToday(): string {
  const [today, setToday] = useState(() => dayKey())
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') setToday(dayKey())
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])
  return today
}

/** 복습 일정 · 방학 준비 체크 · 내 학년. 바뀔 때마다 localStorage 에 쓴다. */
export function useStudy(): StudyApi {
  const [state, setState] = useState<StudyState>(loadStudy)
  const today = useToday()

  const update = useCallback((fn: (s: StudyState) => StudyState) => {
    setState((prev) => {
      const next = fn(prev)
      if (next !== prev) saveStudy(next)
      return next
    })
  }, [])

  const due = useMemo(() => dueIds(state, today), [state, today])
  const gradeFn = useCallback((id: string, correct: boolean) => update((s) => grade(s, id, correct, today)), [update, today])
  const enqueueFn = useCallback((id: string) => update((s) => enqueue(s, id, today)), [update, today])
  const toggleFn = useCallback((key: string) => update((s) => toggleCheck(s, key)), [update])
  const setYear = useCallback((year: MyYear) => update((s) => (s.year === year ? s : { ...s, year })), [update])

  return useMemo(
    () => ({ state, today, due, grade: gradeFn, enqueue: enqueueFn, toggleCheck: toggleFn, setYear }),
    [state, today, due, gradeFn, enqueueFn, toggleFn, setYear],
  )
}
