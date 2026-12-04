---
id: static-dynamic-library
term: 정적/동적 라이브러리
aliases:
  - Static Library
  - Dynamic Library
  - 정적 라이브러리
  - 동적 라이브러리
  - 공유 라이브러리
category: compiler
tags:
  - 시스템프로그래밍
  - 컴파일
  - 저수준
level: 2
kind: concept
related:
  - linker
  - compilation-pipeline
  - elf
  - makefile
  - symbol-table
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

미리 컴파일한 코드 묶음을 **빌드 때 실행 파일에 복사**하거나 **실행 때 불러와 연결**하는 두 방식.

## 비유

보고서에 참고 자료를 통째로 복사해 붙이는 것(정적)과 "자료실 3번 문서 참조" 라고만 적는 것(동적). 앞쪽은 두껍지만 혼자 읽히고, 뒤쪽은 얇지만 자료실에 그 문서가 없으면 읽을 수 없다.

## 예시

```c
/* add.c */
int add(int a, int b) { return a + b; }

/* main.c */
#include <stdio.h>
int add(int a, int b);
int main(void) { printf("%d\n", add(2, 3)); return 0; }
```

```bash
cc -c add.c main.c                      # add.o, main.o

# 정적: 목적 파일을 묶은 아카이브(.a)를 만들고 링크할 때 필요한 .o 를 복사해 넣는다
ar rcs libadd.a add.o
cc -o app_static main.o libadd.a

# 동적: 위치 독립 코드(-fPIC)로 공유 라이브러리를 만들고, 실행 파일에는 "libadd 가 필요함" 만 기록한다
cc -fPIC -shared -o libadd.so add.c     # macOS 에서는 libadd.dylib
cc -o app_dyn main.o -L. -ladd

nm app_static | grep add                # T add  → 코드가 실행 파일 안에 있다
nm app_dyn    | grep add                # U add  → 미정의, 실행할 때 로더가 채운다
ldd app_dyn                             # 필요한 공유 라이브러리 목록 (macOS: otool -L)
```

macOS 에서 `.dylib` 로 같은 절차를 실행했다. 두 실행 파일 모두 `5` 를 출력하고, `nm` 결과는 위와 같이 T / U 로 갈렸다(macOS 는 기호 이름이 `_add`). 공유 라이브러리 파일의 이름을 바꾼 뒤 `app_dyn` 을 실행하면 `main` 에 들어가기도 전에 로더가 `Library not loaded` 로 중단시켰고, `app_static` 은 영향이 없었다. 리눅스의 `.so`, `ldd` 는 이 환경에서 실행하지 못했다.

| | 정적(`.a`, Windows `.lib`) | 동적(`.so`, `.dylib`, `.dll`) |
|---|---|---|
| 연결 시점 | 링크할 때 | 프로그램 적재·실행 때 |
| 실행 파일 크기 | 크다 | 작다 |
| 메모리 | 프로그램마다 사본 | 여러 프로세스가 코드 페이지를 공유 |
| 라이브러리 교체 | 다시 링크해야 반영 | 파일만 바꾸면 반영 |
| 배포 | 파일 하나로 끝 | 맞는 버전의 라이브러리가 있어야 함 |

시스템 프로그래밍의 링킹 단원에서 기호 해석·재배치와 함께 나오고, 운영체제에서는 공유 라이브러리가 여러 프로세스의 주소 공간에 같은 물리 페이지로 매핑되는 예로 다시 나온다. Go 가 정적 링크 바이너리를 기본으로 하는 것, 도커 이미지에 라이브러리를 함께 담는 것이 모두 이 선택의 결과다.

## 헷갈리기 쉬운 것

- **링크는 됐는데 실행이 안 된다**: `-L.` 은 링크할 때의 탐색 경로일 뿐이다. 리눅스에서 실행할 때는 로더가 표준 경로, `LD_LIBRARY_PATH`, 실행 파일에 기록된 rpath 에서 찾고, 못 찾으면 `cannot open shared object file` 오류가 난다.
- **같은 이름의 `.a` 와 `.so` 가 함께 있으면**: `-ladd` 는 기본적으로 공유 라이브러리를 고른다. 정적으로 묶으려면 `.a` 경로를 직접 적거나 `-static` 을 준다.
- **정적 라이브러리의 링크 순서**: 링커는 인자를 왼쪽에서 오른쪽으로 읽으며 그때까지 미정의인 기호만 아카이브에서 꺼낸다. 라이브러리를 그것을 쓰는 `.o` 보다 앞에 적으면 `undefined reference` 가 날 수 있다.
- **동적 링킹 vs 동적 로딩**: 동적 링킹은 프로그램 시작 때 로더가 자동으로 연결하는 것, 동적 로딩은 실행 중에 `dlopen` 으로 직접 불러오는 것(플러그인)이다.
