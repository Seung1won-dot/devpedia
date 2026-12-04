import { useMemo } from 'react'
import type { Course } from '../types'
import type { PageContext } from '../App'
import { toHash } from '../lib/route'
import { EMPTY_CURRICULUM, TRACK_HINT, TRACK_LABEL, courseTermIds, percent, progressOf } from '../lib/curriculum'
import { Breadcrumb } from '../components/Breadcrumb'
import { SectionHead } from '../components/SectionHead'
import { EmptyState } from '../components/EmptyState'
import { ProgressBar } from '../components/ProgressBar'
import { Icon } from '../components/Icon'

const TRACKS = ['foundation', 'core', 'elective'] as const

function CourseTile({ course, seen }: { course: Course; seen: ReadonlySet<string> }) {
  const p = progressOf(courseTermIds(course), seen)
  return (
    <a className="ctile" href={toHash({ kind: 'course', id: course.id })}>
      <span className={`ctile__track ctile__track--${course.track}`}>{TRACK_LABEL[course.track]}</span>
      <span className="ctile__name">{course.name}</span>
      <span className="ctile__sum">{course.summary}</span>
      <span className="ctile__foot">
        <span>
          단원 {course.units.length} · 카드 {p.total}
        </span>
        <span className="ctile__done">{p.done > 0 ? `${percent(p)}% 읽음` : '시작 전'}</span>
      </span>
      <ProgressBar done={p.done} total={p.total} label={`${course.name} 진도`} />
    </a>
  )
}

/** 전공 로드맵 — 학년별 과목. 과목을 누르면 단원 순서대로 카드를 읽는다. */
export function RoadmapPage({ ctx }: { ctx: PageContext }) {
  const { data, seen } = ctx
  const cur = data.bundle.curriculum ?? EMPTY_CURRICULUM
  const crumbs = <Breadcrumb items={[{ label: '홈', href: toHash({ kind: 'home' }) }, { label: '로드맵' }]} />

  const all = useMemo(() => [...new Set(cur.courses.flatMap(courseTermIds))], [cur])
  const total = progressOf(all, seen)

  if (cur.courses.length === 0) {
    return (
      <div className="container page">
        {crumbs}
        <EmptyState
          asPage
          icon="inbox"
          title="로드맵을 불러오지 못했어요"
          hint="저장된 데이터가 예전 버전일 수 있어요. 새로고침해 주세요."
          action={
            <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
              새로고침
            </button>
          }
        />
      </div>
    )
  }

  return (
    <div className="container page">
      {crumbs}
      <SectionHead
        level={1}
        size="lg"
        className="sechead--page"
        eyebrow="전공 로드맵"
        title="컴퓨터공학 4년, 과목 순서대로"
        lead="컴퓨터공학·소프트웨어 학과의 교과과정에 공통으로 나오는 과목을 학년 순서로 묶었어요. 과목 안에서는 단원 순서대로 카드를 읽으면 돼요."
        aside={`과목 ${cur.courses.length}개 · 카드 ${total.total}장`}
      />

      <div className="roadmap__top">
        <div className="roadmap__total">
          <p className="roadmap__totalnum" data-testid="roadmap-total">
            <strong>{total.done}</strong> / {total.total}
            <span> 장 읽음</span>
          </p>
          <ProgressBar done={total.done} total={total.total} label="전체 진도" />
          <p className="roadmap__note">용어 카드를 열면 읽은 것으로 기록돼요. 기록은 이 기기의 브라우저에만 남아요.</p>
        </div>
        <dl className="roadmap__legend">
          {TRACKS.map((t) => (
            <div key={t}>
              <dt className={`ctile__track ctile__track--${t}`}>{TRACK_LABEL[t]}</dt>
              <dd>{TRACK_HINT[t]}</dd>
            </div>
          ))}
        </dl>
      </div>

      {cur.years.map((y) => {
        const courses = cur.courses.filter((c) => c.year === y.year)
        if (courses.length === 0) return null
        const stages = (cur.prep ?? []).filter((s) => s.year === y.year)
        return (
          <section key={y.year} className="section roadmap__year" aria-labelledby={`h-year-${y.year}`}>
            <SectionHead id={`h-year-${y.year}`} eyebrow={`${y.year}학년`} title={y.title} lead={y.summary} aside={`${courses.length}과목`} />
            <ul className="roadmap__grid">
              {courses.map((c) => (
                <li key={c.id}>
                  <CourseTile course={c} seen={seen} />
                </li>
              ))}
            </ul>
            {stages.length > 0 && (
              <p className="roadmap__prep">
                {stages.map((s) => (
                  <a key={s.id} className="roadmap__preplink" href={toHash({ kind: 'prep', stage: s.id })}>
                    <strong>{s.when}</strong> {s.title} <Icon name="arrow-right" size={14} />
                  </a>
                ))}
              </p>
            )}
          </section>
        )
      })}

      <p className="roadmap__foot">
        학교마다 과목 이름·학년·필수 여부가 달라요. 내 학교 교과과정과 이름이 다르면 과목 페이지의 "다른 이름"을 확인하세요.
      </p>
    </div>
  )
}
