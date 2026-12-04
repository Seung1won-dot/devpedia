---
id: monitor-condition-variable
term: 모니터와 조건 변수
aliases:
  - Monitor
  - Condition Variable
  - 모니터
  - 조건 변수
  - 컨디션 변수
category: os
tags:
  - 동기화
  - 스레드
  - 시스템프로그래밍
level: 3
kind: concept
related:
  - synchronization
  - mutex
  - semaphore
  - classic-sync-problems
  - critical-section
  - thread
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

공유 데이터를 **락 하나로 감싸고**, 조건이 될 때까지 스레드를 재웠다 깨우는 동기화 구조.

## 비유

한 명씩만 들어가는 진료실과 그 앞 대기 의자. 들어갔는데 검사 결과가 아직 없으면 방을 비워 주고 의자에서 기다리다가, 결과가 나왔다고 부르면 다시 줄을 서서 들어간다.

## 예시

스레드 3개를 역순으로 만들어도 0, 1, 2 순서로 출력하게 하는 코드. C 에는 모니터 문법이 없으므로 뮤텍스 + 조건 변수로 직접 만든다.

```c
#include <pthread.h>
#include <stdio.h>

static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t  c = PTHREAD_COND_INITIALIZER;
static int turn = 0;                           // 공유 상태: 지금 누구 차례인가

static void *worker(void *arg) {
    int id = *(int *)arg;
    pthread_mutex_lock(&m);
    while (turn != id)                         // if 가 아니라 while
        pthread_cond_wait(&c, &m);             // 락을 풀고 잠들었다가, 깨면 락을 다시 잡는다
    printf("thread %d\n", id);
    turn++;
    pthread_cond_broadcast(&c);                // 기다리는 스레드를 모두 깨워 조건을 다시 보게 한다
    pthread_mutex_unlock(&m);
    return NULL;
}

int main(void) {
    pthread_t t[3];
    int id[3] = {0, 1, 2};
    for (int i = 2; i >= 0; i--)               // 일부러 역순으로 만든다
        pthread_create(&t[i], NULL, worker, &id[i]);
    for (int i = 0; i < 3; i++) pthread_join(t[i], NULL);
    return 0;
}
```

```text
thread 0
thread 1
thread 2
```

`pthread_cond_wait` 는 "락 해제 + 잠들기" 를 원자적으로 하고, 깨어날 때 락을 다시 잡은 뒤에 반환한다. 이 묶음(락 1개 + 조건 변수 + 공유 데이터)을 언어 문법으로 만든 것이 모니터이며, Java 의 `synchronized` 메서드와 `wait()`/`notifyAll()` 이 그 예다. 운영체제 과목에서는 세마포어 다음에 배우고, 유한 버퍼 문제를 조건 변수 두 개(`not_full`, `not_empty`)로 다시 푼다.

## 헷갈리기 쉬운 것

- **`if` 가 아니라 `while`**: 대부분의 구현(Mesa 방식)은 깨운 쪽이 계속 실행하고 깨어난 쪽은 나중에 락을 다시 잡는다. 그 사이 조건이 다시 거짓이 될 수 있고 이유 없이 깨는 일(spurious wakeup)도 허용되므로 깨어난 뒤 조건을 다시 검사해야 한다. Hoare 방식은 깨어난 쪽이 즉시 실행해 `if` 로 충분하지만 실제 구현에서는 드물다.
- **조건 변수 vs 세마포어**: 세마포어는 카운터가 있어 signal 이 먼저 와도 기억된다. 조건 변수는 기억이 없어, 기다리는 스레드가 없을 때 보낸 signal 은 사라진다. 그래서 `turn` 같은 상태 변수를 따로 두고 그것을 검사한다.
- **signal vs broadcast**: signal 은 하나만, broadcast 는 전부 깨운다. 위 예시에서 signal 을 쓰면 차례가 아닌 스레드만 깨어나 다시 잠들고 모두 멈출 수 있다.
