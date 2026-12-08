import { useEffect, useRef } from 'react'
import type { Category, Term } from '../../types'
import { toHash } from '../../lib/route'
import { scoreByCategory, type QuizQuestion } from '../../lib/quiz'
import { TermCard } from '../TermCard'
import { Icon } from '../Icon'

interface Props {
  scopeName: string
  questions: QuizQuestion[]
  answers: (string | undefined)[]
  /** "오늘 복습" 범위로 풀었는지 */
  isReview: boolean
  /** 오늘 복습할 카드가 아직 몇 장 남았는지 */
  dueLeft: number
  stars: ReadonlySet<string>
  toggleStar: (id: string) => void
  categories: ReadonlyMap<string, Category>
  /** 같은 범위로 다시 푼다 */
  onRestart: () => void
  onChangeScope: () => void
}

function verdict(correct: number, total: number): string {
  if (correct === total) return '전부 맞혔어요.'
  if (correct >= total * 0.7) return '거의 다 알고 있어요. 틀린 용어만 다시 보면 돼요.'
  if (correct >= total * 0.4) return '절반쯤 왔어요. 틀린 용어를 읽고 한 번 더 풀어 보세요.'
  return '아직 낯선 용어가 많아요. 아래 카드를 먼저 읽어 보세요.'
}

/** 답한 카드가 복습 일정에서 어떻게 되는지 */
function scheduleNote(isReview: boolean, dueLeft: number): string {
  if (!isReview) return '맞힌 카드는 간격을 늘려 가며 복습 목록에 다시 나와요.'
  if (dueLeft > 0) return `오늘 복습할 카드가 ${dueLeft}개 더 남았어요.`
  return '오늘 복습은 끝났어요.'
}

/** 결과 화면: 점수 · 분야별 점수 · 틀린 용어 */
export function QuizResult({ scopeName, questions, answers, isReview, dueLeft, stars, toggleStar, categories, onRestart, onChangeScope }: Props) {
  const resultRef = useRef<HTMLHeadingElement>(null)
  // 결과가 나오면 점수로 초점을 옮긴다 (키보드·스크린리더가 흐름을 따라가게)
  useEffect(() => {
    resultRef.current?.focus({ preventScroll: true })
  }, [])

  const total = questions.length
  const missed: Term[] = questions.filter((q, i) => answers[i] !== q.term.id).map((q) => q.term)
  const correctCount = total - missed.length
  const unstarred = missed.filter((t) => !stars.has(t.id))
  const byCat = scoreByCategory(questions, answers)
  const reviewFinished = isReview && dueLeft === 0

  return (
    <>
      <div className="quiz">
        <p className="quiz__label">{scopeName} · 결과</p>
        <h1 className="quiz__score" ref={resultRef} tabIndex={-1} data-testid="quiz-score">
          <strong>{correctCount}</strong> / {total}
          <span className="sr-only">문제 맞힘</span>
        </h1>
        <p className="quiz__verdict">{verdict(correctCount, total)}</p>
        <p className="quiz__note" data-testid="quiz-schedule">
          {missed.length > 0 ? `틀린 ${missed.length}개는 내일 다시 나와요. ` : ''}
          {scheduleNote(isReview, dueLeft)}
        </p>
        <div className="quiz__actions">
          {reviewFinished ? (
            <a className="btn btn--primary" href={toHash({ kind: 'roadmap' })}>
              로드맵에서 이어 읽기
            </a>
          ) : (
            <button type="button" className="btn btn--primary" onClick={onRestart}>
              {isReview ? '남은 복습 이어서' : '다시 풀기'}
            </button>
          )}
          <button type="button" className="btn" onClick={onChangeScope}>
            범위 바꾸기
          </button>
        </div>

        {byCat.length > 1 && (
          <section className="quiz__section" aria-labelledby="h-quiz-cat">
            <h2 className="quiz__h" id="h-quiz-cat">
              분야별 점수
            </h2>
            <ul className="quiz__cats">
              {byCat.map((c) => (
                <li key={c.code}>
                  <a href={toHash({ kind: 'category', code: c.code })}>{categories.get(c.code)?.name ?? c.code}</a>
                  <span>
                    {c.correct} / {c.total}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {missed.length > 0 && (
        <section className="section" aria-labelledby="h-quiz-missed">
          <div className="quiz__missedhead">
            <h2 className="quiz__h" id="h-quiz-missed">
              틀린 용어 {missed.length}개
            </h2>
            {unstarred.length > 0 && (
              <button type="button" className="btn btn--sm" onClick={() => unstarred.forEach((t) => toggleStar(t.id))}>
                <Icon name="star" size={14} /> 모두 별표에 추가
              </button>
            )}
          </div>
          <ul className="grid grid--cards" data-testid="quiz-missed">
            {missed.map((t) => (
              <li key={t.id}>
                <TermCard term={t} category={categories.get(t.category)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
