---
id: makefile
term: Makefile
aliases:
  - make
  - 메이크파일
  - GNU Make
  - 빌드 자동화 스크립트
category: devops
tags:
  - 시스템프로그래밍
  - 개발도구
  - 컴파일
level: 2
kind: tool
related:
  - compilation-pipeline
  - linker
  - task-runner
  - static-dynamic-library
  - preprocessor-header
  - ci-cd
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

**목표·의존 파일·명령**을 규칙으로 적어, 바뀐 부분만 다시 빌드하게 하는 파일.

## 비유

요리 순서표에 "소스는 토마토가 바뀌었을 때만 다시 만든다" 고 적어 둔 것. 재료가 그대로면 어제 만든 소스를 그대로 쓴다.

## 예시

`main.c`, `util.c`, `util.h` 세 파일로 된 프로그램의 Makefile. 명령 줄은 반드시 **탭**으로 시작한다.

```makefile
CC = cc
CFLAGS = -Wall -O2
OBJS = main.o util.o

app: $(OBJS)                  # 목표: 의존 파일
	$(CC) -o $@ $(OBJS)       # $@ = 목표 이름(app)

%.o: %.c util.h               # 패턴 규칙: x.c 와 util.h 로 x.o 를 만든다
	$(CC) $(CFLAGS) -c $<     # $< = 첫 번째 의존 파일(x.c)

.PHONY: clean
clean:
	rm -f app $(OBJS)
```

```text
$ make                 # 처음: 전부 빌드
cc -Wall -O2 -c main.c
cc -Wall -O2 -c util.c
cc -o app main.o util.o
$ make                 # 바뀐 것이 없으면 아무것도 하지 않는다
make: `app' is up to date.
$ touch util.c; make   # util.c 만 바뀜 → util.o 와 링크만 다시
cc -Wall -O2 -c util.c
cc -o app main.o util.o
$ touch util.h; make   # 헤더가 바뀜 → 헤더에 의존하는 .o 전부 다시
cc -Wall -O2 -c main.c
cc -Wall -O2 -c util.c
cc -o app main.o util.o
```

make 는 목표 파일과 의존 파일의 **수정 시각**을 비교해, 의존 파일이 더 새것일 때만 명령을 실행한다. 규칙들은 의존성 그래프(DAG)를 이루고 make 는 이를 위상 순서로 따라간다. 시스템 프로그래밍 과제의 빌드, 리눅스 커널 빌드에서 그대로 쓰이고, CMake 가 생성하는 결과물도 Makefile 인 경우가 많다.

## 헷갈리기 쉬운 것

- **탭 vs 스페이스**: 명령 줄을 스페이스로 들여쓰면 `missing separator` 오류가 난다. 편집기가 탭을 스페이스로 바꾸지 않게 해야 한다.
- **`.PHONY`**: `clean` 처럼 파일을 만들지 않는 목표에 붙인다. 안 붙이면 같은 이름의 파일 `clean` 이 있을 때 "up to date" 라며 실행되지 않는다.
- **헤더 의존성 누락**: 규칙에 `util.h` 를 적지 않으면 헤더를 고쳐도 다시 컴파일되지 않아, 옛 구조체 정의로 빌드된 `.o` 가 섞인다.
- **make vs CMake**: make 는 규칙을 실행하는 도구, CMake 는 그 규칙 파일(Makefile, Ninja 파일)을 만들어 주는 도구다.
