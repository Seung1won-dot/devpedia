import type { Category, Course } from '../../types'
import { OPTION_COUNT, QUIZ_SIZE } from '../../lib/quiz'
import { SCOPE_ALL, SCOPE_REVIEW, SCOPE_STARRED, courseScope } from '../../lib/quizScope'
import { SectionHead } from '../SectionHead'
import { Icon } from '../Icon'

interface Props {
  scope: string
  onScope: (scope: string) => void
  courses: readonly Course[]
  categories: readonly Category[]
  /** 오늘 복습할 카드 수 */
  dueCount: number
  /** 고른 범위에서 낼 수 있는 문제 수 */
  available: number
  /** 다음 복습이 언제인지 ("내일", "3일 뒤"). 잡힌 일정이 없으면 null */
  nextReview: string | null
  onStart: () => void
}

/** 고른 범위에서 낼 문제가 없을 때, 범위에 맞춰 이유를 알려 준다 */
function emptyNote(scope: string, nextReview: string | null): string {
  if (scope === SCOPE_REVIEW) {
    if (!nextReview) return '아직 복습할 카드가 없어요. 카드를 읽거나 다른 범위로 퀴즈를 풀면 내일부터 생겨요.'
    return `오늘 복습할 카드는 다 했어요. 다음 복습은 ${nextReview}${nextReview === '내일' ? '이에요' : '예요'}.`
  }
  if (scope === SCOPE_STARRED) return '별표한 용어가 없어요. 용어 페이지에서 별표를 누르거나 다른 범위를 골라 주세요.'
  return '이 범위에서는 낼 수 있는 문제가 없어요. 다른 범위를 골라 주세요.'
}

/** 퀴즈 첫 화면: 범위를 고르고 시작한다 */
export function QuizSetup({ scope, onScope, courses, categories, dueCount, available, nextReview, onStart }: Props) {
  const count = Math.min(QUIZ_SIZE, available)
  return (
    <>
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
            <select value={scope} onChange={(e) => onScope(e.target.value)}>
              <option value={SCOPE_ALL}>전체 분야</option>
              <option value={SCOPE_STARRED}>별표한 용어</option>
              <option value={SCOPE_REVIEW}>오늘 복습할 카드 ({dueCount})</option>
              {courses.length > 0 && (
                <optgroup label="과목 (로드맵)">
                  {courses.map((c) => (
                    <option key={c.id} value={courseScope(c.id)}>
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
          {available > 0 ? `낼 수 있는 문제 ${available}개 중 ${count}문제를 무작위로 내요.` : emptyNote(scope, nextReview)}
        </p>
        <div className="quiz__actions">
          <button type="button" className="btn btn--primary" onClick={onStart} disabled={available === 0}>
            시작하기
          </button>
        </div>
        <p className="quiz__note">
          답한 카드는 복습 일정에 올라가요. 맞히면 3일 → 7일 → 14일 → 30일 뒤에, 틀리면 내일 다시 나와요. 기록은 이 기기의 브라우저에만 남아요.
        </p>
      </div>
    </>
  )
}
