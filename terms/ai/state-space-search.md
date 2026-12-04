---
id: state-space-search
term: 상태 공간 탐색
aliases:
  - State Space Search
  - 상태공간 탐색
  - 탐색 문제
  - Search Problem
category: ai
tags: [ML기초, 탐색, 그래프]
level: 2
kind: concept
related: [bfs-dfs, graph, a-star, minimax, constraint-satisfaction, backtracking]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

문제를 **상태와 행동의 그래프**로 바꿔 시작에서 목표까지의 경로를 찾는 방법.

## 비유

지도 없이 미로를 푸는 일이다. 지금 서 있는 칸이 상태, 갈 수 있는 방향이 행동이고, 미로 전체를 미리 그려 두지 않고 걸어가면서 갈림길을 하나씩 펼쳐 본다.

## 예시

물통 문제: 4L 통과 3L 통만으로 정확히 2L 를 만든다. 탐색 문제는 다섯 가지를 정하면 끝난다.

```text
상태       (a, b) = 4L 통의 물, 3L 통의 물
초기 상태  (0, 0)
행동       채우기 2가지, 비우기 2가지, 옮겨 붓기 2가지
목표 검사  a == 2 또는 b == 2
경로 비용  행동 한 번에 1
```

```python
from collections import deque

def solve(cap_a=4, cap_b=3, goal=2):
    start = (0, 0)
    parent, queue = {start: None}, deque([start])
    while queue:
        a, b = state = queue.popleft()
        if goal in state:                         # 목표 검사
            path = []
            while state is not None:
                path.append(state); state = parent[state]
            return path[::-1]
        t1, t2 = min(a, cap_b - b), min(b, cap_a - a)
        for nxt in [(cap_a, b), (a, cap_b), (0, b), (a, 0),      # 채우기·비우기
                    (a - t1, b + t1), (a + t2, b - t2)]:         # 옮겨 붓기
            if nxt not in parent:                 # 이미 본 상태는 다시 넣지 않는다
                parent[nxt] = state; queue.append(nxt)

print(solve())   # [(0, 0), (0, 3), (3, 0), (3, 3), (4, 2)]
```

3L 통을 채워 4L 통에 붓고, 다시 채워 4L 통이 찰 때까지 부으면 3L 통에 2L 가 남는다(행동 4번). 가능한 (a, b) 조합은 5 × 4 = 20개지만 실제로 도달할 수 있는 상태는 14개뿐이고, 그래프를 미리 만들지 않고 행동을 적용해 그때그때 만들어 냈다는 점이 일반 그래프 알고리즘과 다르다. BFS 는 비용이 모두 같을 때 최단 해를 주고, 큐를 스택으로 바꾸면 DFS, 우선순위 큐로 바꾸면 균일 비용 탐색과 A\* 가 된다. 인공지능 과목의 첫 단원이며, 8-퍼즐·선교사와 식인종·경로 계획 문제가 모두 같은 틀로 풀린다.

## 헷갈리기 쉬운 것

- **상태 vs 노드**: 상태는 세계의 모습 (a, b) 이고, 노드는 탐색 트리의 한 점으로 상태에 부모·경로 비용·깊이가 붙은 것이다. 같은 상태가 서로 다른 경로로 여러 노드에 나타날 수 있다.
- **트리 탐색 vs 그래프 탐색**: 방문한 상태를 기억하지 않으면(트리 탐색) (0, 0) → (4, 0) → (0, 0) 처럼 같은 상태를 끝없이 다시 펼친다. 위 코드의 `parent` 가 방문 집합 역할을 한다.
- **무정보 탐색 vs 정보 탐색**: BFS·DFS·균일 비용 탐색은 목표가 어느 쪽인지 모르고 펼친다. 목표까지 남은 거리의 추정치(휴리스틱)를 쓰면 정보 탐색이다.
- **완전성 vs 최적성**: 완전성은 해가 있으면 반드시 찾는다는 뜻, 최적성은 찾은 해의 비용이 최소라는 뜻이다. DFS 는 무한히 깊은 공간에서 둘 다 보장하지 못한다.
