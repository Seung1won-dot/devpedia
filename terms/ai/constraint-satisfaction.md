---
id: constraint-satisfaction
term: 제약 만족 문제
aliases:
  - Constraint Satisfaction Problem
  - CSP
  - 제약 충족 문제
  - 제약만족문제
category: ai
tags: [ML기초, 탐색, 그래프]
level: 2
kind: concept
related: [backtracking, state-space-search, graph, np-complete, recursion]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

변수마다 **허용된 값 중 하나**를 골라 모든 조건을 동시에 지키는 배정을 찾는 문제.

## 비유

시간표 짜기와 같다. 과목(변수)마다 넣을 수 있는 교시(값)가 정해져 있고, "같은 교수의 두 과목은 같은 교시에 못 넣는다" 같은 조건을 전부 지키는 배치를 찾아야 한다.

## 예시

호주 지도 색칠: 7개 지역을 세 가지 색으로 칠하되 맞닿은 지역은 색이 달라야 한다. 변수 = 지역, 도메인 = {R, G, B}, 제약 = 이웃한 두 변수의 값이 다름.

```python
neighbors = {
    "WA": ["NT", "SA"], "NT": ["WA", "SA", "Q"], "SA": ["WA", "NT", "Q", "NSW", "V"],
    "Q": ["NT", "SA", "NSW"], "NSW": ["Q", "SA", "V"], "V": ["SA", "NSW"], "T": [],
}
colors = ["R", "G", "B"]

def backtrack(assign):
    if len(assign) == len(neighbors):
        return assign
    var = next(v for v in neighbors if v not in assign)      # 아직 색이 없는 변수
    for c in colors:
        if all(assign.get(n) != c for n in neighbors[var]):  # 제약 검사
            result = backtrack({**assign, var: c})
            if result:
                return result
    return None                                              # 막힘 → 되돌아감

print(backtrack({}))
# {'WA': 'R', 'NT': 'G', 'SA': 'B', 'Q': 'R', 'NSW': 'G', 'V': 'R', 'T': 'R'}
```

색을 무작정 조합하면 3⁷ = 2187 가지를 봐야 하지만, 변수를 하나씩 정하면서 제약을 어기는 값을 곧바로 버리면 대부분의 조합은 만들어지지도 않는다(조건을 만족하는 해는 18개). `colors` 를 두 가지로 줄이면 WA·NT·SA 가 서로 모두 맞닿아 있어 `None` 이 나온다.

손으로 풀 때 쓰는 두 가지 가속 기법도 시험에 나온다. WA=R 로 정한 직후 **전방 검사**를 하면 이웃 NT·SA 의 도메인에서 R 이 지워져 {G, B} 가 되고, NT=G 까지 정하면 SA 는 {B} 하나만 남는다. 이렇게 남은 값이 가장 적은 변수를 먼저 고르는 규칙이 **MRV 휴리스틱**이다. 스도쿠, N-퀸, 시간표·배차 문제가 같은 틀이고, 인공지능 과목에서 탐색 다음 단원으로 다룬다.

## 헷갈리기 쉬운 것

- **일반 상태 공간 탐색 vs CSP**: 일반 탐색에서 상태는 속을 볼 수 없는 덩어리지만, CSP 는 상태가 "변수 = 값" 의 묶음이라는 구조를 이용한다. 그래서 문제마다 휴리스틱을 새로 만들지 않고 MRV·전방 검사 같은 범용 기법을 쓸 수 있다.
- **전방 검사 vs 아크 일관성(AC-3)**: 전방 검사는 방금 값을 정한 변수의 이웃 도메인만 줄인다. 아크 일관성은 줄어든 도메인이 다시 다른 변수에 미치는 영향까지 전파한다.
- **MRV vs LCV**: MRV 는 **어느 변수**를 먼저 정할지(남은 값이 가장 적은 것), LCV 는 그 변수에 **어느 값**을 먼저 넣을지(이웃의 선택지를 가장 덜 줄이는 것)를 정한다.
- **만족 vs 최적화**: CSP 는 조건을 모두 지키는 해가 하나라도 있으면 된다. "가장 좋은" 해를 찾으려면 목적 함수를 더한 제약 최적화 문제가 된다.
