---
id: minimax
term: 미니맥스
aliases:
  - Minimax
  - 최소최대 알고리즘
  - 미니맥스 알고리즘
  - Alpha-Beta Pruning
  - 알파-베타 가지치기
category: ai
tags: [ML기초, 탐색, 트리]
level: 2
kind: concept
related: [state-space-search, tree, bfs-dfs, backtracking, recursion, reinforcement-learning]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

상대가 **최선으로 응수한다고 가정**하고 내가 보장받는 결과가 가장 좋은 수를 고르는 방법.

## 비유

케이크를 내가 자르고 동생이 먼저 고르는 상황이다. 동생이 큰 쪽을 가져갈 것이 분명하므로, 나는 "작은 쪽이 가장 커지도록" 반으로 자른다.

## 예시

MAX(나)가 수 a1·a2·a3 중 하나를 두면 MIN(상대)이 응수하고, 잎의 숫자는 MAX 가 얻는 점수다.

```text
              MAX
        ┌──────┼──────┐
       a1     a2     a3        ← MIN 이 고르는 층
     3 12 8  2 4 6  14 5 2     ← 잎(평가값)

MIN 층: min(3,12,8)=3   min(2,4,6)=2   min(14,5,2)=2
MAX 층: max(3, 2, 2) = 3  → a1 을 둔다
```

```python
import math
tree = [[3, 12, 8], [2, 4, 6], [14, 5, 2]]
visited = []

def alphabeta(node, is_max, alpha=-math.inf, beta=math.inf):
    if isinstance(node, int):
        visited.append(node)
        return node
    best = -math.inf if is_max else math.inf
    for child in node:
        v = alphabeta(child, not is_max, alpha, beta)
        if is_max:
            best = max(best, v); alpha = max(alpha, best)
        else:
            best = min(best, v); beta = min(beta, best)
        if alpha >= beta:            # 이 가지는 선택될 수 없다 → 가지치기
            break
    return best

print(alphabeta(tree, True))   # 3
print(visited)                 # [3, 12, 8, 2, 14, 5, 2]
```

a1 을 다 보면 MAX 는 최소 3 을 확보한다(alpha = 3). a2 에서 첫 잎 2 를 보는 순간 a2 의 값은 2 이하로 정해지므로 나머지 4, 6 은 보지 않는다. a3 는 14, 5 까지는 3 보다 커서 계속 봐야 하고 마지막 2 에서야 탈락한다. 잎 9개 중 7개만 평가했고 결과는 가지치기 없는 미니맥스와 같은 3 이다. a3 의 잎이 2, 5, 14 순서였다면 첫 잎에서 잘려 5개만 본다. 분기 계수 b, 깊이 m 일 때 미니맥스는 O(b^m) 이고, 알파-베타는 수 정렬이 가장 좋을 때 O(b^(m/2)) 로 같은 시간에 두 배 깊이까지 본다. 인공지능 과목의 적대적 탐색 단원에서 다루며, 체스처럼 끝까지 못 보는 게임은 깊이를 제한하고 잎에서 평가 함수를 쓴다.

## 헷갈리기 쉬운 것

- **가지치기는 결과를 바꾸지 않는다**: 알파-베타는 근사가 아니다. 루트의 값은 미니맥스와 항상 같고, 줄어드는 것은 평가하는 노드 수뿐이다.
- **alpha vs beta**: alpha 는 MAX 가 지금까지 확보한 하한, beta 는 MIN 이 확보한 상한이다. alpha ≥ beta 가 되면 그 노드는 선택될 수 없으므로 자른다.
- **수의 순서**: 좋은 수를 먼저 보면 많이 잘리고 나쁜 수부터 보면 하나도 못 자를 수 있다. 그래서 실제 프로그램은 수를 정렬한 뒤 탐색한다.
- **적용 조건**: 두 명이 번갈아 두고, 한쪽의 이득이 곧 상대의 손해이며(제로섬), 정보가 모두 공개된 결정적 게임이 전제다. 주사위가 들어가면 기댓값 노드를 넣은 기대 미니맥스를 쓴다.
