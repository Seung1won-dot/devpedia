---
id: ipc
term: IPC
aliases:
  - Inter-Process Communication
  - 프로세스 간 통신
  - 공유 메모리
  - 메시지 큐
  - 네임드 파이프
category: os
tags:
  - 시스템프로그래밍
  - 프로세스
  - 면접
level: 2
kind: concept
related:
  - pipe-redirection
  - io-multiplexing
  - socket
  - semaphore
  - signal
  - fork-exec
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

메모리가 분리된 프로세스끼리 **커널을 거쳐 데이터를 주고받는** 수단의 총칭.

## 비유

벽으로 막힌 두 사무실 사이의 연락 수단. 벽에 뚫은 서류 투입구(파이프), 복도의 공용 우편함(메시지 큐), 양쪽에서 같이 쓰는 칠판(공유 메모리)이 있다.

## 예시

```c
#include <stdio.h>
#include <sys/mman.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int fd[2];
    pipe(fd);                                         // fd[0] 읽기 끝, fd[1] 쓰기 끝
    int *shared = mmap(NULL, sizeof(int), PROT_READ | PROT_WRITE,
                       MAP_SHARED | MAP_ANONYMOUS, -1, 0);
    int local = 0;
    *shared = 0;

    if (fork() == 0) {                                // 자식
        close(fd[0]);
        local = 1; *shared = 1;                       // 둘 다 1 로 바꾼다
        write(fd[1], "done", 5);                      // 파이프로 5바이트 전송
        _exit(0);
    }
    close(fd[1]);
    char buf[8];
    read(fd[0], buf, sizeof buf);                     // 자식이 쓸 때까지 블록
    wait(NULL);
    printf("pipe=%s local=%d shared=%d\n", buf, local, *shared);
    return 0;
}
```

```text
pipe=done local=0 shared=1
```

자식이 바꾼 `local` 은 부모에게 보이지 않고(주소 공간이 따로), `MAP_SHARED` 로 잡은 `shared` 만 보인다. 파이프는 `read` 가 데이터가 올 때까지 기다려 주므로 순서가 저절로 맞지만, 공유 메모리는 그런 장치가 없어 세마포어 같은 동기화를 직접 붙여야 한다.

| 수단 | 방향·대상 | 특징 |
|---|---|---|
| 파이프 | 단방향, 부모-자식 등 관련 프로세스 | 바이트 스트림, 커널 버퍼를 거침 |
| 네임드 파이프(FIFO) | 단방향, 무관한 프로세스도 가능 | 파일 시스템에 이름이 있음 |
| 메시지 큐 | 여러 프로세스 | 메시지 단위 경계가 유지됨 |
| 공유 메모리 | 여러 프로세스 | 복사가 없어 가장 빠름, 동기화는 직접 |
| 소켓 | 양방향, 다른 컴퓨터도 가능 | 같은 컴퓨터끼리는 유닉스 도메인 소켓 |

운영체제 과목에서는 "메시지 전달 vs 공유 메모리" 두 모델로 나누어 설명하고, 시스템 프로그래밍 실습에서는 셸의 `|` 를 `pipe` + `fork` + `dup2` 로 직접 구현한다.

## 헷갈리기 쉬운 것

- **파이프는 단방향**: 양방향으로 주고받으려면 파이프를 두 개 만들어야 한다. 쓰지 않는 끝을 닫지 않으면 읽는 쪽이 EOF 를 받지 못해 멈춘다.
- **공유 메모리 vs 스레드의 메모리 공유**: 스레드는 주소 공간 전체를 공유하고, 공유 메모리는 프로세스들이 지정한 구간만 같은 물리 메모리에 매핑한다.
- **메시지 큐(IPC) vs 메시지 브로커**: 여기서 말하는 것은 한 컴퓨터의 커널이 관리하는 큐다. RabbitMQ·Kafka 같은 네트워크 너머의 브로커와는 층이 다르다.
