---
id: classic-sync-problems
term: 고전 동기화 문제
aliases:
  - Classic Synchronization Problems
  - 생산자-소비자 문제
  - 유한 버퍼 문제
  - 독자-저자 문제
  - 식사하는 철학자 문제
category: os
tags:
  - 동기화
  - 스레드
  - 면접
level: 2
kind: concept
related:
  - semaphore
  - monitor-condition-variable
  - deadlock
  - mutex
  - bankers-algorithm
  - synchronization
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

동기화 도구가 제대로 설계됐는지 시험하는 데 쓰는 **세 가지 표준 상황**.

## 비유

운전면허 기능 시험의 정해진 코스. 실제 도로는 아니지만 이 코스에서 사고를 내면 실제 도로에서도 낸다.

## 예시

**생산자-소비자(유한 버퍼)** — 칸이 N 개인 버퍼. 세마포어 3개로 푼다.

```text
empty = N (빈 칸 수), full = 0 (찬 칸 수), mutex = 1

생산자:  wait(empty); wait(mutex);  버퍼에 넣기;  signal(mutex); signal(full);
소비자:  wait(full);  wait(mutex);  버퍼에서 꺼내기;  signal(mutex); signal(empty);
```

**식사하는 철학자** — 철학자 5명, 포크 5개. 모두가 왼쪽 포크부터 집으면 각자 하나씩 쥔 채 서로를 기다리는 교착이 된다. 아래는 **번호가 작은 포크부터** 집게 해서 순환 대기를 없앤 풀이다.

```c
#include <pthread.h>
#include <stdio.h>
#define N 5
static pthread_mutex_t fork_[N];
static int meals[N];

static void *philosopher(void *arg) {
    int i = *(int *)arg, l = i, r = (i + 1) % N;
    int first = l < r ? l : r, second = l < r ? r : l;   // 번호가 작은 포크부터
    for (int k = 0; k < 100000; k++) {
        pthread_mutex_lock(&fork_[first]);
        pthread_mutex_lock(&fork_[second]);
        meals[i]++;                                       // 식사
        pthread_mutex_unlock(&fork_[second]);
        pthread_mutex_unlock(&fork_[first]);
    }
    return NULL;
}

int main(void) {
    pthread_t t[N]; int id[N];
    for (int i = 0; i < N; i++) pthread_mutex_init(&fork_[i], NULL);
    for (int i = 0; i < N; i++) { id[i] = i; pthread_create(&t[i], NULL, philosopher, &id[i]); }
    for (int i = 0; i < N; i++) pthread_join(t[i], NULL);
    for (int i = 0; i < N; i++) printf("%d ", meals[i]);  // 100000 100000 100000 100000 100000
    printf("\n");
    return 0;
}
```

`first = l, second = r` 로 바꿔(모두 왼쪽부터) 실행하면 출력 없이 멈춘다. 철학자 4번만 포크 0 을 먼저 집게 되어 원형 대기가 끊어지는 것이 핵심이다.

**독자-저자** — 읽기는 여럿이 동시에, 쓰기는 혼자만. 독자 수 `readcount` 를 세어 첫 독자가 들어올 때 쓰기 락을 잡고 마지막 독자가 나갈 때 푼다. 독자가 끊이지 않으면 저자가 굶는다(기아).

세 문제는 각각 **버퍼 조율**, **교착**, **기아** 를 대표한다. 운영체제 시험에서는 세마포어 의사코드의 빈칸 채우기로 나오고, 실무에서는 스레드 풀의 작업 큐(생산자-소비자)와 읽기-쓰기 락(독자-저자)으로 다시 만난다.

## 헷갈리기 쉬운 것

- **wait 순서**: 생산자가 `wait(mutex)` 를 `wait(empty)` 보다 먼저 하면, 버퍼가 가득 찼을 때 mutex 를 쥔 채 잠들어 소비자가 들어오지 못하고 교착이 된다. signal 의 순서는 바뀌어도 된다.
- **mutex 하나로는 부족하다**: mutex 는 버퍼를 동시에 건드리는 것만 막는다. "가득 차면 기다림", "비면 기다림" 은 `empty`·`full` 이 맡는다.
- **교착 vs 기아**: 철학자 문제의 실패는 아무도 못 먹는 교착, 독자-저자 문제의 실패는 한쪽만 계속 밀리는 기아다. 교착을 없앤 풀이가 기아까지 없애 주지는 않는다.
