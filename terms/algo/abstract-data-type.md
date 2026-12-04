---
id: abstract-data-type
term: 추상 자료형
aliases:
  - Abstract Data Type
  - ADT
  - 추상 데이터 타입
  - 추상 데이터형
category: algo
tags:
  - 선형구조
  - 설계원칙
  - 면접
level: 2
kind: concept
related:
  - stack-queue
  - abstraction
  - interface-abstract-class
  - encapsulation
  - priority-queue
  - set-map
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

구현은 감추고 **어떤 연산이 가능한지**만으로 정의한 자료의 명세.

## 비유

핸들·가속 페달·브레이크(연산)만 알면 엔진이 휘발유든 전기든 같은 방법으로 운전하는 자동차 운전석이다. 다만 페달 모양이 같아도 가속 성능(시간 복잡도)은 엔진에 따라 다르다.

## 예시

스택 ADT 의 명세는 연산과 그 연산이 지켜야 할 성질만 적는다.

| 연산 | 의미 | 지켜야 할 성질 |
| :-- | :-- | :-- |
| `push(s, x)` | x 를 넣는다 | 직후의 `pop(s)` 는 x 를 돌려준다 |
| `pop(s)` | 가장 나중에 넣은 것을 꺼낸다 | 비어 있으면 호출할 수 없다 |
| `is_empty(s)` | 비었는지 묻는다 | 새 스택은 참, `push` 직후는 거짓 |

```c
#include <stdio.h>
#include <stdlib.h>

/* --- 명세(stack.h 에 해당): 사용자는 이것만 안다 --- */
typedef struct Stack Stack;
Stack *stack_new(void);
void   push(Stack *s, int x);
int    pop(Stack *s);
int    is_empty(const Stack *s);

/* --- 구현(stack.c 에 해당): 배열 대신 연결 리스트로 바꿔도 위는 그대로 --- */
struct Stack { int data[100]; int top; };
Stack *stack_new(void) { Stack *s = malloc(sizeof *s); s->top = 0; return s; }
void   push(Stack *s, int x) { s->data[s->top++] = x; }
int    pop(Stack *s) { return s->data[--s->top]; }
int    is_empty(const Stack *s) { return s->top == 0; }

int main(void) {
    Stack *s = stack_new();
    push(s, 1); push(s, 2); push(s, 3);
    while (!is_empty(s)) printf("%d ", pop(s));   // 3 2 1
    printf("\n");
    free(s);
    return 0;
}
```

`main` 은 `s->top` 이나 `s->data` 를 한 번도 쓰지 않는다. 그래서 구현부를 연결 리스트로 갈아 끼워도 `main` 은 한 글자도 바뀌지 않고 출력도 `3 2 1` 로 같다. 실제 프로젝트에서 명세는 헤더 파일에, 구현은 `.c` 파일에 두면 `struct Stack` 의 내부가 다른 파일에서 보이지 않는다. 자료구조 과목은 "ADT 를 먼저 정의하고 → 구현 방법 여러 개를 비교한다" 는 순서로 진행된다(리스트 ADT 를 배열과 연결 리스트로, 우선순위 큐 ADT 를 힙으로). 객체지향에서는 같은 생각이 인터페이스와 캡슐화로 나타난다.

## 헷갈리기 쉬운 것

- **ADT vs 자료구조**: ADT 는 "무엇을 할 수 있는가"(스택, 큐, 우선순위 큐, 맵), 자료구조는 "메모리에 어떻게 놓는가"(배열, 연결 리스트, 힙, 해시 테이블)다. "스택을 배열로 구현했다" 처럼 둘을 짝지어 말한다.
- **우선순위 큐 vs 힙**: 우선순위 큐는 ADT, 힙은 그것을 구현하는 자료구조 중 하나다. 시험에서 둘을 같은 것이라고 쓰면 틀린다.
- **명세가 같아도 성능은 다르다**: 리스트 ADT 의 "i 번째 원소 읽기" 는 배열에서 O(1), 연결 리스트에서 O(n) 이다. ADT 는 결과가 같음을 보장할 뿐 비용은 구현이 정한다.
- **ADT vs 인터페이스**: ADT 는 언어와 무관한 수학적 명세이고, Java 의 `interface` 나 C 의 헤더 파일은 그것을 코드로 적는 수단이다.
