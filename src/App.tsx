import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LazyMotion, MotionConfig, m } from 'motion/react'
import type { Term } from './types'
import { pageKey, type Route } from './lib/route'
import { RECENT_TERMS_KEY } from './lib/storage'
import { isTyping } from './lib/dom'
import { useBundle, type BundleState } from './hooks/useBundle'
import { useRoute } from './hooks/useRoute'
import { useStars } from './hooks/useStars'
import { useTheme } from './hooks/useTheme'
import { useRecentList } from './hooks/useRecentList'
import { useScrollRestoration } from './hooks/useScrollRestoration'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { EmptyState } from './components/EmptyState'
import { PageSkeleton } from './components/Skeleton'
import { CommandPalette } from './components/CommandPalette'
import { HomePage } from './pages/HomePage'
import { CategoryPage } from './pages/CategoryPage'
import { TermPage } from './pages/TermPage'
import { StarredPage } from './pages/StarredPage'
import { StatsPage } from './pages/StatsPage'
import { QuizPage } from './pages/QuizPage'
import { RoadmapPage } from './pages/RoadmapPage'
import { CoursePage } from './pages/CoursePage'
import { PrepPage } from './pages/PrepPage'
import { useSeen } from './hooks/useSeen'
import { useStudy, type StudyApi } from './hooks/useStudy'
import { isAskable } from './lib/quiz'
import { NotFoundPage } from './pages/NotFoundPage'
import { APP_NAME } from './config'
import { PAGE } from './lib/motion'
import { preloadIntro } from './lib/intro'

type ReadyData = Extract<BundleState, { state: 'ready' }>

export interface PageContext {
  data: ReadyData
  route: Route
  navigate: (r: Route, opts?: { replace?: boolean }) => void
  stars: Set<string>
  toggleStar: (id: string) => void
  /** 읽은 카드 (로드맵 진도) */
  seen: Set<string>
  /** 복습 일정 · 방학 준비 체크 · 내 학년 */
  study: StudyApi
  recentTerms: string[]
  openSearch: () => void
}

function titleFor(route: Route, data: ReadyData): string {
  switch (route.kind) {
    case 'term': {
      const t = data.byId.get(route.id)
      return t ? `${t.term} · ${APP_NAME}` : `찾을 수 없음 · ${APP_NAME}`
    }
    case 'category': {
      const c = data.categories.get(route.code)
      return c ? `${c.name} · ${APP_NAME}` : `찾을 수 없음 · ${APP_NAME}`
    }
    case 'starred':
      return `별표 · ${APP_NAME}`
    case 'stats':
      return `통계 · ${APP_NAME}`
    case 'quiz':
      return `퀴즈 · ${APP_NAME}`
    case 'roadmap':
      return `전공 로드맵 · ${APP_NAME}`
    case 'prep':
      return `방학 준비 · ${APP_NAME}`
    case 'course': {
      const c = data.bundle.curriculum?.courses.find((x) => x.id === route.id)
      return c ? `${c.name} · ${APP_NAME}` : `찾을 수 없음 · ${APP_NAME}`
    }
    case 'notFound':
      return `찾을 수 없음 · ${APP_NAME}`
    default:
      return `${APP_NAME} — 컴공 전공 로드맵과 용어 사전`
  }
}

// 한글 웹폰트(Pretendard 동적 서브셋)는 첫 데이터 화면을 그린 뒤 유휴 시간에 붙인다. 화면에 나온 글자의 조각만 받고(unicode-range),
// 그 전까지는 시스템 한글 폰트로 그린다. 폰트 수백 KB 가 첫 화면(LCP)과 대역폭을 다투지 않게 하려는 것.
// Motion 기능 묶음(domAnimation, gzip 18KB)은 따로 받는다. 앱이 마운트될 때(용어 JSON 을 받는 동안) 요청하므로 첫 데이터 화면 전에 도착한다.
// 서비스 워커가 프리캐시해 재방문·오프라인에서도 바로 열린다.
const loadMotionFeatures = () => import('./lib/motion-features').then((r) => r.default)

const FONT_DELAY_MS = 1500
let fontRequested = false
function loadWebFontWhenIdle() {
  if (fontRequested) return
  fontRequested = true
  const run = () => void import('./styles/fonts/pretendard.css')
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  const whenIdle = () => {
    if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(run, { timeout: 2000 })
    else run()
  }
  // 홈 인트로·화면 전환(최대 약 1초)이 끝나 첫 화면이 자리 잡은 뒤에 받기 시작한다.
  // 저속 모바일에서 한글 조각 수십 개가 인트로·본문 JSON 과 대역폭을 다투면 LCP 가 수 초 늦어진다.
  window.setTimeout(whenIdle, FONT_DELAY_MS)
}

export function App() {
  const data = useBundle()
  const [route, navigate] = useRoute()
  const { stars, toggle: toggleStar } = useStars()
  const { seen, mark: markSeen } = useSeen()
  const study = useStudy()
  const enqueueReview = study.enqueue
  const theme = useTheme()
  const recentTerms = useRecentList(RECENT_TERMS_KEY, 12)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const openSearch = useCallback(() => setPaletteOpen(true), [])
  const closeSearch = useCallback(() => setPaletteOpen(false), [])

  const ready = data.state === 'ready'
  const key = pageKey(route)
  useScrollRestoration(key, ready)

  // 페이지가 바뀌면(첫 로드 제외) 키보드·스크린리더 사용자를 새 본문의 시작으로 옮긴다
  const firstPage = useRef(true)
  useEffect(() => {
    if (firstPage.current) {
      firstPage.current = false
      return
    }
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [key])

  // 단축키: / 또는 ⌘K·Ctrl+K 로 검색 팔레트
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if ((mod && e.key.toLowerCase() === 'k') || (e.key === '/' && !mod && !e.altKey && !isTyping(e.target))) {
        e.preventDefault()
        setPaletteOpen((v) => (mod ? !v : true))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (data.state !== 'loading') loadWebFontWhenIdle()
  }, [data.state])

  // 홈 첫 화면 인트로(anime.js)는 데이터를 받는 동안 따로 받아 둔다 — 첫 번들에 넣지 않는다
  useEffect(() => {
    if (route.kind === 'home') preloadIntro()
  }, [route.kind])

  // 본문이 필요한 화면이면 지금 읽는다 (아니면 useBundle 이 한가할 때 읽는다)
  const needBodies = paletteOpen || route.kind === 'term' || (route.kind === 'category' && Boolean(route.preview))
  useEffect(() => {
    if (data.state === 'ready' && needBodies && !data.bodies) data.requestBodies()
  }, [data, needBodies])

  // 최근 본 용어
  const pushRecent = recentTerms.push
  useEffect(() => {
    if (data.state === 'ready' && route.kind === 'term' && data.byId.has(route.id)) {
      pushRecent(route.id)
      markSeen(route.id)
      // 읽은 카드는 내일 복습 목록에 올린다 (퀴즈로 낼 수 있는 카드만)
      const t = data.byId.get(route.id)
      if (t && isAskable(t)) enqueueReview(route.id)
    }
  }, [data, route, pushRecent, markSeen, enqueueReview])

  useEffect(() => {
    if (data.state === 'ready') document.title = titleFor(route, data)
  }, [data, route])

  const starredCount = useMemo(() => {
    if (data.state !== 'ready') return 0
    let n = 0
    for (const id of stars) if (data.byId.has(id)) n++
    return n
  }, [data, stars])

  let page
  if (data.state === 'loading') {
    page = <PageSkeleton />
  } else if (data.state === 'error') {
    page = (
      <div className="container page">
        <EmptyState
          asPage
          icon="inbox"
          title="용어 데이터를 불러오지 못했어요"
          hint={`terms.json 을 읽을 수 없습니다 (${data.message}). 네트워크를 확인하거나, 개발 중이라면 npm run build:terms 를 실행하세요.`}
          action={
            <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
              다시 시도
            </button>
          }
        />
      </div>
    )
  } else {
    const courses = data.bundle.curriculum?.courses ?? []
    const ctx: PageContext = { data, route, navigate, stars, toggleStar, seen, study, recentTerms: recentTerms.list, openSearch }
    switch (route.kind) {
      case 'home':
        page = <HomePage ctx={ctx} />
        break
      case 'category': {
        const cat = data.categories.get(route.code)
        page = cat ? <CategoryPage ctx={ctx} category={cat} preview={route.preview} /> : <NotFoundPage ctx={ctx} what="분야" name={route.code} />
        break
      }
      case 'term': {
        const t: Term | undefined = data.byId.get(route.id)
        page = t ? <TermPage ctx={ctx} term={t} /> : <NotFoundPage ctx={ctx} what="용어" name={route.id} />
        break
      }
      case 'starred':
        page = <StarredPage ctx={ctx} />
        break
      case 'stats':
        page = <StatsPage ctx={ctx} />
        break
      case 'quiz':
        if (route.course && !courses.some((c) => c.id === route.course)) page = <NotFoundPage ctx={ctx} what="과목" name={route.course} />
        else if (route.code && !data.categories.has(route.code)) page = <NotFoundPage ctx={ctx} what="분야" name={route.code} />
        else page = <QuizPage key={route.review ? 'review' : 'quiz'} ctx={ctx} code={route.code} course={route.course} review={route.review} />
        break
      case 'roadmap':
        page = <RoadmapPage ctx={ctx} />
        break
      case 'prep': {
        const stages = data.bundle.curriculum?.prep ?? []
        if (route.stage && stages.length > 0 && !stages.some((s) => s.id === route.stage)) page = <NotFoundPage ctx={ctx} what="페이지" name={`prep/${route.stage}`} />
        else page = <PrepPage ctx={ctx} stage={route.stage} />
        break
      }
      case 'course': {
        const c = courses.find((x) => x.id === route.id)
        page = c ? <CoursePage ctx={ctx} course={c} /> : <NotFoundPage ctx={ctx} what="과목" name={route.id} />
        break
      }
      default:
        page = <NotFoundPage ctx={ctx} what="페이지" name={route.path} />
    }
  }

  return (
    <LazyMotion features={loadMotionFeatures}>
      <MotionConfig reducedMotion="user">
        <div className="app">
          <a
            className="skip-link"
            href="#main"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('main')?.focus()
            }}
          >
            본문으로 건너뛰기
          </a>
          <Header
            route={route}
            categories={ready ? data.bundle.categories : []}
            counts={ready ? data.bundle.stats.byCategory : {}}
            starredCount={starredCount}
            onOpenSearch={openSearch}
            themePref={theme.pref}
            onCycleTheme={theme.cycle}
          />
          <main id="main" className="main" tabIndex={-1}>
            {/* 화면 전환: 새 화면만 짧게 떠오른다 (나가는 화면은 기다리지 않는다 — 스크롤 복원과 다투지 않게) */}
            <m.div key={key} className="page-enter" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={PAGE}>
              {page}
            </m.div>
          </main>
          {data.state !== 'loading' && <Footer generatedAt={ready ? data.bundle.generatedAt : null} />}
          {paletteOpen && <CommandPalette data={data} onClose={closeSearch} navigate={navigate} recentTerms={recentTerms.list} />}
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
