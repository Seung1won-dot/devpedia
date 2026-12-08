/** 글자를 입력하는 요소에 초점이 있는지. 한 글자 단축키(/, 숫자 키)가 입력을 가로채지 않게 할 때 쓴다. */
export function isTyping(el: EventTarget | null): boolean {
  const t = el as HTMLElement | null
  return Boolean(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable))
}
