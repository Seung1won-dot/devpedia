---
id: reduction
term: 환원
aliases:
  - Reduction
  - 다항 시간 환원
  - Polynomial-Time Reduction
  - 사상 환원
  - 귀착
category: theory
tags:
  - 계산이론
  - 복잡도
level: 3
kind: concept
related:
  - np-complete
  - p-vs-np
  - decidability
  - halting-problem
  - euler-hamilton-path
  - big-o
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

문제 A 의 입력을 **문제 B 의 입력으로 바꿔**, B 를 푸는 방법으로 A 를 푸는 기법.

## 비유

**통역을 끼고 전문가에게 묻기**. 내 질문을 전문가의 언어로 옮길 수만 있으면 전문가가 아는 만큼 나도 답을 얻고, 거꾸로 내 질문이 어려운 것이라면 전문가의 분야도 그만큼 어렵다.

## 예시

A ≤p B ("A 는 B 로 다항 시간 환원된다")는 다음을 만족하는 변환 f 가 있다는 뜻이다.

```text
(1) f 는 다항 시간에 계산된다
(2) x 가 A 의 "예" 입력  ⇔  f(x) 가 B 의 "예" 입력
```

독립 집합(서로 간선이 없는 정점 k 개가 있는가)을 클리크(서로 모두 이어진 정점 k 개가 있는가)로 환원한다. 변환은 간선 유무를 뒤집은 여그래프를 만드는 것이다. G 에서 서로 간선이 없는 정점들은 여그래프에서 서로 모두 이어지므로 (2) 가 양방향으로 성립하고, 정점 쌍을 한 번씩 보면 되므로 O(V²) 이다.

```python
from itertools import combinations
V = [1, 2, 3, 4, 5]
E = {(1,2), (2,3), (3,4), (4,5), (2,4)}
adj = lambda u, v: (u, v) in E or (v, u) in E

def has_clique(V, adj, k):                     # B 의 풀이기(여기서는 완전 탐색)
    return any(all(adj(u, v) for u, v in combinations(S, 2)) for S in combinations(V, k))

def has_independent_set(V, adj, k):            # A ≤p B: 입력만 바꿔 B 의 풀이기를 부른다
    co_adj = lambda u, v: not adj(u, v)        # 여그래프
    return has_clique(V, co_adj, k)

print(has_independent_set(V, adj, 3), has_independent_set(V, adj, 4))   # True False
```

크기 3 의 독립 집합은 {1, 3, 5} 하나이고, 여그래프에서는 1-3, 1-5, 3-5 가 모두 간선이라 삼각형이 된다.

A ≤p B 에서 두 방향의 결론이 나온다.

```text
B 가 쉽다(P 에 속한다)        →  A 도 쉽다        알고리즘을 얻는 방향
A 가 어렵다(NP-난해)          →  B 도 어렵다      어려움을 증명하는 방향
```

문제 X 가 NP-완전임을 보이는 증명은 두 단계다. X 가 NP 에 속함(답의 검증이 다항 시간)을 보이고, 이미 NP-완전으로 알려진 문제를 X 로 환원한다. 쿡-레빈 정리가 SAT 를 첫 NP-완전 문제로 세운 뒤 SAT → 3-SAT → 독립 집합 → 정점 덮개처럼 환원이 이어져 목록이 늘어났다. 결정 불가능성 증명도 같은 틀이며, 그때는 변환이 다항 시간일 필요 없이 계산 가능하기만 하면 된다. 알고리즘 과목에서는 이분 매칭을 최대 유량으로 바꿔 푸는 것처럼 "아는 문제로 바꿔 풀기"로 먼저 만난다.

## 헷갈리기 쉬운 것

- **환원의 방향**: X 가 어렵다는 것을 보이려면 **알려진 어려운 문제를 X 로** 환원한다. X 를 SAT 로 환원하는 것은 X 가 NP 에 속한다는 것 정도만 말해 줄 뿐 어려움의 증거가 아니다.
- **A ≤p B 읽는 법**: "A 는 B 보다 어렵지 않다"다. 부등호의 작은 쪽이 쉬운 쪽이다.
- **⇔ 의 양쪽**: "예 → 예"만 보이고 끝내면 불완전하다. "f(x) 가 예이면 x 도 예"(아니오 → 아니오)까지 보여야 한다.
- **변환의 비용**: 변환이 지수 시간이면 다항 시간 환원이 아니다. 변환 결과의 크기도 입력의 다항식 이내여야 한다.
