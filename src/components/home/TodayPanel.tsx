import type { PageContext } from '../../App'
import { EMPTY_CURRICULUM, courseTermIds, nextUnseen, progressOf } from '../../lib/curriculum'
import { checkKey, daysBetween, nextDue, stageFor, stageProgress, whenLabel, type MyYear } from '../../lib/study'
import { isAskable } from '../../lib/quiz'
import { toHash } from '../../lib/route'
import { Icon } from '../Icon'
import { SectionHead } from '../SectionHead'
import { Reveal } from '../Reveal'
import { BackupBar } from './BackupBar'

const YEAR_OPTIONS: { value: Exclude<MyYear, null>; label: string }[] = [
  { value: 0, label: '입학 전' },
  { value: 1, label: '1학년' },
  { value: 2, label: '2학년' },
  { value: 3, label: '3학년' },
  { value: 4, label: '4학년' },
]

/** "오늘 복습" 칸의 설명: 복습할 카드가 있을 때 · 오늘은 끝났을 때 · 아직 일정이 없을 때 */
function reviewHint(dueCount: number, nextIn: number | null): string {
  if (dueCount > 0) return '전에 읽었거나 퀴즈에서 본 카드예요. 맞히면 간격이 늘어나요.'
  if (nextIn !== null) return `오늘은 끝났어요. 다음 복습은 ${whenLabel(nextIn)}예요.`
  return '카드를 읽거나 퀴즈를 풀면 내일부터 복습할 카드가 생겨요.'
}

/**
 * 홈의 "지금 할 일": 오늘 복습 · 이어서 읽을 카드 · 이번 방학 준비.
 * 내용은 누구에게나 같지만 이 세 칸은 내 기록(읽은 카드·퀴즈 결과·체크·학년)으로 만든다.
 */
export function TodayPanel({ ctx }: { ctx: PageContext }) {
  const { data, seen, study } = ctx
  const cur = data.bundle.curriculum ?? EMPTY_CURRICULUM
  if (cur.courses.length === 0) return null
  const year = study.state.year

  const dueCount = study.due.filter((id) => {
    const t = data.byId.get(id)
    return t !== undefined && isAskable(t)
  }).length
  const nextKey = nextDue(study.state, study.today)
  const nextIn = nextKey ? daysBetween(study.today, nextKey) : null

  // 이어서 읽기: 읽다 만 과목 → 내 학년에서 아직 안 읽은 첫 과목
  const myYear = year === null || year === 0 ? 1 : year
  const unfinished = (c: (typeof cur.courses)[number]) => nextUnseen(c, seen) !== null
  const started = (c: (typeof cur.courses)[number]) => progressOf(courseTermIds(c), seen).done > 0
  const course =
    cur.courses.find((c) => c.year === myYear && started(c) && unfinished(c)) ??
    cur.courses.find((c) => started(c) && unfinished(c)) ??
    cur.courses.find((c) => c.year === myYear && unfinished(c)) ??
    cur.courses.find(unfinished)
  const nextId = course ? nextUnseen(course, seen) : null
  const nextTerm = nextId ? data.byId.get(nextId) : undefined
  const cp = course ? progressOf(courseTermIds(course), seen) : null

  const stage = stageFor(cur.prep ?? [], year, new Date().getMonth() + 1)
  const sp = stage ? stageProgress(stage, study.state.checks) : null

  return (
    <Reveal className="section" aria-labelledby="h-now">
      <SectionHead
        id="h-now"
        size="lg"
        eyebrow="내 공부"
        title="지금 할 일"
        lead="읽은 카드와 퀴즈 결과로 오늘 볼 것을 골라 드려요. 기록은 이 기기의 브라우저에만 남아요."
        aside={
          <label className="nowyear">
            <span className="nowyear__label">내 학년</span>
            <span className="sortsel">
              <select
                value={year === null ? '' : String(year)}
                onChange={(e) => study.setYear(e.target.value === '' ? null : (Number(e.target.value) as MyYear))}
              >
                <option value="">고르기</option>
                {YEAR_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <Icon name="chevron-down" size={14} className="sortsel__chev" />
            </span>
          </label>
        }
      />
      <ul className="nowgrid">
        <li>
          <a className={`nowtile${dueCount > 0 ? ' nowtile--primary' : ''}`} href={toHash({ kind: 'quiz', review: true })} data-testid="now-review">
            <span className="nowtile__label">오늘 복습</span>
            <span className="nowtile__main">
              <strong>{dueCount}</strong>장
            </span>
            <span className="nowtile__sub">{reviewHint(dueCount, nextIn)}</span>
            <span className="nowtile__cta">
              {dueCount > 0 ? '복습 시작' : '퀴즈 풀기'} <Icon name="arrow-right" size={16} />
            </span>
          </a>
        </li>
        <li>
          {course && nextTerm && cp ? (
            <a className="nowtile" href={toHash({ kind: 'term', id: nextTerm.id })} data-testid="now-read">
              <span className="nowtile__label">
                이어서 읽기 · {course.year}학년 {course.name}
              </span>
              <span className="nowtile__main nowtile__main--text">{nextTerm.term}</span>
              <span className="nowtile__sub">{nextTerm.definition}</span>
              <span className="nowtile__cta">
                {cp.done} / {cp.total}장 읽음 <Icon name="arrow-right" size={16} />
              </span>
            </a>
          ) : (
            <a className="nowtile" href={toHash({ kind: 'roadmap' })} data-testid="now-read">
              <span className="nowtile__label">이어서 읽기</span>
              <span className="nowtile__main nowtile__main--text">로드맵 카드를 다 읽었어요</span>
              <span className="nowtile__sub">과목 퀴즈로 기억에 남았는지 확인해 보세요.</span>
              <span className="nowtile__cta">
                로드맵 보기 <Icon name="arrow-right" size={16} />
              </span>
            </a>
          )}
        </li>
        <li>
          {stage && sp ? (
            <a className="nowtile" href={toHash({ kind: 'prep', stage: stage.id })} data-testid="now-prep">
              <span className="nowtile__label">방학 준비 · {stage.when}</span>
              <span className="nowtile__main nowtile__main--text">{stage.title}</span>
              <span className="nowtile__sub">{stage.items.find((i) => !study.state.checks.includes(checkKey(stage.id, i.title)))?.title ?? '이 시기 준비를 모두 체크했어요.'}</span>
              <span className="nowtile__cta">
                {sp.done} / {sp.total} 완료 <Icon name="arrow-right" size={16} />
              </span>
            </a>
          ) : (
            <a className="nowtile" href={toHash({ kind: 'prep' })} data-testid="now-prep">
              <span className="nowtile__label">방학 준비</span>
              <span className="nowtile__main nowtile__main--text">{year === null ? '내 학년을 골라 주세요' : '시기별 준비 보기'}</span>
              <span className="nowtile__sub">
                {year === null ? '학년을 고르면 다가오는 방학에 할 것을 여기에 보여 줘요.' : '입학 전부터 졸업 전까지 방학마다 해 두면 좋은 것.'}
              </span>
              <span className="nowtile__cta">
                전체 보기 <Icon name="arrow-right" size={16} />
              </span>
            </a>
          )}
        </li>
      </ul>
      <BackupBar />
    </Reveal>
  )
}
