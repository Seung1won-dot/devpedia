# 디자인 토큰 대비 측정 (WCAG 2.x)

`src/styles/tokens.css` 의 텍스트 조합. 반투명 글자색(`--text-2`, `--text-3`)과 반투명 배경(`--accent-soft`, `--mark-bg`)은 해당 면 위에 합성한 값으로 계산했다. 난이도 막대(`--meter-on`)는 비텍스트 기준 3.0.

- 2026-12-08 지금 팔레트(세이지 그린 `#8cc4a0` / 라이트 `#2d6a47`, 배경 `#09090b` / `#fafaf9`)로 표 전체를 다시 계산했다. WCAG 2.x 상대 휘도 공식 그대로.
- 이전 측정값(2026-10-11 오렌지 `#ff8e20`, 2026-10-03 앰버 `#f2b84b`)은 git 이력에 있다.

| 테마 | 글자 | 배경 | 대비 | 기준 | 결과 |
| :-- | :-- | :-- | --: | :-- | :-- |
| dark | `--text` | `--bg` | 19.90 | AA 4.5 | AAA |
| dark | `--text` | `--surface-1` | 18.56 | AA 4.5 | AAA |
| dark | `--text` | `--surface-2` | 17.56 | AA 4.5 | AAA |
| dark | `--text` | `--surface-3` | 16.06 | AA 4.5 | AAA |
| dark | `--text-2` | `--bg` | 10.27 | AA 4.5 | AAA |
| dark | `--text-2` | `--surface-1` | 9.87 | AA 4.5 | AAA |
| dark | `--text-2` | `--surface-2` | 9.51 | AA 4.5 | AAA |
| dark | `--text-2` | `--surface-3` | 8.91 | AA 4.5 | AAA |
| dark | `--text-3` | `--bg` | 6.46 | AA 4.5 | AA |
| dark | `--text-3` | `--surface-1` | 6.37 | AA 4.5 | AA |
| dark | `--text-3` | `--surface-2` | 6.23 | AA 4.5 | AA |
| dark | `--text-3` | `--surface-3` | 5.95 | AA 4.5 | AA |
| dark | `--accent` | `--bg` | 9.97 | AA 4.5 | AAA |
| dark | `--accent` | `--surface-1` | 9.29 | AA 4.5 | AAA |
| dark | `--accent` | `--surface-2` | 8.79 | AA 4.5 | AAA |
| dark | `--accent` | `--surface-3` | 8.04 | AA 4.5 | AAA |
| dark | `--accent` | `--accent-soft on --surface-1` | 7.83 | AA 4.5 | AAA |
| dark | `--on-accent` | `--accent` | 8.97 | AA 4.5 | AAA |
| dark | `--mark-text` | `--mark-bg on --surface-1` | 9.65 | AA 4.5 | AAA |
| dark | `--text` | `--accent-soft on --surface-1` | 15.63 | AA 4.5 | AAA |
| dark | `--text` | `--mark-bg on --surface-1` | 11.88 | AA 4.5 | AAA |
| dark | `--meter-on` | `--surface-1` | 13.28 | AA 비텍스트 3.0 | AAA |
| dark | `--meter-on` | `--surface-2` | 12.57 | AA 비텍스트 3.0 | AAA |
| light | `--text` | `--bg` | 17.14 | AA 4.5 | AAA |
| light | `--text` | `--surface-1` | 17.90 | AA 4.5 | AAA |
| light | `--text` | `--surface-2` | 16.11 | AA 4.5 | AAA |
| light | `--text` | `--surface-3` | 14.72 | AA 4.5 | AAA |
| light | `--text-2` | `--bg` | 6.96 | AA 4.5 | AA |
| light | `--text-2` | `--surface-1` | 7.11 | AA 4.5 | AAA |
| light | `--text-2` | `--surface-2` | 6.75 | AA 4.5 | AA |
| light | `--text-2` | `--surface-3` | 6.44 | AA 4.5 | AA |
| light | `--text-3` | `--bg` | 5.64 | AA 4.5 | AA |
| light | `--text-3` | `--surface-1` | 5.74 | AA 4.5 | AA |
| light | `--text-3` | `--surface-2` | 5.50 | AA 4.5 | AA |
| light | `--text-3` | `--surface-3` | 5.30 | AA 4.5 | AA |
| light | `--accent` | `--bg` | 6.16 | AA 4.5 | AA |
| light | `--accent` | `--surface-1` | 6.43 | AA 4.5 | AA |
| light | `--accent` | `--surface-2` | 5.79 | AA 4.5 | AA |
| light | `--accent` | `--surface-3` | 5.29 | AA 4.5 | AA |
| light | `--accent` | `--accent-soft on --surface-1` | 5.57 | AA 4.5 | AA |
| light | `--on-accent` | `--accent` | 6.43 | AA 4.5 | AA |
| light | `--mark-text` | `--mark-bg on --surface-1` | 10.04 | AA 4.5 | AAA |
| light | `--text` | `--accent-soft on --surface-1` | 15.51 | AA 4.5 | AAA |
| light | `--text` | `--mark-bg on --surface-1` | 14.27 | AA 4.5 | AAA |
| light | `--meter-on` | `--surface-1` | 11.57 | AA 비텍스트 3.0 | AAA |
| light | `--meter-on` | `--surface-2` | 10.42 | AA 비텍스트 3.0 | AAA |

가장 낮은 값: 라이트 `--accent` on `--surface-3` 5.29, 다크 `--text-3` on `--surface-3` 5.95 — 46개 조합 전부 AA(4.5) 이상이다.

라이트 테마의 `--accent` 는 다크의 밝은 그린(`#8cc4a0`)을 그대로 쓰면 흰 배경에서 글자로 읽히지 않아 `#2d6a47` 로 어둡게 잡았다. 밝은 그린은 `--mark-bg`(형광펜)처럼 배경에만 남겼다.
