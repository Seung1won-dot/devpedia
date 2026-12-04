---
id: euler-hamilton-path
term: 오일러 경로와 해밀턴 경로
aliases:
  - Eulerian Path
  - Hamiltonian Path
  - 오일러 회로
  - 해밀턴 회로
  - 한붓그리기
category: theory
tags:
  - 이산수학
  - 그래프
  - 복잡도
level: 2
kind: concept
related:
  - graph
  - bfs-dfs
  - np-complete
  - backtracking
  - p-vs-np
  - adjacency-matrix-list
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

그래프의 **모든 간선**을, 또는 **모든 정점**을 정확히 한 번씩 지나는 길.

## 비유

**제설차와 택배 기사**. 제설차는 모든 도로를 한 번씩 훑어야 하고(간선), 택배 기사는 모든 집을 한 번씩 들러야 한다(정점).

## 예시

정점 5 개, 간선 7 개인 무방향 그래프다.

```text
A — B          간선: AB AC BC BD CD CE DE
 \  | \        차수: A=2  B=3  C=4  D=3  E=2
  \ |  \
    C — D      홀수 차수 정점: B, D (2 개)
     \  |
       E
```

연결 그래프에서 오일러 회로는 홀수 차수 정점이 0 개일 때, 오일러 경로는 0 개 또는 2 개일 때만 존재한다. 여기서는 2 개이므로 회로는 없고, B 에서 시작해 D 에서 끝나는(또는 그 반대) 경로만 있다.

```python
edges = [("A","B"),("A","C"),("B","C"),("B","D"),("C","D"),("C","E"),("D","E")]

def euler_path(edges, start):                 # Hierholzer 알고리즘, O(E)
    adj = {}
    for i, (u, v) in enumerate(edges):
        adj.setdefault(u, []).append((v, i)); adj.setdefault(v, []).append((u, i))
    used, stack, path = set(), [start], []
    while stack:
        u = stack[-1]
        while adj[u] and adj[u][-1][1] in used: adj[u].pop()
        if adj[u]:
            v, i = adj[u].pop(); used.add(i); stack.append(v)
        else:
            path.append(stack.pop())          # 더 갈 곳이 없을 때 경로에 넣는다
    return path[::-1]

print("".join(euler_path(edges, "B")))        # BDECBACD — 간선 7 개를 한 번씩
```

해밀턴 쪽은 차수만 세어서는 알 수 없다. 이 그래프에서 정점 순열 5! = 120 개를 모두 검사하면 해밀턴 경로는 A-B-C-D-E 를 포함해 방향을 구분할 때 20 개, 해밀턴 회로는 A-B-D-E-C-A 하나(시작점·방향만 다른 것은 같은 것으로 셈)가 나온다.

오일러 경로의 존재는 차수 계산으로 O(V + E) 에 판정되지만, 해밀턴 경로의 존재 판정은 NP-완전이다. 쾨니히스베르크 다리 문제는 네 지역의 차수가 3, 3, 3, 5 로 모두 홀수여서 오일러 경로가 없다. 알고리즘 과목의 외판원 문제(가중치가 가장 작은 해밀턴 회로)와 계산 이론의 NP-완전성 증명에서 다시 만난다.

## 헷갈리기 쉬운 것

- **간선 vs 정점**: 오일러는 간선을 한 번씩(정점은 여러 번 지나도 된다), 해밀턴은 정점을 한 번씩(안 쓰는 간선이 있어도 된다).
- **경로 vs 회로**: 회로는 시작점으로 돌아온다. 오일러 회로의 조건은 "모든 정점의 차수가 짝수", 경로는 "홀수 차수 정점이 정확히 2 개"까지 허용한다.
- **난이도 차이**: 문제 모양은 비슷하지만 오일러는 다항 시간, 해밀턴은 다항 시간 알고리즘이 알려져 있지 않다. 디랙 정리 같은 충분조건은 있어도 차수 조건처럼 쓰는 필요충분조건은 알려져 있지 않다.
- **방향 그래프의 오일러 회로**: 차수의 홀짝이 아니라 모든 정점에서 진입 차수 = 진출 차수인지를 본다.
