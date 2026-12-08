import { useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { m } from 'motion/react'
import type { Category, Term } from '../types'
import type { PageContext } from '../App'
import { EMPTY_CURRICULUM, courseTermIds, nextUnseen, progressOf } from '../lib/curriculum'
import { checkKey, daysBetween, loadStudy, nextDue, stageFor, stageProgress, type MyYear } from '../lib/study'
import { isAskable } from '../lib/quiz'
import { backupFileName, buildBackup, importBackup, parseBackup } from '../lib/backup'
import { loadSeen } from '../lib/seen'
import { loadStars } from '../lib/stars'
import { toHash } from '../lib/route'
import { dailyTerm, englishName, levelCounts, recentlyAdded, representative, LEVEL_LABEL, LEVELS } from '../lib/terms'
import { groupCategories } from '../lib/groups'
import { TermCard } from '../components/TermCard'
import { LevelMeter } from '../components/LevelMeter'
import { Icon } from '../components/Icon'
import { SectionHead } from '../components/SectionHead'
import { Reveal } from '../components/Reveal'
import { canObserve, EASE_OUT } from '../lib/motion'
import { playHeroIntro, shouldPlayIntro } from '../lib/intro'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

function LevelMix({ counts, total }: { counts: Record<1 | 2 | 3, number>; total: number }) {
  const label = LEVELS.map((l) => `${LEVEL_LABEL[l]} ${counts[l]}`).join(', ')
  return (
    <span className="mix" role="img" aria-label={`난이도 비율: ${label}`} title={label}>
      {LEVELS.map((l) => (
        <span key={l} className={`mix__seg mix__seg--${l}`} style={{ flexGrow: counts[l] || 0, flexBasis: 0 }} />
      ))}
      {total === 0 && <span className="mix__seg" style={{ flexGrow: 1 }} />}
    </span>
  )
}

// 분야 타일: 그룹이 화면에 들어오면 타일이 순서대로 떠오른다 (그룹당 한 번)
const TILE = { hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } } }
const TILE_LIST = { hidden: {}, shown: { transition: { staggerChildren: 0.04 } } }

function TileList({ children }: { children: ReactNode }) {
  const view = canObserve() ? { whileInView: 'shown', viewport: { once: true, margin: '0px 0px -10% 0px' } } : { animate: 'shown' }
  return (
    <m.ul className="catgrid" variants={TILE_LIST} initial="hidden" {...view}>
      {children}
    </m.ul>
  )
}

/** 제목을 단어 → 글자 조각으로 나눈다. 글자는 화면에만 쓰고, 스크린리더는 원문 한 줄을 읽는다. */
function SplitTitle({ text, accent }: { text: string; accent?: string }) {
  const words = text.split(' ')
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            <span className={`hero__word${accent && w.startsWith(accent) ? ' hero__word--accent' : ''}`}>
              {Array.from(w).map((ch, ci) => (
                <span key={ci} className="hero__char">
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </>
  )
}

function CategoryTile({ cat, terms }: { cat: Category; terms: Term[] }) {
  const counts = levelCounts(terms)
  const reps = representative(terms, 3)
  return (
    <m.li className="cattile" variants={TILE}>
      <a className="cattile__link" href={toHash({ kind: 'category', code: cat.code })}>
        <span className="cattile__name">{cat.name}</span>
      </a>
      <span className="cattile__count">{terms.length}</span>
      <LevelMix counts={counts} total={terms.length} />
      <p className="cattile__reps">{reps.map((t) => t.term).join(' · ')}</p>
    </m.li>
  )
}

function TermRail({ eyebrow, title, terms, ctx, more }: { eyebrow: string; title: string; terms: Term[]; ctx: PageContext; more?: { href: string; label: string } }) {
  const hid = useId()
  return (
    <Reveal className="section" aria-labelledby={hid}>
      <SectionHead
        id={hid}
        eyebrow={eyebrow}
        title={title}
        aside={
          more && (
            <a className="section__more" href={more.href}>
              {more.label} <Icon name="arrow-right" size={14} />
            </a>
          )
        }
      />
      <ul className="grid grid--cards grid--rail">
        {terms.map((t) => (
          <li key={t.id}>
            <TermCard term={t} category={ctx.data.categories.get(t.category)} compact />
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

const YEAR_OPTIONS: { value: Exclude<MyYear, null>; label: string }[] = [
  { value: 0, label: '입학 전' },
  { value: 1, label: '1학년' },
  { value: 2, label: '2학년' },
  { value: 3, label: '3학년' },
  { value: 4, label: '4학년' },
]

/**
 * 홈의 "지금 할 일": 오늘 복습 · 이어서 읽을 카드 · 이번 방학 준비.
 * 내용은 누구에게나 같지만 이 세 칸은 내 기록(읽은 카드·퀴즈 결과·체크·학년)으로 만든다.
 */
function TodayPanel({ ctx }: { ctx: PageContext }) {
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
            <span className="nowtile__sub">
              {dueCount > 0
                ? '전에 읽었거나 퀴즈에서 본 카드예요. 맞히면 간격이 늘어나요.'
                : nextIn !== null
                  ? `오늘은 끝났어요. 다음 복습은 ${nextIn <= 1 ? '내일' : `${nextIn}일 뒤`}예요.`
                  : '카드를 읽거나 퀴즈를 풀면 내일부터 복습할 카드가 생겨요.'}
            </span>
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

/** 기록을 파일로 내보내고, 다른 기기에서 만든 파일을 지금 기록에 합친다. */
function BackupBar() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState('')

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(buildBackup(loadStudy(), loadSeen(), loadStars()), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName()
    a.click()
    URL.revokeObjectURL(url)
    setNote('기록 파일을 내려받았어요. 다른 기기에서 "가져오기"로 합칠 수 있어요.')
  }

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    let text: string
    try {
      text = await file.text()
    } catch {
      setNote('파일을 읽지 못했어요. 다시 골라 주세요.')
      return
    }
    const backup = parseBackup(text)
    if (!backup) {
      setNote('devpedia 기록 파일이 아니에요. 여기서 내보낸 .json 파일을 골라 주세요.')
      return
    }
    // added 가 0 이어도 복습 일정이 앞선 쪽으로 바뀌었을 수 있다. 그때 화면을 다시 읽지 않으면
    // 화면이 쥐고 있던 옛 기록이 다음 저장 때 합친 기록을 덮어쓴다.
    const { changed } = importBackup(backup)
    if (!changed) {
      setNote('새로 더할 기록이 없어요. 이미 같은 기록이에요.')
      return
    }
    // 읽은 카드 · 별표 · 복습 일정을 쓰는 화면이 모두 새 기록을 읽도록 다시 연다
    window.location.reload()
  }

  return (
    <div className="backupbar">
      <span className="backupbar__label">기록 옮기기</span>
      <button type="button" className="btn btn--ghost btn--sm" onClick={exportFile} data-testid="backup-export">
        내보내기
      </button>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()} data-testid="backup-import">
        가져오기
      </button>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importFile} data-testid="backup-file" aria-label="기록 파일 고르기" />
      <span className="backupbar__note" role="status">
        {note}
      </span>
    </div>
  )
}

/** 홈의 로드맵 입구: 학년 네 칸. 읽던 과목이 있으면 그 과목으로 바로 간다. */
function RoadmapTeaser({ ctx }: { ctx: PageContext }) {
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

export function HomePage({ ctx }: { ctx: PageContext }) {
  const { data, stars, recentTerms, openSearch } = ctx
  const { terms, categories, stats } = data.bundle

  const today = useMemo(() => dailyTerm(terms, new Date()), [terms])
  const byCat = useMemo(() => {
    const m = new Map<string, Term[]>()
    for (const t of terms) {
      const list = m.get(t.category)
      if (list) list.push(t)
      else m.set(t.category, [t])
    }
    return m
  }, [terms])
  const recentViewed = recentTerms.map((id) => data.byId.get(id)).filter((t): t is Term => Boolean(t)).slice(0, 6)
  const starred = terms.filter((t) => stars.has(t.id))
  const added = useMemo(() => recentlyAdded(terms, 6), [terms])
  const todayCat = today ? data.categories.get(today.category) : undefined
  const courseCount = data.bundle.curriculum?.courses.length ?? 0

  // 첫 화면 인트로 (anime.js): 페인트 전에 숨겨 두고, 글자 하나씩 떠오르게 한다. 세션당 한 번.
  const heroRef = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = heroRef.current
    if (!el || !shouldPlayIntro()) return
    el.classList.add('is-intro')
    return playHeroIntro(el)
  }, [])

  return (
    <div className="home">
      <section className="hero" ref={heroRef}>
        <div className="container hero__inner">
          <p className="hero__eyebrow" data-intro>
            컴공 전공 로드맵 · 용어 사전
          </p>
          <h1 className="hero__title">
            <SplitTitle text="전공 4년을, 순서대로." accent="순서대로" />
          </h1>
          <p className="hero__lead" data-intro>1~4학년 과목을 단원 순서로 읽고, 과목 퀴즈로 확인하세요. 카드마다 한 줄 정의 · 비유 · 예시 · 헷갈리기 쉬운 것.</p>
          <button type="button" className="hero__search" onClick={openSearch} aria-haspopup="dialog" data-intro>
            <Icon name="search" size={20} />
            <span className="hero__placeholder">SSH, 리버스 프록시, ㄹㅂㅅ …</span>
            <span className="hero__keys" aria-hidden="true">
              <kbd>/</kbd>
              <span>또는</span>
              <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd>
              <kbd>K</kbd>
            </span>
            <span className="sr-only">용어 검색 열기</span>
          </button>
          <p className="hero__stats" data-intro>
            <strong>{stats.total}</strong>개 용어 · <strong>{categories.length}</strong>개 분야 · 한글·영문·약어·초성 검색
          </p>
          {courseCount > 0 && (
            <p className="hero__actions" data-intro>
              <a className="btn btn--primary" href={toHash({ kind: 'roadmap' })}>
                로드맵에서 시작하기 <Icon name="arrow-right" size={16} />
              </a>
              <span className="hero__actionsnote">{courseCount}과목 · 읽은 만큼 진도가 쌓여요</span>
            </p>
          )}
        </div>
      </section>

      <div className="container home__body">
        <TodayPanel ctx={ctx} />

        {today && (
          <Reveal className="section" aria-labelledby="h-today">
            <SectionHead
              id="h-today"
              eyebrow={new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
              title="오늘의 용어"
              aside="매일 자정에 바뀝니다"
            />
            <a className="today" href={toHash({ kind: 'term', id: today.id })}>
              <span className="today__meta">
                {todayCat && (
                  <span className="today__cat">
                    {todayCat.name}
                  </span>
                )}
                <LevelMeter level={today.level} showLabel />
              </span>
              <span className="today__term">{today.term}</span>
              {englishName(today) && <span className="today__en">{englishName(today)}</span>}
              <span className="today__def">{today.definition}</span>
              <span className="today__cta">
                읽어 보기 <Icon name="arrow-right" size={16} />
              </span>
            </a>
          </Reveal>
        )}

        <RoadmapTeaser ctx={ctx} />

        {recentViewed.length > 0 && <TermRail eyebrow="이 기기에서" title="최근 본 용어" terms={recentViewed} ctx={ctx} />}
        {starred.length > 0 && (
          <TermRail
            eyebrow="복습"
            title="별표한 용어"
            terms={starred.slice(0, 6)}
            ctx={ctx}
            more={starred.length > 6 ? { href: toHash({ kind: 'starred' }), label: `${starred.length}개 모두 보기` } : { href: toHash({ kind: 'starred' }), label: '별표 목록' }}
          />
        )}

        <Reveal className="section" aria-label="분야">
          <SectionHead
            size="lg"
            eyebrow="분야"
            title={
              <>
                {categories.length}개 분야를 한 화면에
              </>
            }
            lead="CS 기초부터 서버·인프라, AI, 의료 IT까지. 그룹별로 훑어보고 막대로 난이도 분포를 가늠하세요."
            aside={`${stats.total}개 용어`}
          />
          {groupCategories(categories).map((g) => (
            <div key={g.name} className="catgroup">
              <h3 className="catgroup__name">
                {g.name}
                <span className="catgroup__count">{g.categories.length}</span>
              </h3>
              <TileList>
                {g.categories.map((c) => (
                  <CategoryTile key={c.code} cat={c} terms={byCat.get(c.code) ?? []} />
                ))}
              </TileList>
            </div>
          ))}
          <p className="catgrid__legend" aria-hidden="true">
            <span className="mix__seg mix__seg--1" /> 기초 <span className="mix__seg mix__seg--2" /> 중급 <span className="mix__seg mix__seg--3" /> 심화
          </p>
        </Reveal>

        <TermRail eyebrow="새 카드" title="최근 추가된 용어" terms={added} ctx={ctx} more={{ href: toHash({ kind: 'stats' }), label: '통계' }} />
      </div>
    </div>
  )
}
