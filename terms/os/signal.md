---
id: signal
term: 시그널
aliases:
  - Signal
  - 신호
  - 유닉스 시그널
  - SIGINT
  - 시그널 핸들러
category: os
tags:
  - 시스템프로그래밍
  - 프로세스
  - 리눅스
level: 2
kind: concept
related:
  - ps-kill
  - interrupt
  - process
  - fork-exec
  - zombie-process
  - ipc
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

커널이나 다른 프로세스가 프로세스에 **사건 발생을 비동기로 알리는** 작은 번호 알림.

## 비유

일하는 중에 어깨를 툭 치는 것. 누가 왜 쳤는지는 번호 하나로만 알 수 있고, 하던 일을 잠깐 멈추고 정해 둔 대응을 한 뒤 돌아온다.

## 예시

```c
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

static volatile sig_atomic_t got = 0;

static void on_sigint(int signo) { got = signo; }   // 핸들러는 플래그만 세운다

int main(void) {
    struct sigaction sa;
    memset(&sa, 0, sizeof sa);
    sa.sa_handler = on_sigint;
    sigemptyset(&sa.sa_mask);
    sigaction(SIGINT, &sa, NULL);        // SIGINT 의 기본 동작(종료)을 핸들러로 교체

    kill(getpid(), SIGINT);              // 터미널에서 Ctrl+C 를 누른 것과 같은 시그널
    while (!got) pause();
    printf("caught signal %d\n", got);
    fflush(stdout);

    signal(SIGINT, SIG_DFL);             // 기본 동작으로 복구
    kill(getpid(), SIGINT);              // 이번에는 프로세스가 종료된다
    printf("not reached\n");
    return 0;
}
```

```text
$ ./a.out; echo "exit=$?"
caught signal 2
exit=130
```

두 번째 SIGINT 는 기본 동작대로 프로세스를 끝내므로 `not reached` 는 출력되지 않는다. 셸이 보여 주는 종료 코드 130 은 128 + 시그널 번호 2 다.

| 시그널 | 번호 | 발생 상황 | 기본 동작 |
|---|---|---|---|
| SIGINT | 2 | Ctrl+C | 종료 |
| SIGKILL | 9 | `kill -9` | 종료(핸들러 설치 불가) |
| SIGSEGV | 11 | 잘못된 메모리 접근 | 종료 + 코어 덤프 |
| SIGPIPE | 13 | 읽는 쪽이 닫힌 파이프에 쓰기 | 종료 |
| SIGTERM | 15 | `kill` 의 기본값 | 종료 |
| SIGCHLD | 시스템마다 다름 | 자식 프로세스 종료 | 무시 |

시스템 프로그래밍에서는 SIGCHLD 핸들러에서 `waitpid` 로 좀비를 거두고, 서버는 SIGTERM 을 받아 연결을 정리한 뒤 종료(graceful shutdown)한다. 운영체제 과목에서는 인터럽트·예외와 함께 "비동기 사건 처리" 로 묶어 다룬다.

## 헷갈리기 쉬운 것

- **시그널 vs 인터럽트**: 인터럽트는 하드웨어가 CPU(커널)에 보내는 것, 시그널은 커널이 프로세스에 보내는 소프트웨어 알림이다.
- **SIGKILL·SIGSTOP 은 잡을 수 없다**: 핸들러 설치도 무시도 안 된다. 그래서 정리 작업이 필요한 프로그램에는 SIGTERM 을 먼저 보낸다.
- **핸들러 안에서 `printf` 금지**: 핸들러는 임의의 시점에 끼어들므로 `write` 처럼 async-signal-safe 로 지정된 함수만 안전하다. 플래그만 세우고 본문에서 처리하는 것이 정석이다.
- **같은 시그널은 쌓이지 않는다**: 처리 전에 같은 표준 시그널이 여러 번 와도 대기 표시는 하나뿐이다. SIGCHLD 핸들러에서 `waitpid` 를 반복문으로 부르는 이유다.
