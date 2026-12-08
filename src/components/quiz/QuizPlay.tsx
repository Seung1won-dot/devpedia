import { useCallback, useEffect, useRef, useState } from 'react'
import { isTyping } from '../../lib/dom'
import { englishName } from '../../lib/terms'
import type { QuizQuestion } from '../../lib/quiz'
import { Icon } from '../Icon'

interface Props {
  questions: QuizQuestion[]
  scopeName: string
  /** 답할 때마다 부른다 (복습 일정에 반영) */
  onGrade: (termId: string, correct: boolean) => void
  /** "그만하기" */
  onQuit: () => void
  /** 마지막 문제까지 풀면 고른 답을 넘긴다 */
  onDone: (answers: (string | undefined)[]) => void
}

/** 답한 뒤 보기에 붙는 클래스: 정답 · 내가 고른 오답 · 나머지 */
function optionState(answered: boolean, isAnswer: boolean, isPicked: boolean): string {
  if (!answered) return ''
  if (isAnswer) return ' is-correct'
  if (isPicked) return ' is-wrong'
  return ' is-dim'
}

/** 문제 풀이 화면: 정의 하나와 보기. 한 번 고르면 정답을 보여 주고 다음 문제로 넘어간다. */
export function QuizPlay({ questions, scopeName, onGrade, onQuit, onDone }: Props) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(string | undefined)[]>([])
  const questionRef = useRef<HTMLHeadingElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  const current = questions[index]
  const picked = answers[index]
  const answered = picked !== undefined
  const isLast = index + 1 >= questions.length
  const done = index + (answered ? 1 : 0)

  const pick = useCallback(
    (id: string) => {
      if (answered) return
      onGrade(current.term.id, id === current.term.id)
      setAnswers((prev) => {
        const next = [...prev]
        next[index] = id
        return next
      })
    },
    [answered, current, index, onGrade],
  )

  const goNext = () => {
    if (isLast) onDone(answers)
    else setIndex(index + 1)
  }

  // 답을 고르면 "다음" 버튼으로, 다음 문제로 넘어가면 문제 머리로 초점을 옮긴다 (키보드·스크린리더가 흐름을 따라가게)
  useEffect(() => {
    if (answered) nextRef.current?.focus()
  }, [answered, index])
  useEffect(() => {
    questionRef.current?.focus({ preventScroll: true })
  }, [index])

  // 숫자 키 1~4 로 보기 선택
  useEffect(() => {
    if (answered) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1 || n > current.options.length) return
      e.preventDefault()
      pick(current.options[n - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, current, pick])

  return (
    <div className="quiz">
      <div className="quiz__bar">
        <p className="quiz__progress">
          <span className="quiz__scope">{scopeName}</span>
          <span aria-label={`${questions.length}문제 중 ${index + 1}번째`}>
            <strong>{index + 1}</strong> / {questions.length}
          </span>
        </p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onQuit}>
          그만하기
        </button>
      </div>
      <div className="quiz__meter" role="progressbar" aria-label="진행" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={done}>
        <span style={{ width: `${(done / questions.length) * 100}%` }} />
      </div>

      <h1 className="quiz__label" ref={questionRef} tabIndex={-1}>
        이 정의에 맞는 용어는?
      </h1>
      <p className="quiz__def" data-testid="quiz-definition">
        {current.term.definition}
      </p>

      <ol className="quiz__options">
        {current.options.map((o, i) => {
          const isAnswer = o.id === current.term.id
          const isPicked = o.id === picked
          const en = englishName(o)
          return (
            <li key={o.id}>
              <button
                type="button"
                className={`quiz__option${optionState(answered, isAnswer, isPicked)}`}
                onClick={() => pick(o.id)}
                aria-disabled={answered || undefined}
                data-testid="quiz-option"
              >
                <kbd aria-hidden="true">{i + 1}</kbd>
                <span className="quiz__optmain">
                  <span className="quiz__optterm">{o.term}</span>
                  {en && <span className="quiz__opten">{en}</span>}
                </span>
                {answered && isAnswer && (
                  <span className="quiz__mark">
                    <Icon name="check" size={16} /> 정답
                  </span>
                )}
                {answered && isPicked && !isAnswer && (
                  <span className="quiz__mark">
                    <Icon name="x" size={16} /> 내가 고른 답
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>

      <div className="quiz__foot">
        <p className="quiz__feedback" role="status">
          {answered && (picked === current.term.id ? '맞았어요.' : `아쉬워요. 정답: ${current.term.term}`)}
        </p>
        {answered ? (
          <button type="button" className="btn btn--primary" ref={nextRef} onClick={goNext}>
            {isLast ? '결과 보기' : '다음 문제'}
            <Icon name="arrow-right" size={16} />
          </button>
        ) : (
          <p className="quiz__hint">숫자 키 1–{current.options.length}로도 고를 수 있어요</p>
        )}
      </div>
    </div>
  )
}
