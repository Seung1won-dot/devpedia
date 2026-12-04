import { useEffect, useMemo, useRef, useState } from 'react'
import type { Term } from '../types'
import type { PageContext } from '../App'
import { toHash } from '../lib/route'
import { englishName } from '../lib/terms'
import { courseTerms } from '../lib/curriculum'
import { daysBetween, nextDue } from '../lib/study'
import { isAskable, makeQuiz, scoreByCategory, OPTION_COUNT, QUIZ_SIZE, type QuizQuestion, type Rng } from '../lib/quiz'
import { Breadcrumb } from '../components/Breadcrumb'
import { SectionHead } from '../components/SectionHead'
import { EmptyState } from '../components/EmptyState'
import { TermCard } from '../components/TermCard'
import { Icon } from '../components/Icon'

type Phase = 'setup' | 'play' | 'done'
const ALL = 'all'
const STARRED = 'starred'
const REVIEW = 'review'
/** 과목 범위는 분야 코드와 겹치지 않게 접두어를 붙인다 */
const COURSE = 'course:'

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

function isTyping(el: EventTarget | null) {
  const t = el as HTMLElement | null
  return Boolean(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable))
}

/** 며칠 뒤인지를 말로 */
function whenLabel(days: number): string {
  return days <= 1 ? '내일' : `${days}일 뒤`
}

function verdict(correct: number, total: number): string {
  if (correct === total) return '전부 맞혔어요.'
  if (correct >= total * 0.7) return '거의 다 알고 있어요. 틀린 용어만 다시 보면 돼요.'
  if (correct >= total * 0.4) return '절반쯤 왔어요. 틀린 용어를 읽고 한 번 더 풀어 보세요.'
  return '아직 낯선 용어가 많아요. 아래 카드를 먼저 읽어 보세요.'
}

/** 퀴즈 — 한 줄 정의를 보고 맞는 용어를 고르는 4지선다 10문제. 답한 결과는 복습 일정(study)에 반영된다. */
export function QuizPage({ ctx, code, course, review, rng }: Props) {
  const { data, stars, toggleStar, study } = ctx
  const { terms, categories } = data.bundle

  const courses = data.bundle.curriculum?.courses ?? []
  const [scope, setScope] = useState<string>(review ? REVIEW : course ? COURSE + course : (code ?? ALL))
  const [phase, setPhase] = useState<Phase>('setup')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(string | undefined)[]>([])

  const askable = useMemo(() => terms.filter(isAskable), [terms])
  const starredAskable = useMemo(() => askable.filter((t) => stars.has(t.id)), [askable, stars])
  const askableByCategory = useMemo(() => {
    const m = new Map<string, number>()
    for (const t of askable) m.set(t.category, (m.get(t.category) ?? 0) + 1)
    return m
  }, [askable])

  const dueTerms = useMemo(() => study.due.map((id) => data.byId.get(id)).filter((t): t is Term => Boolean(t) && isAskable(t as Term)), [study.due, data.byId])

  const scopeTerms = useMemo(() => {
    if (scope === ALL) return terms
    if (scope === REVIEW) return dueTerms
    if (scope === STARRED) return terms.filter((t) => stars.has(t.id))
    if (scope.startsWith(COURSE)) {
      const c = courses.find((x) => x.id === scope.slice(COURSE.length))
      return c ? courseTerms(c, data.byId) : []
    }
    return terms.filter((t) => t.category === scope)
  }, [terms, stars, scope, courses, data.byId, dueTerms])
  const scopeCourse = scope.startsWith(COURSE) ? courses.find((x) => x.id === scope.slice(COURSE.length)) : undefined
  const available =
    scope === ALL
      ? askable.length
      : scope === STARRED
        ? starredAskable.length
        : scope === REVIEW
          ? dueTerms.length
          : scope.startsWith(COURSE)
          ? scopeTerms.filter(isAskable).length
          : (askableByCategory.get(scope) ?? 0)
  const scopeName =
    scope === ALL ? '전체 분야' : scope === STARRED ? '별표한 용어' : scope === REVIEW ? '오늘 복습' : scopeCourse ? scopeCourse.name : (data.categories.get(scope)?.name ?? scope)

  const questionRef = useRef<HTMLHeadingElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)

  const current = questions[index]
  const picked = answers[index]
  const answered = picked !== undefined
  const correctCount = questions.reduce((n, q, i) => n + (answers[i] === q.term.id ? 1 : 0), 0)

  const start = () => {
    const qs = makeQuiz(scopeTerms, terms, rng)
    if (qs.length === 0) return
    setQuestions(qs)
    setAnswers([])
    setIndex(0)
    setPhase('play')
  }

  const pick = (id: string) => {
    if (phase !== 'play' || answered || !current) return
    study.grade(current.term.id, id === current.term.id)
    setAnswers((prev) => {
      const next = [...prev]
      next[index] = id
      return next
    })
  }

  const goNext = () => {
    if (index + 1 >= questions.length) setPhase('done')
    else setIndex(index + 1)
  }

  // 답을 고르면 "다음" 버튼으로, 다음 문제로 넘어가면 문제 머리로 초점을 옮긴다 (키보드·스크린리더가 흐름을 따라가게)
  useEffect(() => {
    if (phase === 'play' && answered) nextRef.current?.focus()
  }, [phase, answered, index])
  useEffect(() => {
    if (phase === 'play') questionRef.current?.focus({ preventScroll: true })
    if (phase === 'done') resultRef.current?.focus({ preventScroll: true })
  }, [phase, index])

  // 숫자 키 1~4 로 보기 선택
  useEffect(() => {
    if (phase !== 'play' || answered || !current) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1 || n > current.options.length) return
      e.preventDefault()
      pick(current.options[n - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // pick 은 렌더마다 새로 만들어지지만, 이 effect 도 phase·answered·문제가 바뀔 때마다 다시 걸려 늘 최신 것을 쓴다
  }, [phase, answered, current])

  const crumbs = <Breadcrumb items={[{ label: '홈', href: toHash({ kind: 'home' }) }, { label: '퀴즈' }]} />

  if (terms.length < OPTION_COUNT || askable.length === 0) {
    return (
      <div className="container page">
        {crumbs}
        <EmptyState
          asPage
          icon="inbox"
          title="아직 퀴즈를 낼 수 없어요"
          hint={`보기 ${OPTION_COUNT}개를 만들려면 용어가 ${OPTION_COUNT}개 이상 있어야 해요.`}
          action={<a className="btn" href={toHash({ kind: 'home' })}>홈으로</a>}
        />
      </div>
    )
  }

  if (phase === 'play' && current) {
    const right = picked === current.term.id
    return (
      <div className="container page">
        {crumbs}
        <div className="quiz">
          <div className="quiz__bar">
            <p className="quiz__progress">
              <span className="quiz__scope">{scopeName}</span>
              <span aria-label={`${questions.length}문제 중 ${index + 1}번째`}>
                <strong>{index + 1}</strong> / {questions.length}
              </span>
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPhase('setup')}>
              그만하기
            </button>
          </div>
          <div
            className="quiz__meter"
            role="progressbar"
            aria-label="진행"
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={index + (answered ? 1 : 0)}
          >
            <span style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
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
              const state = !answered ? '' : isAnswer ? ' is-correct' : isPicked ? ' is-wrong' : ' is-dim'
              const en = englishName(o)
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    className={`quiz__option${state}`}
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
              {answered && (right ? '맞았어요.' : `아쉬워요. 정답: ${current.term.term}`)}
            </p>
            {answered ? (
              <button type="button" className="btn btn--primary" ref={nextRef} onClick={goNext}>
                {index + 1 >= questions.length ? '결과 보기' : '다음 문제'}
                <Icon name="arrow-right" size={16} />
              </button>
            ) : (
              <p className="quiz__hint">숫자 키 1–{current.options.length}로도 고를 수 있어요</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'done') {
    const total = questions.length
    const byCat = scoreByCategory(questions, answers)
    const missed: Term[] = questions.filter((q, i) => answers[i] !== q.term.id).map((q) => q.term)
    const unstarred = missed.filter((t) => !stars.has(t.id))
    return (
      <div className="container page">
        {crumbs}
        <div className="quiz">
          <p className="quiz__label">{scopeName} · 결과</p>
          <h1 className="quiz__score" ref={resultRef} tabIndex={-1} data-testid="quiz-score">
            <strong>{correctCount}</strong> / {total}
            <span className="sr-only">문제 맞힘</span>
          </h1>
          <p className="quiz__verdict">{verdict(correctCount, total)}</p>
          <p className="quiz__note" data-testid="quiz-schedule">
            {missed.length > 0 ? `틀린 ${missed.length}개는 내일 다시 나와요. ` : ''}
            {scope === REVIEW && dueTerms.length > 0 ? `오늘 복습할 카드가 ${dueTerms.length}개 더 남았어요.` : scope === REVIEW ? '오늘 복습은 끝났어요.' : '맞힌 카드는 간격을 늘려 가며 복습 목록에 다시 나와요.'}
          </p>
          <div className="quiz__actions">
            {scope === REVIEW && dueTerms.length === 0 ? (
              <a className="btn btn--primary" href={toHash({ kind: 'roadmap' })}>
                로드맵에서 이어 읽기
              </a>
            ) : (
              <button type="button" className="btn btn--primary" onClick={start}>
                {scope === REVIEW ? '남은 복습 이어서' : '다시 풀기'}
              </button>
            )}
            <button type="button" className="btn" onClick={() => setPhase('setup')}>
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
                    <a href={toHash({ kind: 'category', code: c.code })}>{data.categories.get(c.code)?.name ?? c.code}</a>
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
                  <TermCard term={t} category={data.categories.get(t.category)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    )
  }

  const count = Math.min(QUIZ_SIZE, available)
  const nextKey = nextDue(study.state, study.today)
  const nextReview = nextKey ? whenLabel(daysBetween(study.today, nextKey)) : null
  return (
    <div className="container page">
      {crumbs}
      <SectionHead
        level={1}
        size="lg"
        className="sechead--page"
        eyebrow="복습"
        title="용어 퀴즈"
        lead={`한 줄 정의를 읽고 맞는 용어를 고르는 ${OPTION_COUNT}지선다예요. 문제는 풀 때마다 새로 섞여요.`}
      />
      <div className="quiz quiz--setup">
        <label className="quiz__field">
          <span className="quiz__fieldlabel">범위</span>
          <span className="sortsel">
            <select value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value={ALL}>전체 분야</option>
              <option value={STARRED}>별표한 용어</option>
              <option value={REVIEW}>오늘 복습할 카드 ({dueTerms.length})</option>
              {courses.length > 0 && (
                <optgroup label="과목 (로드맵)">
                  {courses.map((c) => (
                    <option key={c.id} value={COURSE + c.id}>
                      {c.year}학년 · {c.name}
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="분야">
                {categories.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <Icon name="chevron-down" size={14} className="sortsel__chev" />
          </span>
        </label>
        <p className="quiz__count" role="status">
          {available > 0
            ? `낼 수 있는 문제 ${available}개 중 ${count}문제를 무작위로 내요.`
            : scope === REVIEW
              ? nextReview
                ? `오늘 복습할 카드는 다 했어요. 다음 복습은 ${nextReview}${nextReview === '내일' ? '이에요' : '예요'}.`
                : '아직 복습할 카드가 없어요. 카드를 읽거나 다른 범위로 퀴즈를 풀면 내일부터 생겨요.'
              : scope === STARRED
              ? '별표한 용어가 없어요. 용어 페이지에서 별표를 누르거나 다른 범위를 골라 주세요.'
              : '이 범위에서는 낼 수 있는 문제가 없어요. 다른 범위를 골라 주세요.'}
        </p>
        <div className="quiz__actions">
          <button type="button" className="btn btn--primary" onClick={start} disabled={available === 0}>
            시작하기
          </button>
        </div>
        <p className="quiz__note">
          답한 카드는 복습 일정에 올라가요. 맞히면 3일 → 7일 → 14일 → 30일 뒤에, 틀리면 내일 다시 나와요. 기록은 이 기기의 브라우저에만 남아요.
        </p>
      </div>
    </div>
  )
}
