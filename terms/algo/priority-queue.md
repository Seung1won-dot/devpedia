---
id: priority-queue
term: 우선순위 큐
aliases:
  - Priority Queue
  - 우선 순위 큐
  - 우선순위 대기열
  - PQ
category: algo
tags:
  - 트리
  - 선형구조
  - 면접
  - 코딩테스트
level: 2
kind: concept
related:
  - heap
  - stack-queue
  - abstract-data-type
  - dijkstra
  - mst
  - scheduling-algorithms
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

넣은 순서와 상관없이 **가장 급한 원소**가 먼저 나오는 추상 자료형.

## 비유

응급실 대기열이다. 먼저 온 순서가 아니라 위급한 환자부터 진료하고, 새 환자가 오면 위급도에 맞는 자리에 끼어든다.

## 예시

연산은 둘이다: 삽입(insert)과 최솟값 꺼내기(delete-min). 구현 방법에 따라 비용이 다르다.

| 구현 | 삽입 | 최솟값 꺼내기 |
| :-- | :-- | :-- |
| 정렬 안 된 배열 | O(1) | O(n) |
| 정렬된 배열 | O(n) | O(1) |
| 이진 힙 | O(log n) | O(log n) |

```c
#include <stdio.h>

int h[16], n = 0;                        // h[1..n] 을 쓴다. 부모 i/2, 자식 2i, 2i+1

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

void push(int x) {
    h[++n] = x;                          // 맨 끝에 넣고
    for (int i = n; i > 1 && h[i] < h[i / 2]; i /= 2)
        swap(&h[i], &h[i / 2]);          // 부모보다 작으면 올라간다
}

int pop(void) {
    int top = h[1];
    h[1] = h[n--];                       // 마지막 원소를 루트로 옮기고
    for (int i = 1, c; (c = 2 * i) <= n; i = c) {
        if (c < n && h[c + 1] < h[c]) c++;   // 두 자식 중 작은 쪽
        if (h[i] <= h[c]) break;
        swap(&h[i], &h[c]);              // 자식보다 크면 내려간다
    }
    return top;
}

int main(void) {
    int in[] = {5, 3, 8, 1, 4};
    for (int i = 0; i < 5; i++) push(in[i]);
    while (n > 0) printf("%d ", pop());  // 1 3 4 5 8
    printf("\n");
    return 0;
}
```

```text
push 5 → [5]
push 3 → [5 3]       → 3 이 부모 5 보다 작아 교환           → [3 5]
push 8 → [3 5 8]
push 1 → [3 5 8 1]   → 1 이 부모 5, 다시 부모 3 과 교환     → [1 3 8 5]
push 4 → [1 3 8 5 4] (부모 3 보다 크므로 그대로)
pop    → 1 을 꺼내고 끝의 4 를 루트로 [4 3 8 5] → 작은 자식 3 과 교환 → [3 4 8 5]
```

힙 배열은 전체가 정렬되어 있지 않다(`[1 3 8 5 4]`). 루트가 최소라는 것만 보장하고, 그 덕에 두 연산이 모두 트리 높이인 O(log n) 에 끝난다. 다익스트라·프림 알고리즘은 "아직 확정 안 된 것 중 가장 가까운 정점" 을, 운영체제 스케줄러는 "우선순위가 가장 높은 프로세스" 를, 허프만 코딩은 "빈도가 가장 낮은 두 노드" 를 이 자료형으로 꺼낸다.

## 헷갈리기 쉬운 것

- **우선순위 큐 vs 힙**: 우선순위 큐는 "가장 급한 것을 꺼낸다" 는 명세(ADT)이고, 힙은 그 명세를 구현하는 자료구조다. 균형 이진 탐색 트리로도 구현할 수 있다.
- **큐 vs 우선순위 큐**: 큐는 먼저 넣은 것이 먼저 나온다(FIFO). 우선순위 큐에서는 넣은 순서가 의미 없고, 우선순위가 같은 원소끼리의 순서도 보장되지 않는다.
- **최소 힙 vs 최대 힙**: Python `heapq` 와 Java `PriorityQueue` 는 최소 힙, C++ `std::priority_queue` 는 기본이 최대 힙이다. 언어를 바꿀 때 가장 자주 틀리는 부분이다.
- **꺼내기는 O(log n), 임의 원소 찾기는 O(n)**: 힙은 최솟값만 빨리 준다. "값 x 가 들어 있는가" 는 전체를 훑어야 한다.
