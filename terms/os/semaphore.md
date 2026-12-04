---
id: semaphore
term: 세마포어
aliases:
  - Semaphore
  - 세마포
  - 카운팅 세마포어
  - 이진 세마포어
  - P/V 연산
category: os
tags:
  - 동기화
  - 시스템프로그래밍
  - 면접
level: 2
kind: concept
related:
  - mutex
  - critical-section
  - synchronization
  - monitor-condition-variable
  - classic-sync-problems
  - deadlock
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

**정수 카운터**와 wait·signal 두 원자적 연산으로 동시 접근 수와 실행 순서를 제어하는 도구.

## 비유

열쇠가 N 개 걸린 열쇠걸이. 들어갈 때 하나 가져가고 나올 때 걸어 두며, 열쇠가 없으면 누가 걸어 줄 때까지 기다린다.

## 예시

교재의 정의(대기 큐를 쓰는 구현)와, 초깃값 S = 2 에서 프로세스 셋이 차례로 들어올 때의 값 변화.

```text
wait(S):   S = S - 1;  if (S < 0) 호출한 프로세스를 대기 큐에 넣고 재운다     // P 연산
signal(S): S = S + 1;  if (S <= 0) 대기 큐에서 하나를 꺼내 깨운다            // V 연산

연산          S     상태
(초기)        2
P1 wait       1     P1 진입
P2 wait       0     P2 진입
P3 wait      -1     P3 대기 (음수의 절댓값 = 기다리는 프로세스 수)
P1 signal     0     P3 깨어나 진입
P2 signal     1
P3 signal     2
```

초깃값을 0 으로 두면 "A 가 끝난 뒤에 B" 처럼 **순서를 강제**하는 데 쓸 수 있다.

```c
#include <fcntl.h>
#include <pthread.h>
#include <semaphore.h>
#include <stdio.h>

static sem_t *s;                      // 초깃값 0

static void *a(void *arg) { printf("A\n"); sem_post(s); return NULL; }   // signal
static void *b(void *arg) { sem_wait(s); printf("B\n"); return NULL; }   // wait

int main(void) {
    s = sem_open("/demo_order", O_CREAT, 0600, 0);
    pthread_t ta, tb;
    pthread_create(&tb, NULL, b, NULL);   // B 를 먼저 만들어도
    pthread_create(&ta, NULL, a, NULL);
    pthread_join(ta, NULL);
    pthread_join(tb, NULL);               // 출력은 항상 A 다음 B
    sem_close(s);
    sem_unlink("/demo_order");
    return 0;
}
```

여러 번 실행해도 출력은 `A` 다음 `B` 다. 초깃값 1 은 상호 배제, N 은 동시 접근 수 제한, 0 은 순서 맞추기에 쓴다. 운영체제 과목의 생산자-소비자·식사하는 철학자 문제가 모두 이 두 연산으로 풀이되고, 데이터베이스 커넥션 풀의 "동시 N 개" 제한도 같은 구조다.

## 헷갈리기 쉬운 것

- **이진 세마포어 vs 뮤텍스**: 둘 다 0/1 이지만 뮤텍스는 잠근 스레드만 풀 수 있고(소유권), 세마포어는 다른 스레드가 signal 해도 된다. 위 예시처럼 순서를 맞추는 일은 뮤텍스로 못 한다.
- **P/V 이름**: P 가 wait(감소), V 가 signal(증가)이다. POSIX 에서는 `sem_wait`, `sem_post`.
- **wait 순서와 교착**: 세마포어 두 개를 서로 반대 순서로 wait 하면 교착이 생긴다. 세마포어는 교착을 막아 주지 않는다.
- **`sem_init` vs `sem_open`**: 리눅스 교재는 이름 없는 세마포어(`sem_init`)를 주로 쓰지만 macOS 는 이를 지원하지 않아, 위 코드는 이름 있는 세마포어를 썼다.
