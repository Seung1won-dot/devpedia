---
id: io-multiplexing
term: 입출력 다중화
aliases:
  - I/O Multiplexing
  - I/O 멀티플렉싱
  - select
  - poll
  - epoll
category: os
tags:
  - 시스템프로그래밍
  - 네트워크
  - 리눅스
level: 3
kind: concept
related:
  - file-descriptor
  - socket
  - blocking-nonblocking
  - event-loop
  - system-call
  - multiprocess-multithread
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

스레드 하나가 **여러 파일 디스크립터를 한꺼번에 감시**하다가 준비된 것만 처리하는 방식.

## 비유

식당 직원 한 명이 테이블마다 서서 기다리는 대신, 호출 벨이 울린 테이블 번호만 전광판에서 확인하고 찾아가는 것.

## 예시

```c
#include <poll.h>
#include <stdio.h>
#include <unistd.h>

int main(void) {
    int a[2], b[2];
    pipe(a); pipe(b);                       // 감시할 입력 통로 두 개
    write(b[1], "B!", 2);                   // b 쪽에만 데이터가 도착

    struct pollfd fds[2] = {
        { .fd = a[0], .events = POLLIN },
        { .fd = b[0], .events = POLLIN },
    };
    int n = poll(fds, 2, 1000);             // 하나라도 읽을 수 있게 되면 깨어난다(최대 1초)
    printf("ready=%d\n", n);
    for (int i = 0; i < 2; i++) {
        if (fds[i].revents & POLLIN) {
            char buf[8];
            ssize_t len = read(fds[i].fd, buf, sizeof buf);
            printf("fd index %d: %.*s\n", i, (int)len, buf);
        }
    }
    return 0;
}
```

```text
ready=1
fd index 1: B!
```

`read(a[0])` 를 먼저 불렀다면 데이터가 없는 a 에서 영원히 블록됐을 것이다. poll 은 둘을 같이 감시하다가 준비된 b 만 알려 준다. 서버에서는 파이프 대신 클라이언트 소켓 수천 개가 이 배열에 들어간다.

| | 감시 대상 전달 | 준비된 것 찾기 | 한계 |
|---|---|---|---|
| select | 호출마다 비트맵(`fd_set`) 복사 | 전체를 훑음, O(n) | fd 번호가 `FD_SETSIZE`(보통 1024) 미만 |
| poll | 호출마다 구조체 배열 복사 | 전체를 훑음, O(n) | 개수 제한은 없지만 여전히 O(n) |
| epoll | 커널에 한 번 등록(`epoll_ctl`) | 준비된 것만 반환(`epoll_wait`) | 리눅스 전용 |

epoll 은 리눅스 전용이라 이 카드에서는 실행하지 않았다(BSD·macOS 의 대응물은 kqueue). 네트워크 프로그래밍 과목의 다중 접속 서버가 select → epoll 순서로 나오고, Nginx·Redis·Node.js 의 이벤트 루프가 이 호출 위에 만들어져 있다.

## 헷갈리기 쉬운 것

- **다중화 vs 비동기 I/O**: select·poll·epoll 은 "읽을 준비가 됐다" 만 알려 주고 실제 `read` 는 호출한 쪽이 한다. 커널이 읽기까지 끝내고 알려 주는 방식(POSIX AIO, io_uring)과 다르다.
- **다중화 vs 멀티스레드**: 연결마다 스레드를 만들면 스택 메모리와 문맥 교환 비용이 연결 수만큼 든다. 다중화는 스레드 하나로 버티지만, 처리 하나가 오래 걸리면 나머지가 전부 밀린다.
- **레벨 트리거 vs 에지 트리거**: 레벨은 읽을 데이터가 남아 있는 동안 계속 알리고, 에지는 상태가 바뀐 순간 한 번만 알린다. epoll 을 에지 트리거로 쓸 때는 논블로킹 fd 로 `EAGAIN` 이 나올 때까지 읽어야 한다.
