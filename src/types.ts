// scripts/(빌드) 와 src/(앱) 가 공유하는 유일한 데이터 계약.
// 빌드가 public/terms.json(인덱스) + public/terms-body.json(본문)으로 내보내고, 앱이 그대로 읽는다.
// 인덱스만으로 목록·검색·카드 헤더를 그리고, 본문은 첫 화면 뒤에 받아 상세와 본문 검색에 쓴다.

export type Level = 1 | 2 | 3
export type Status = 'draft' | 'review' | 'published'
/** 개념 · 도구 · 프로토콜/표준/포맷 · 설계/운영 패턴 · 지표 · 법/규제/인증 */
export type Kind = 'concept' | 'tool' | 'protocol' | 'pattern' | 'metric' | 'regulation'

export interface Category {
  code: string
  name: string
  icon: string
  description: string
  /** 홈·분야 메뉴에서 묶어 보이는 이름 (taxonomy/categories.yml 의 group) */
  group?: string
  order: number
}

/** 목록·검색·카드 헤더에 필요한 가벼운 필드 (terms.json) */
export interface Term {
  id: string
  term: string
  aliases: string[]
  category: string
  tags: string[]
  level: Level
  kind: Kind
  related: string[]
  backlinks: string[]
  seeAlso: string[]
  status: Status
  created: string
  updated: string
  /** 한 줄 정의 plain text (검색·목록용) */
  definition: string
}

/** 빌드 시 렌더한 본문 HTML 과 검색용 plain text (terms-body.json) */
export interface TermBody {
  /** 한 줄 정의 inline markdown 렌더 */
  definitionHtml: string
  analogyHtml: string
  exampleHtml: string
  confusionsHtml: string | null
  /** 비유·예시·헷갈리기 쉬운 것 plain text (본문 검색용) */
  searchText: string
}

export interface Stats {
  total: number
  byCategory: Record<string, number>
  byLevel: Record<Level, number>
  byStatus: Record<Status, number>
  recent: { id: string; term: string; updated: string }[]
  avgRelated: number
  orphanCount: number
}

/** 과목의 성격. 학교마다 필수 지정은 다르므로 "대부분의 학교에서 어떻게 다루는가"로 나눈다. */
export type CourseTrack = 'foundation' | 'core' | 'elective'

/** 과목 안의 한 단원: 이 순서대로 읽으면 되는 카드 묶음 */
export interface CourseUnit {
  title: string
  /** 이 단원을 마치면 설명할 수 있어야 하는 것 (한 문장) */
  goal: string
  terms: string[]
}

export interface Course {
  id: string
  year: 1 | 2 | 3 | 4
  track: CourseTrack
  name: string
  /** 학교에 따라 쓰는 다른 과목명 */
  aka: string[]
  summary: string
  /** 왜 배우는지, 뒤의 어떤 과목·일에 쓰이는지 */
  why: string
  /** 먼저 들어 두면 좋은 과목 id */
  prereq: string[]
  units: CourseUnit[]
}

export interface CurriculumYear {
  year: 1 | 2 | 3 | 4
  title: string
  summary: string
}

export interface PrepItem {
  title: string
  detail: string
  /** 이어지는 과목 id */
  courses: string[]
  /** 같이 읽을 카드 id */
  terms: string[]
}

/** 입학 전·방학에 해 두면 좋은 것 한 묶음 */
export interface PrepStage {
  id: string
  /** 이 준비가 향하는 학년 */
  year: 1 | 2 | 3 | 4
  /** before: 그 학년이 시작되기 전 겨울 · summer: 그 학년의 여름방학 */
  slot: 'before' | 'summer'
  /** 화면에 보이는 시기 이름 ("입학 전", "1학년 여름방학") */
  when: string
  title: string
  summary: string
  items: PrepItem[]
  /** 지금은 안 해도 되는 것 */
  skip?: string
}

/** 전공 로드맵 (taxonomy/curriculum.yml). 학년 → 과목 → 단원 → 카드 */
export interface Curriculum {
  years: CurriculumYear[]
  courses: Course[]
  /** 예전에 캐시된 terms.json 에는 없을 수 있다 */
  prep?: PrepStage[]
}

export interface Bundle {
  version: 1
  generatedAt: string
  categories: Category[]
  tags: string[]
  terms: Term[]
  stats: Stats
  /** 예전에 캐시된 terms.json 에는 없을 수 있다 */
  curriculum?: Curriculum
}

export interface BodyBundle {
  version: 1
  generatedAt: string
  bodies: Record<string, TermBody>
}
