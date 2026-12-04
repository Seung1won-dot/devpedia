---
id: struct
term: 구조체
aliases:
  - struct
  - Structure
  - 스트럭트
  - 레코드
category: lang
tags:
  - 프로그래밍기초
  - 타입
  - 메모리
level: 1
kind: concept
related:
  - pointer
  - class-instance
  - linked-list
  - dynamic-memory-allocation
  - variable-type
  - file-io
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

서로 다른 타입의 변수 여럿을 **하나의 타입**으로 묶은 것.

## 비유

이름·학번·학년 칸이 인쇄된 학생 카드 양식이다. 양식(타입)을 한 번 정해 두면 학생마다 같은 모양의 카드(변수)를 만들 수 있다.

## 예시

```c
#include <stdio.h>
#include <string.h>

struct Student {
    char grade;      // 1바이트 + 패딩 3
    int  id;         // 4바이트
    char name[6];    // 6바이트 + 패딩 2
};

void promote(struct Student *s) { s->grade = 'A'; }   // (*s).grade 와 같다

int main(void) {
    struct Student a = {'B', 2024001, "Kim"};
    struct Student b = a;            // 멤버 전체가 복사된다
    strcpy(b.name, "Lee");
    promote(&a);
    printf("%c %d %s\n", a.grade, a.id, a.name);
    printf("%c %d %s\n", b.grade, b.id, b.name);
    printf("%zu\n", sizeof(struct Student));
    return 0;
}
```

```text
A 2024001 Kim
B 2024001 Lee
16
```

멤버 크기의 합은 1 + 4 + 6 = 11 인데 `sizeof` 는 16 이다. `int` 는 4의 배수 주소에 놓여야 해서 컴파일러가 빈 바이트(패딩)를 끼워 넣기 때문이다.

```text
오프셋   0      1~3     4~7    8~13     14~15
멤버    grade  (패딩)   id     name     (패딩)      → 16바이트

int id; char grade; char name[6]; 순서로 바꾸면
오프셋   0~3    4       5~10    11
멤버    id     grade   name    (패딩)               → 12바이트
```

큰 멤버부터 선언하면 패딩이 줄어든다. 대입 `b = a` 는 멤버 전체를 복사하므로 b 의 이름을 바꿔도 a 는 그대로이고, 함수에 주소를 넘긴 `promote` 만 원본을 바꾼다. 자료구조의 연결 리스트 노드(`struct Node { int data; struct Node *next; }`)가 구조체와 포인터의 결합이고, 객체지향의 클래스는 구조체에 함수와 접근 제한을 더한 것이다. 네트워크 패킷 헤더와 파일 포맷을 구조체로 읽을 때는 패딩과 바이트 순서를 반드시 확인해야 한다.

## 헷갈리기 쉬운 것

- **`.` vs `->`**: 구조체 변수에는 `a.id`, 구조체 포인터에는 `s->id` 를 쓴다. `s->id` 는 `(*s).id` 의 줄임이다. `*s.id` 는 `*(s.id)` 로 해석되어 다른 뜻이 된다.
- **구조체 비교**: `a == b` 는 C 에서 컴파일되지 않는다. 멤버를 하나씩 비교해야 한다. `memcmp` 는 패딩 바이트의 값이 정해져 있지 않아 믿을 수 없다.
- **얕은 복사**: 구조체 대입은 포인터 멤버의 **주소만** 복사한다. `char *name` 멤버가 있으면 두 구조체가 같은 문자열을 가리키게 된다.
- **구조체 vs 공용체(union)**: 구조체는 멤버마다 자리가 따로 있고, 공용체는 모든 멤버가 같은 자리를 겹쳐 쓴다(크기는 가장 큰 멤버 기준).
