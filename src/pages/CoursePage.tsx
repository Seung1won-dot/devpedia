import type { Course, Term } from '../types'
import type { PageContext } from '../App'
import { toHash } from '../lib/route'
import { EMPTY_CURRICULUM, TRACK_LABEL, courseTermIds, followUps, nextUnseen, percent, progressOf } from '../lib/curriculum'
import { Breadcrumb } from '../components/Breadcrumb'
import { SectionHead } from '../components/SectionHead'
import { TermCard } from '../components/TermCard'
import { ProgressBar } from '../components/ProgressBar'
import { Icon } from '../components/Icon'

function CourseLinks({ label, courses }: { label: string; courses: Course[] }) {
  if (courses.length === 0) return null
  return (
    <div className="course__rel">
      <dt>{label}</dt>
      <dd>
        {courses.map((c) => (
          <a key={c.id} className="course__chip" href={toHash({ kind: 'course', id: c.id })}>
            {c.name}
          </a>
        ))}
      </dd>
    </div>
  )
}

/** 과목 하나 — 왜 배우는지, 앞뒤 과목, 단원 순서대로 묶은 카드. */
export function CoursePage({ ctx, course }: { ctx: PageContext; course: Course }) {
  const { data, seen } = ctx
  const cur = data.bundle.curriculum ?? EMPTY_CURRICULUM
  const ids = courseTermIds(course)
  const p = progressOf(ids, seen)
  const nextId = nextUnseen(course, seen)
  const nextTerm = nextId ? data.byId.get(nextId) : undefined
  const prereq = course.prereq.map((id) => cur.courses.find((c) => c.id === id)).filter((c): c is Course => Boolean(c))
  const after = followUps(cur, course.id)

  return (
    <div className="container page">
      <Breadcrumb
        items={[
          { label: '홈', href: toHash({ kind: 'home' }) },
          { label: '로드맵', href: toHash({ kind: 'roadmap' }) },
          { label: course.name },
        ]}
      />
      <SectionHead
        level={1}
        size="lg"
        className="sechead--page"
        eyebrow={`${course.year}학년 · ${TRACK_LABEL[course.track]}`}
        title={course.name}
        lead={course.summary}
        aside={`단원 ${course.units.length} · 카드 ${ids.length}`}
      />

      <div className="course__intro">
        <div className="course__why">
          <h2 className="course__h">왜 배우나요</h2>
          <p>{course.why}</p>
          {course.aka.length > 0 && (
            <p className="course__aka">
              <span>다른 이름</span> {course.aka.join(' · ')}
            </p>
          )}
        </div>
        <div className="course__side">
          <p className="course__pct" data-testid="course-progress">
            <strong>{p.done}</strong> / {p.total} 장 읽음 <span>({percent(p)}%)</span>
          </p>
          <ProgressBar done={p.done} total={p.total} label={`${course.name} 진도`} />
          <div className="course__actions">
            {nextTerm ? (
              <a className="btn btn--primary" href={toHash({ kind: 'term', id: nextTerm.id })}>
                {p.done === 0 ? '첫 카드부터' : '이어서 읽기'}: {nextTerm.term}
                <Icon name="arrow-right" size={16} />
              </a>
            ) : (
              <span className="course__alldone">
                <Icon name="check" size={16} /> 모든 카드를 읽었어요
              </span>
            )}
            <a className="btn" href={toHash({ kind: 'quiz', course: course.id })}>
              이 과목 퀴즈
            </a>
          </div>
          {(prereq.length > 0 || after.length > 0) && (
            <dl className="course__rels">
              <CourseLinks label="먼저 들으면 좋은 과목" courses={prereq} />
              <CourseLinks label="이 과목 다음에" courses={after} />
            </dl>
          )}
        </div>
      </div>

      <ol className="units">
        {course.units.map((u, i) => {
          const terms = u.terms.map((id) => data.byId.get(id)).filter((t): t is Term => Boolean(t))
          const up = progressOf(u.terms, seen)
          return (
            <li key={u.title} className="unit" id={`unit-${i + 1}`}>
              <div className="unit__head">
                <span className="unit__no" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="unit__main">
                  <h2 className="unit__title">
                    <span className="sr-only">{i + 1}단원. </span>
                    {u.title}
                  </h2>
                  <p className="unit__goal">{u.goal}</p>
                </div>
                <span className="unit__count">
                  {up.done} / {up.total}
                </span>
              </div>
              <ul className="grid grid--cards" data-testid="unit-terms">
                {terms.map((t) => (
                  <li key={t.id}>
                    <TermCard term={t} seen={seen.has(t.id)} />
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
