---
id: preprocessor-header
term: 전처리기와 헤더 파일
aliases:
  - Preprocessor
  - Header File
  - 전처리기
  - 헤더 파일
  - 매크로
category: lang
tags:
  - 프로그래밍기초
  - 컴파일
  - 시스템프로그래밍
level: 2
kind: concept
related:
  - compilation-pipeline
  - linker
  - module-import
  - makefile
  - static-dynamic-library
  - function
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

컴파일 전에 소스를 **글자 그대로 치환**하는 단계와, 거기서 끼워 넣는 선언 모음.

## 비유

원고를 인쇄소에 넘기기 전에 "찾아 바꾸기" 와 "다른 문서 붙여 넣기" 를 돌리는 편집 단계다. 뜻을 이해하고 고치는 것이 아니라 글자만 바꾸므로, 붙여 넣은 결과가 이상해도 이 단계는 알아채지 못한다.

## 예시

```c
// point.h — 선언만 둔다. 여러 .c 파일이 이 파일을 include 한다
#ifndef POINT_H              // 인클루드 가드: 같은 파일이 두 번 붙는 것을 막는다
#define POINT_H
typedef struct { int x, y; } Point;
int dist2(Point a, Point b);         // 원형(선언). 본문은 point.c 에
#endif
```

```c
#include <stdio.h>

#define MAX 5
#define SQ_BAD(x)  x * x
#define SQ(x)      ((x) * (x))

int main(void) {
    printf("%d\n", MAX * 2);
    printf("%d %d\n", SQ_BAD(1 + 2), SQ(1 + 2));
#ifdef DEBUG
    printf("debug build\n");
#endif
    return 0;
}
```

```text
$ cc main.c && ./a.out            $ cc -DDEBUG main.c && ./a.out
10                                10
5 9                               5 9
                                  debug build
```

`cc -E main.c` 로 전처리 결과만 보면 치환이 글자 단위임을 확인할 수 있다.

```c
    printf("%d\n", 5 * 2);
    printf("%d %d\n", 1 + 2 * 1 + 2, ((1 + 2) * (1 + 2)));
```

`SQ_BAD(1 + 2)` 는 `1 + 2 * 1 + 2` 가 되어 곱셈이 먼저 계산되고 5 가 나온다. `#ifdef DEBUG` 블록은 `-DDEBUG` 를 주지 않으면 컴파일러에 전달조차 되지 않는다. `#include` 도 같은 방식으로 헤더 파일 내용을 그 자리에 통째로 붙여 넣는다. 헤더에는 선언을, `.c` 파일에는 정의를 두어야 여러 파일이 같은 헤더를 포함해도 링크 단계에서 중복 정의 오류가 나지 않는다. 시스템 프로그래밍의 분할 컴파일·Makefile·라이브러리, 컴파일러 과목의 컴파일 단계가 이 구조를 전제로 한다.

## 헷갈리기 쉬운 것

- **매크로 vs 함수**: 매크로는 타입 검사 없이 글자를 치환하고 호출 비용이 없다. `SQ(i++)` 는 `((i++) * (i++))` 가 되어 i 를 두 번 바꾸므로 정의되지 않은 동작이다. 함수는 인자를 한 번만 계산한다.
- **`#include` 의 꺾쇠 vs 큰따옴표**: `#include <stdio.h>` 는 시스템 헤더 경로에서, `#include "point.h"` 는 현재 소스 파일의 폴더부터 찾는다.
- **헤더 파일 vs 라이브러리**: 헤더는 "이런 함수가 있다" 는 선언만 준다. 실제 기계어는 라이브러리 파일에 있고 링커가 연결한다. 헤더만 포함하고 라이브러리를 링크하지 않으면 `undefined reference` 오류가 난다.
- **`#define` 상수 vs `const` 변수**: `#define MAX 5` 는 컴파일 전에 숫자 5 로 바뀌어 타입과 스코프가 없다. `const int max = 5;` 는 타입이 있는 변수다.
