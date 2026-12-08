// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { isTyping } from './dom'

describe('isTyping', () => {
  it('is true for form fields', () => {
    for (const tag of ['input', 'textarea', 'select']) expect(isTyping(document.createElement(tag))).toBe(true)
  })

  it('is true for editable content', () => {
    // jsdom 은 isContentEditable 을 계산하지 않으므로 값을 직접 넣는다
    const el = document.createElement('div')
    Object.defineProperty(el, 'isContentEditable', { value: true })
    expect(isTyping(el)).toBe(true)
  })

  it('is false for other elements and for no target', () => {
    expect(isTyping(document.createElement('button'))).toBe(false)
    expect(isTyping(document.body)).toBe(false)
    expect(isTyping(null)).toBe(false)
  })
})
