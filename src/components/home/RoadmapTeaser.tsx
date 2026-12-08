import type { PageContext } from '../../App'
import { EMPTY_CURRICULUM, courseTermIds, progressOf } from '../../lib/curriculum'
import { toHash } from '../../lib/route'
import { Icon } from '../Icon'
import { SectionHead } from '../SectionHead'
import { Reveal } from '../Reveal'

/** 홈의 로드맵 입구: 학년 네 칸. 읽던 과목이 있으면 그 과목으로 바로 간다. */
export function RoadmapTeaser({ ctx }: { ctx: PageContext }) {
  const cur = ctx.data.bundle.curriculum ?? EMPTY_CURRICULUM
  if (cur.courses.length === 0) return null
  // 읽기 시작했지만 다 읽지 않은 첫 과목
  const resume = cur.courses.find((c) => {
    const p = progressOf(courseTermIds(c), ctx.seen)
    return p.done > 0 && p.done < p.total
  })
  return (
    <Reveal className="section" aria-labelledby="h-roadmap">
      <SectionHead
        id="h-roadmap"
        size="lg"
        eyebrow="전공 로드맵"
        title="컴퓨터공학 4년, 과목 순서대로"
        lead="무엇을 어떤 순서로 배우는지부터. 과목마다 단원 순서대로 카드를 읽고, 과목 퀴즈로 확인하세요."
        aside={`${cur.courses.length}과목`}
      />
      <ul className="yeargrid">
        {cur.years.map((y) => {
          const courses = cur.courses.filter((c) => c.year === y.year)
          const p = progressOf([...new Set(courses.flatMap(courseTermIds))], ctx.seen)
          return (
            <li key={y.year}>
              <a className="yeartile" href={toHash({ kind: 'roadmap' })}>
                <span className="yeartile__year">{y.year}학년</span>
                <span className="yeartile__title">{y.title}</span>
                <span className="yeartile__courses">{courses.map((c) => c.name).join(' · ')}</span>
                <span className="yeartile__foot">
                  {courses.length}과목 · 카드 {p.total}장{p.done > 0 ? ` · ${p.done}장 읽음` : ''}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      <p className="yeargrid__more">
        {resume && (
          <a className="btn btn--primary" href={toHash({ kind: 'course', id: resume.id })}>
            읽던 과목 이어서: {resume.name} <Icon name="arrow-right" size={16} />
          </a>
        )}
        <a className="btn" href={toHash({ kind: 'roadmap' })}>
          로드맵 전체 보기
        </a>
        {(cur.prep?.length ?? 0) > 0 && (
          <a className="btn" href={toHash({ kind: 'prep' })}>
            방학 · 입학 전 준비
          </a>
        )}
      </p>
    </Reveal>
  )
}
