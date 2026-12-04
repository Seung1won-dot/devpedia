import { useEffect } from 'react'
import type { PrepStage } from '../types'
import type { PageContext } from '../App'
import { toHash } from '../lib/route'
import { EMPTY_CURRICULUM } from '../lib/curriculum'
import { checkKey, stageProgress } from '../lib/study'
import { Breadcrumb } from '../components/Breadcrumb'
import { SectionHead } from '../components/SectionHead'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icon'

/** 화면의 섹션 id — 주소(#/prep/<id>)로 들어오면 여기로 스크롤한다 */
export const stageAnchor = (id: string) => `prep-${id}`

function Stage({ stage, ctx }: { stage: PrepStage; ctx: PageContext }) {
  const { data, seen, study } = ctx
  const done = stageProgress(stage, study.state.checks)
  const checks = new Set(study.state.checks)
  const courses = data.bundle.curriculum?.courses ?? []
  const hid = `h-${stageAnchor(stage.id)}`
  return (
    <section id={stageAnchor(stage.id)} className="section prep__stage" aria-labelledby={hid}>
      <SectionHead id={hid} eyebrow={stage.when} title={stage.title} lead={stage.summary} aside={<span data-testid={`prep-count-${stage.id}`}>{done.done} / {done.total} 완료</span>} />
      <ol className="prep__items">
        {stage.items.map((item, i) => {
          const linkedCourses = item.courses.map((id) => courses.find((c) => c.id === id)).filter((c) => c !== undefined)
          const linkedTerms = item.terms.map((id) => data.byId.get(id)).filter((t) => t !== undefined)
          const key = checkKey(stage.id, item.title)
          const checked = checks.has(key)
          return (
            <li key={item.title} className={`prep__item${checked ? ' is-done' : ''}`}>
              <button
                type="button"
                className="prep__check"
                role="checkbox"
                aria-checked={checked}
                aria-label={`${item.title} — 했어요`}
                onClick={() => study.toggleCheck(key)}
              >
                {checked ? <Icon name="check" size={16} /> : <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>}
              </button>
              <div className="prep__body">
                <h3 className="prep__title">{item.title}</h3>
                <p className="prep__detail">{item.detail}</p>
                {linkedCourses.length > 0 && (
                  <p className="prep__links">
                    <span className="prep__linklabel">이어지는 과목</span>
                    {linkedCourses.map((c) => (
                      <a key={c.id} className="chip" href={toHash({ kind: 'course', id: c.id })}>
                        {c.name}
                      </a>
                    ))}
                  </p>
                )}
                {linkedTerms.length > 0 && (
                  <p className="prep__links">
                    <span className="prep__linklabel">같이 읽을 카드</span>
                    {linkedTerms.map((t) => (
                      <a key={t.id} className={`chip${seen.has(t.id) ? ' is-seen' : ''}`} href={toHash({ kind: 'term', id: t.id })}>
                        {t.term}
                        {seen.has(t.id) && <span className="sr-only"> (읽음)</span>}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {stage.skip && (
        <p className="prep__skip">
          <strong>지금은 안 해도 되는 것</strong>
          {stage.skip}
        </p>
      )}
    </section>
  )
}

/** 입학 전·방학 준비 — 학년 사이의 빈 시간에 해 두면 다음 학기가 쉬워지는 것. */
export function PrepPage({ ctx, stage }: { ctx: PageContext; stage?: string }) {
  const cur = ctx.data.bundle.curriculum ?? EMPTY_CURRICULUM
  const stages = cur.prep ?? []
  const crumbs = (
    <Breadcrumb
      items={[{ label: '홈', href: toHash({ kind: 'home' }) }, { label: '로드맵', href: toHash({ kind: 'roadmap' }) }, { label: '방학 준비' }]}
    />
  )

  useEffect(() => {
    if (!stage) return
    const el = document.getElementById(stageAnchor(stage))
    if (!el) return
    const raf = requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(raf)
  }, [stage])

  if (stages.length === 0) {
    return (
      <div className="container page">
        {crumbs}
        <EmptyState
          asPage
          icon="inbox"
          title="준비 가이드를 불러오지 못했어요"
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
    <div className="container page prep">
      {crumbs}
      <SectionHead
        level={1}
        size="lg"
        className="sechead--page"
        eyebrow="방학 · 입학 전 준비"
        title="학기 사이에 해 두면 좋은 것"
        lead="입학 전부터 졸업 전까지, 방학마다 무엇을 해 두면 다음 학기가 쉬워지는지 시기 순서로 정리했어요. 한 것은 번호를 눌러 체크해 두세요. 전부 할 필요는 없고, 시기마다 한두 가지만 골라도 충분해요."
        aside={`${stages.length}개 시기`}
      />

      <nav className="prep__nav" aria-label="시기 바로 가기">
        <ol>
          {stages.map((s) => (
            <li key={s.id}>
              <a href={toHash({ kind: 'prep', stage: s.id })} aria-current={s.id === stage ? 'true' : undefined}>
                <span className="prep__navwhen">{s.when}</span>
                <span className="prep__navtitle">{s.title}</span>
                <span className="prep__navcount">
                  {stageProgress(s, ctx.study.state.checks).done} / {s.items.length}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {stages.map((s) => (
        <Stage key={s.id} stage={s} ctx={ctx} />
      ))}

      <p className="roadmap__foot">
        학교·전형·기업마다 일정과 요건이 달라요. 졸업 요건, 인턴·공채 일정, 자격증 응시 자격은 학과 사무실과 공식 공고에서 꼭 다시 확인하세요.{' '}
        <a className="prep__back" href={toHash({ kind: 'roadmap' })}>
          과목 로드맵으로 <Icon name="arrow-right" size={14} />
        </a>
      </p>
    </div>
  )
}
