---
id: fork-exec
term: fork/exec
aliases:
  - fork와 exec
  - 포크와 이그젝
  - 프로세스 생성
  - fork()
  - execve
category: os
tags:
  - 시스템프로그래밍
  - 프로세스
  - 리눅스
  - 면접
level: 2
kind: concept
related:
  - process
  - zombie-process
  - system-call
  - pcb
  - shell
  - signal
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

호출한 프로세스를 **복제**하는 시스템 콜과, 그 내용을 **새 프로그램으로 교체**하는 시스템 콜.

## 비유

직원을 한 명 복제한 뒤(복제), 복제된 쪽에게 다른 업무 매뉴얼을 쥐여 주는 것(교체). 복제 직후에는 둘이 같은 기억을 갖고 있지만 그 뒤로는 서로의 수첩을 볼 수 없다.

## 예시

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int x = 10;
    pid_t pid = fork();                 // 여기서 프로세스가 둘이 된다
    if (pid < 0) { perror("fork"); exit(1); }
    if (pid == 0) {                     // 자식: fork 의 반환값이 0
        x += 5;
        printf("child  x=%d\n", x);
        fflush(stdout);
        execlp("echo", "echo", "hello from exec", (char *)NULL);
        perror("execlp");               // exec 이 성공하면 이 줄은 실행되지 않는다
        _exit(127);
    }
    int status;
    waitpid(pid, &status, 0);           // 부모: 자식이 끝날 때까지 대기
    printf("parent x=%d, child exit=%d\n", x, WEXITSTATUS(status));
    return 0;
}
```

```text
child  x=15
hello from exec
parent x=10, child exit=0
```

자식이 `x` 를 15 로 바꿔도 부모의 `x` 는 10 이다. fork 는 주소 공간을 복사하므로(실제로는 쓰기 시 복사, copy-on-write) 두 프로세스의 변수는 별개다. exec 뒤에는 자식의 코드·데이터·스택이 `echo` 프로그램의 것으로 바뀌지만 PID 와 열린 파일 디스크립터는 그대로다.

시험 단골: `fork(); fork(); fork(); printf("hi\n");` 는 `hi` 를 몇 번 출력하는가. fork 한 번마다 프로세스 수가 2배가 되므로 2³ = **8번**이다(직접 실행해 8줄 확인). 셸이 명령을 실행하는 방식이 바로 fork → exec → wait 이고, 그 사이에 파일 디스크립터를 바꿔 끼우는 것이 리다이렉션과 파이프의 구현이다.

## 헷갈리기 쉬운 것

- **fork 의 반환값**: 부모에게는 자식의 PID(양수), 자식에게는 0, 실패하면 -1. 한 번 호출했는데 두 번 반환되는 함수다.
- **exec 은 프로세스를 만들지 않는다**: PID 는 그대로이고 내용만 바뀐다. 새 프로세스가 생기는 것은 fork 쪽이다.
- **fork vs 스레드 생성**: fork 는 주소 공간을 복제하므로 이후 변수 변경이 서로 보이지 않는다. 스레드는 주소 공간을 공유하므로 보인다.
- **출력 버퍼 복제**: fork 전에 `printf` 한 내용이 버퍼에 남아 있으면 자식에게도 복사되어 두 번 출력될 수 있다. 파이프나 파일로 출력할 때 자주 겪는다.
