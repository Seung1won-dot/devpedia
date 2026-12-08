import { useEffect, type RefObject } from 'react'

interface Options {
  /** 팝오버와 여는 버튼을 함께 감싸는 요소. 이 밖을 누르면 닫힌다. */
  rootRef: RefObject<HTMLElement | null>
  /** 여는 버튼. Esc 로 닫으면 초점이 여기로 돌아온다. */
  triggerRef: RefObject<HTMLElement | null>
  /** 열리면 초점을 받을 첫 항목 (rootRef 안에서 찾는 CSS 선택자) */
  focusFirst: string
}

/**
 * 열려 있는 팝오버를 바깥 클릭·Esc 로 닫고, 열릴 때 첫 항목으로 초점을 옮긴다.
 * onClose 는 useCallback 으로 고정해서 넘긴다 (바뀔 때마다 리스너를 다시 건다).
 */
export function useDismissable(open: boolean, onClose: () => void, { rootRef, triggerRef, focusFirst }: Options) {
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    rootRef.current?.querySelector<HTMLElement>(focusFirst)?.focus()
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, rootRef, triggerRef, focusFirst])
}
