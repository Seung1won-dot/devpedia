import { useMemo, useState } from 'react'
import type { Term } from '../types'
import type { PageContext } from '../App'
import { toHash } from '../lib/route'
import { EMPTY_CURRICULUM } from '../lib/curriculum'
import { daysBetween, nextDue, whenLabel } from '../lib/study'
import { isAskable, makeQuiz, OPTION_COUNT, type QuizQuestion, type Rng } from '../lib/quiz'
import { SCOPE_REVIEW, initialScope, resolveScope } from '../lib/quizScope'
import { Breadcrumb } from '../components/Breadcrumb'
import { EmptyState } from '../components/EmptyState'
import { QuizSetup } from '../components/quiz/QuizSetup'
import { QuizPlay } from '../components/quiz/QuizPlay'
import { QuizResult } from '../components/quiz/QuizResult'

type Phase = 'setup' | 'play' | 'done'

interface Props {
  ctx: PageContext
  /** #/quiz/<code> 로 들어오면 그 분야가 미리 골라져 있다 */
  code?: string
  /** #/quiz/course/<id> 로 들어오면 그 과목이 미리 골라져 있다 */
  course?: string
  /** #/quiz/review 로 들어오면 오늘 복습할 카드가 미리 골라져 있다 */
  review?: boolean
  /** 테스트에서 문제·보기 순서를 고정할 때만 넣는다 */
  rng?: Rng
}

/**
 * 퀴즈 — 한 줄 정의를 보고 맞는 용어를 고르는 4지선다 10문제. 답한 결과는 복습 일정(study)에 반영된다.
 * 범위 고르기(QuizSetup) → 풀기(QuizPlay) → 결과(QuizResult) 세 단계를 오간다.
 */
export function QuizPage({ ctx, code, course, review, rng }: Props) {
  const { data, stars, toggleStar, study } = ctx
  const { terms, categories } = data.bundle
  const { courses } = data.bundle.curriculum ?? EMPTY_CURRICULUM

  const [scope, setScope] = useState(() => initialScope({ review, course, code }))
  const [phase, setPhase] = useState<Phase>('setup')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [answers, setAnswers] = useState<(string | undefined)[]>([])

  const canAsk = useMemo(() => terms.length >= OPTION_COUNT && terms.some(isAskable), [terms])
  const dueTerms = useMemo(
    () => study.due.map((id) => data.byId.get(id)).filter((t): t is Term => t !== undefined && isAskable(t)),
    [study.due, data.byId],
  )
  const picked = useMemo(
    () => resolveScope(scope, { terms, stars, dueTerms, courses, byId: data.byId, categories: data.categories }),
    [scope, terms, stars, dueTerms, courses, data.byId, data.categories],
  )

  const start = () => {
    const qs = makeQuiz(picked.terms, terms, rng)
    if (qs.length === 0) return
    setQuestions(qs)
    setPhase('play')
  }
  const finish = (given: (string | undefined)[]) => {
    setAnswers(given)
    setPhase('done')
  }
  const backToSetup = () => setPhase('setup')

  const crumbs = <Breadcrumb items={[{ label: '홈', href: toHash({ kind: 'home' }) }, { label: '퀴즈' }]} />

  if (!canAsk) {
    return (
      <div className="container page">
        {crumbs}
        <EmptyState
          asPage
          icon="inbox"
          title="아직 퀴즈를 낼 수 없어요"
          hint={`보기 ${OPTION_COUNT}개를 만들려면 용어가 ${OPTION_COUNT}개 이상 있어야 해요.`}
          action={
            <a className="btn" href={toHash({ kind: 'home' })}>
              홈으로
            </a>
          }
        />
      </div>
    )
  }

  const renderPhase = () => {
    if (phase === 'play') {
      return <QuizPlay questions={questions} scopeName={picked.name} onGrade={study.grade} onQuit={backToSetup} onDone={finish} />
    }
    if (phase === 'done') {
      return (
        <QuizResult
          scopeName={picked.name}
          questions={questions}
          answers={answers}
          isReview={scope === SCOPE_REVIEW}
          dueLeft={dueTerms.length}
          stars={stars}
          toggleStar={toggleStar}
          categories={data.categories}
          onRestart={start}
          onChangeScope={backToSetup}
        />
      )
    }
    const nextKey = nextDue(study.state, study.today)
    return (
      <QuizSetup
        scope={scope}
        onScope={setScope}
        courses={courses}
        categories={categories}
        dueCount={dueTerms.length}
        available={picked.terms.filter(isAskable).length}
        nextReview={nextKey ? whenLabel(daysBetween(study.today, nextKey)) : null}
        onStart={start}
      />
    )
  }

  return (
    <div className="container page">
      {crumbs}
      {renderPhase()}
    </div>
  )
}
