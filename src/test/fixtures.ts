import type { BodyBundle, Bundle, Category, Curriculum, Term, TermBody } from '../types'

export const CATEGORIES: Category[] = [
  { code: 'network', name: '네트워크', icon: '🌐', description: '', order: 0 },
  { code: 'infra', name: '서버 & 인프라 & 클라우드', icon: '🖧', description: '', order: 1 },
  { code: 'ai', name: 'AI / ML / LLM', icon: '🤖', description: '', order: 2 },
]

export function makeTerm(over: Partial<Term> & { id: string }): Term {
  return {
    term: over.id,
    aliases: [],
    category: 'infra',
    tags: [],
    level: 1,
    kind: 'concept',
    related: [],
    backlinks: [],
    seeAlso: [],
    status: 'published',
    created: '2026-09-25',
    updated: '2026-09-25',
    definition: `${over.id} 정의.`,
    ...over,
  }
}

export function makeBody(over: Partial<TermBody> = {}): TermBody {
  return {
    definitionHtml: '정의.',
    analogyHtml: '<p>비유.</p>',
    exampleHtml: '<pre><code class="language-bash">예시</code></pre>',
    confusionsHtml: null,
    searchText: '',
    ...over,
  }
}

export const TERMS: Term[] = [
  makeTerm({
    id: 'reverse-proxy', term: '리버스 프록시', aliases: ['Reverse Proxy', '역방향 프록시'], category: 'infra', level: 2,
    tags: ['서버운영', 'HTTPS'], related: ['port', 'ssh'], backlinks: ['port'],
    definition: '외부 요청을 대신 받아 뒤의 서버로 나눠 전달하는 중간 서버.',
  }),
  makeTerm({
    id: 'ssh', term: 'SSH', aliases: ['Secure Shell', '시큐어 셸'], category: 'infra', level: 1, tags: ['원격접속'],
    related: ['port'], backlinks: ['reverse-proxy'], definition: '암호화된 통신으로 원격 접속하는 프로토콜.',
  }),
  makeTerm({
    id: 'port', term: '포트', aliases: ['Port', '포트 번호'], category: 'network', level: 1, tags: ['TCP/IP'],
    related: ['reverse-proxy'], backlinks: ['reverse-proxy', 'ssh'], definition: '한 컴퓨터 안에서 서비스를 구분하는 번호.',
  }),
  makeTerm({
    id: 'rag', term: 'RAG', aliases: ['Retrieval-Augmented Generation', '검색 증강 생성'], category: 'ai', level: 2, tags: ['LLM', '검색'],
    related: ['embedding'], definition: 'LLM 이 답하기 전에 관련 문서를 먼저 검색해서 같이 읽게 하는 기법.',
  }),
]

export const BODIES: Record<string, TermBody> = {
  'reverse-proxy': makeBody({
    definitionHtml: '외부 요청을 <strong>대신 받아</strong> 뒤의 서버로 나눠 전달하는 중간 서버.',
    searchText: '안내 데스크 Caddy',
  }),
  ssh: makeBody({ definitionHtml: '암호화된 통신으로 원격 접속하는 프로토콜.', analogyHtml: '<p>열쇠 달린 뒷문.</p>', searchText: '열쇠 달린 뒷문' }),
  port: makeBody({ definitionHtml: '한 컴퓨터 안에서 서비스를 구분하는 번호.', searchText: 'SSH 는 22번 포트를 쓴다' }),
  rag: makeBody({ definitionHtml: 'LLM 이 답하기 전에 관련 문서를 먼저 검색해서 같이 읽게 하는 기법.', searchText: '오픈북 시험' }),
}

export const BODY_MAP = new Map(Object.entries(BODIES))

export const CURRICULUM: Curriculum = {
  years: [
    { year: 1, title: '기초', summary: '첫 해.' },
    { year: 3, title: '핵심 전공', summary: '셋째 해.' },
  ],
  courses: [
    {
      id: 'net-basics', year: 1, track: 'foundation', name: '네트워크 기초', aka: ['인터넷 개론'],
      summary: '주소와 포트.', why: '뒤 과목의 바탕.', prereq: [],
      units: [{ title: '주소', goal: '포트를 설명할 수 있다.', terms: ['port'] }],
    },
    {
      id: 'server-ops', year: 3, track: 'core', name: '서버 운영', aka: [],
      summary: '원격 접속과 프록시.', why: '서비스를 띄우려면 필요하다.', prereq: ['net-basics'],
      units: [
        { title: '원격 접속', goal: 'SSH 로 접속할 수 있다.', terms: ['ssh', 'port'] },
        { title: '프록시', goal: '리버스 프록시를 설명할 수 있다.', terms: ['reverse-proxy'] },
      ],
    },
  ],
  prep: [
    {
      id: 'before-admission', year: 1, slot: 'before', when: '입학 전', title: '겁먹지 않을 만큼만', summary: '3월까지.',
      items: [{ title: '포트 번호 알아 두기', detail: '주소와 포트를 구분한다.', courses: ['net-basics'], terms: ['port'] }],
      skip: '알고리즘 선행.',
    },
    {
      id: 'summer-3', year: 3, slot: 'summer', when: '3학년 여름방학', title: '실전 경험 하나', summary: '인턴 준비.',
      items: [{ title: '원격 접속 연습', detail: '서버에 들어가 본다.', courses: ['server-ops'], terms: ['ssh'] }],
    },
  ],
}

export const BUNDLE: Bundle = {
  version: 1,
  generatedAt: '2026-09-25T00:00:00.000Z',
  categories: CATEGORIES,
  tags: ['서버운영', 'HTTPS', '원격접속', 'TCP/IP', 'LLM', '검색'],
  terms: TERMS,
  stats: {
    total: 4,
    byCategory: { network: 1, infra: 2, ai: 1 },
    byLevel: { 1: 2, 2: 2, 3: 0 },
    byStatus: { draft: 0, review: 0, published: 4 },
    recent: TERMS.map((t) => ({ id: t.id, term: t.term, updated: t.updated })),
    avgRelated: 1.25,
    orphanCount: 0,
  },
  curriculum: CURRICULUM,
}

export const BODY_BUNDLE: BodyBundle = { version: 1, generatedAt: BUNDLE.generatedAt, bodies: BODIES }
