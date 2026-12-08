# Devpedia — 컴공 전공 로드맵과 용어 사전

[![CI](https://github.com/Seung1won-dot/devpedia/actions/workflows/ci.yml/badge.svg)](https://github.com/Seung1won-dot/devpedia/actions/workflows/ci.yml)

IT 용어를 "한 줄 정의 + 비유 + 예시 + 관련 용어" 카드로 정리해 분야별로 훑어보고 검색하는, 서버 없는 정적 웹 사전(PWA)입니다. 용어 뜻만 찾는 일은 AI가 더 빨리 해 주기 때문에, 컴퓨터공학 1~4학년 과목을 단원 순서로 읽고 퀴즈로 확인하는 전공 로드맵을 중심에 두었습니다.

| 항목 | 내용 |
| :-- | :-- |
| 기간 | 2026.09 ~ (설계 문서 2026-09-25, 모션 업그레이드 2026-11-04) |
| 역할 | 개인 프로젝트 |
| 규모 | 용어 카드 936장 · 24개 분야(5개 그룹) |
| 기술 스택 | React 19 · TypeScript · Vite · Motion · anime.js · MiniSearch · vite-plugin-pwa · zod · marked · Vitest |
| 사이트 | <https://seung1won-dot.github.io/devpedia/> (GitHub Pages, GitHub Actions 자동 배포) |
| 상태 | 운영 중 · 카드 936장 중 933장은 검토 대기(`review`) |

<table>
  <tr>
    <td width="50%" valign="top"><b>전공 로드맵</b><br><img src="docs/redesign/screenshots/roadmap-1280.png" alt="로드맵 화면. '70 / 629장 읽음' 진도 막대와 1학년 과목 카드, 과목마다 읽은 비율이 표시된다"></td>
    <td width="50%" valign="top"><b>과목 페이지</b><br><img src="docs/redesign/screenshots/course-1280.png" alt="자료구조 과목 페이지. 왜 배우는지, 읽은 진도, 이어서 읽기와 과목 퀴즈 버튼, 먼저 들으면 좋은 과목, 단원별 카드"></td>
  </tr>
  <tr>
    <td valign="top"><b>퀴즈</b><br><img src="docs/redesign/screenshots/quiz-1280.png" alt="자료구조 과목 퀴즈 1번 문제. 한 줄 정의를 읽고 네 용어 중 하나를 고른다"></td>
    <td valign="top"><b>홈</b><br><img src="docs/redesign/screenshots/home-1280.png" alt="홈 화면. '전공 4년을, 순서대로.' 제목과 검색창, 로드맵 시작 버튼, 아래로 '지금 할 일'"></td>
  </tr>
  <tr>
    <td valign="top"><b>용어 페이지</b><br><img src="docs/redesign/screenshots/term-1280.png" alt="'리버스 프록시' 용어 페이지. 한 줄 정의, 비유, 예시와 오른쪽 목차"></td>
    <td valign="top"><b>검색 팔레트</b><br><img src="docs/redesign/screenshots/palette-1280.png" alt="'프록시'를 검색한 팔레트. 일치하는 글자가 강조된 결과 목록"></td>
  </tr>
</table>

분야 페이지·방학 준비·통계 화면(1280px, 2026-12 촬영)과 2026-10 리디자인 때 찍은 다른 화면 크기(375 · 768 · 1920px) 스크린샷은 [`docs/redesign/screenshots/`](docs/redesign/screenshots/)에 있습니다.

## 목차

- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [시작하기](#시작하기)
- [프로젝트 구조](#프로젝트-구조)
- [더 읽을거리](#더-읽을거리)
- [라이선스](#라이선스)

## 주요 기능

- **전공 로드맵** — 컴퓨터공학 1~4학년 과목 34개를 학년 순서로 묶고, 과목마다 단원 순서대로 카드를 읽습니다. 카드를 열면 읽은 것으로 기록돼 과목·단원별 진도가 보이고, 용어 페이지에는 "다음 카드"가 이어집니다. 과목 구성의 근거는 [docs/roadmap.md](docs/roadmap.md)
- **내 공부 기록** — 읽은 카드는 다음 날, 퀴즈에서 맞힌 카드는 3 → 7 → 14 → 30일 뒤에 다시 나오는 간격 반복 복습(`#/quiz/review`), 방학·입학 전 준비 체크리스트(`#/prep`), 내 학년에 맞춰 오늘 할 일을 골라 주는 홈의 "지금 할 일". 기록은 이 브라우저에만 저장됩니다
- **홈** — 첫 방문 때 제목 글자가 하나씩 떠오르는 인트로, 큰 검색창, 오늘의 용어, 최근 본·별표한 용어, 24개 분야를 5개 그룹으로 묶은 타일(난이도 비율 막대), 최근 추가된 용어
- **분야 페이지** — 스크롤하면 붙는 필터 바(난이도 탭·태그·정렬), ㄱㄴㄷ·A–Z 섹션과 빠른 이동. 1280px 이상에서는 카드를 누르면 오른쪽에 미리보기 패널이 열립니다
- **용어 페이지** — 한 줄 정의·비유·예시·헷갈리기 쉬운 것·관련 용어·역링크, 같은 분야 이전/다음, 넓은 화면 목차
- **검색 팔레트** — `/` 또는 ⌘K·Ctrl+K. 한글·영문·약어·초성(ㄹㅂㅅ → 리버스 프록시) 검색, 오타 허용, 하이라이트, 최근 검색
- **퀴즈** — 한 줄 정의를 읽고 맞는 용어를 고르는 4지선다 10문제. 전체·과목 하나·분야 하나·별표한 용어 중에서 범위를 고르고, 끝나면 분야별 점수와 틀린 용어 카드가 나옵니다. 숫자 키 1–4로도 풉니다
- **통계** — 분야·난이도·카드 종류별 막대 차트. 화면에 들어오면 막대가 자라고, 막대에 올리면 "N개 · 전체의 n%"가 보입니다
- **절제된 모션** — 화면 전환, 섹션 등장, 난이도 탭 밑줄, 별표에만 짧게 움직입니다. 시스템의 "동작 줄이기" 설정을 켜면 이동 애니메이션이 꺼집니다
- **딥링크** — `#/t/ssh`처럼 카드 하나를 바로 여는 공유 링크. 예전 주소(`#ssh`, `#c/os`)도 새 주소로 바뀝니다
- **별표 · 다크/라이트** — 복습할 용어 표시(이 기기에 저장), 시스템 설정을 따르는 테마와 토글
- **PWA** — 홈 화면 설치, 오프라인 열람, 새 버전 안내
- **빌드 시 검증** — 필드·정의 길이·관계·중복·태그를 검사해 규칙을 어긴 카드는 배포되지 않습니다

## 기술 스택

| 기술 | 쓰는 이유 |
| :-- | :-- |
| React + TypeScript + Vite | 해시 라우팅 SPA를 정적 파일로 빌드해 GitHub Pages에 그대로 올립니다 |
| MiniSearch | 서버 없이 브라우저 안에서 가중치·접두·오타 허용 검색 |
| Motion (`motion/react`) | 화면 전환·섹션 등장·탭 밑줄·통계 차트. `LazyMotion`으로 필요할 때만 받습니다 |
| anime.js v4 | 홈 첫 화면 인트로 전용. 홈에 들어올 때만 따로 받습니다 |
| zod · marked | 카드 frontmatter 검증, 마크다운은 빌드 때 한 번만 HTML로 렌더 |
| vite-plugin-pwa | 서비스 워커 프리캐시로 오프라인 열람 |

## 시작하기

Node.js 22 이상이 필요합니다.

```bash
npm install
```

```bash
npm run dev        # 카드 → public/terms.json 생성 후 개발 서버
```

브라우저에서 <http://localhost:5173> 을 엽니다. PWA·오프라인 동작은 빌드 후 미리보기에서 확인합니다.

```bash
npm run build && npm run preview   # http://localhost:4173
```

배포는 `main` 에 push 하면 CI(검증·테스트·빌드)를 거쳐 GitHub Pages 로 자동으로 나갑니다. 처음 한 번 저장소 Settings → Pages → Source 를 "GitHub Actions" 로 바꿔야 합니다 — [배포 설명](docs/architecture.md#배포-github-pages).

| 명령 | 하는 일 |
| :-- | :-- |
| `npm run validate` | 카드 규칙 검사 (`-- --lenient`로 없는 related id를 경고로 낮춤) |
| `npm run build:terms` | 검증 + `public/terms.json` 생성 |
| `npm run build` | 검증 + JSON + Vite 정적 빌드 → `dist/` |
| `npm test` / `npm run typecheck` | Vitest / tsc |
| `npm run check` | validate → typecheck → test → build (CI와 동일) |
| `npm run new -- <category> <id> "<표시 이름>"` | 카드 파일 스캐폴드 |
| `npm run icons` | `public/icon.svg` → PWA PNG 아이콘 |

## 프로젝트 구조

```text
taxonomy/   분야 24개(5개 그룹) · 허용 태그 목록 · 전공 로드맵(curriculum.yml)
terms/      용어 카드 Markdown (<category>/<id>.md) · _inbox.md 수집함
scripts/    카드 검증 · terms.json 빌드 · 스캐폴드 · 아이콘 생성
src/        React 앱 — pages/ · components/ · lib/(검색·한글·라우팅·모션) · styles/
docs/       설계 스펙 · 카드 작성법 · 동작 방식 · 리디자인 기록 · 진행 현황
.github/    CI(검증·테스트·Lighthouse·Pages 배포) · PR 템플릿
```

## 더 읽을거리

- [동작 방식 · 배포](docs/architecture.md) — 데이터 흐름(인덱스·본문 JSON 분리), 딥링크 표, 검색 가중치, 콘텐츠 신뢰 경계, GitHub Pages 설정
- [전공 로드맵 — 구성 근거와 고치는 법](docs/roadmap.md) — 조사한 7개 학과 교과과정, 과목별 빈도, `taxonomy/curriculum.yml` 형식과 검증 규칙
- [카드 쓰는 법 · 분야 목록](docs/cards.md) — 카드 형식, 검증 규칙, 24개 분야 표, 횡단 태그와 `kind`
- [기여 가이드](CONTRIBUTING.md) — 수집 → 초안 → 검토·발행 워크플로, 커밋 규칙
- [리디자인 · 모션 기록](docs/redesign/README.md) — 디자인 토큰과 대비 측정, Lighthouse 결과, 모션 규칙(2026-11)
- [진행 현황 · 카드 추가 기록 · 로드맵](docs/status.md)
- [설계 문서](docs/design/2026-09-25-devpedia-design.md) · [LLM 초안 프롬프트](docs/llm-draft-prompt.md)

## 라이선스

코드는 [MIT](LICENSE), 용어 카드 콘텐츠(`terms/`)는 [CC BY 4.0](terms/LICENSE)입니다.
