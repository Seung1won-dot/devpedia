---
id: pointer
term: 포인터
aliases:
  - Pointer
  - 포인터 변수
  - 역참조
  - Dereference
category: lang
tags:
  - 프로그래밍기초
  - 메모리
  - 면접
level: 2
kind: concept
related:
  - call-by-value-reference
  - array
  - dynamic-memory-allocation
  - c-string
  - struct
  - linked-list
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

다른 변수가 놓인 **메모리 주소**를 값으로 담는 변수.

## 비유

집 자체가 아니라 집 주소를 적은 쪽지다. 쪽지를 복사해 줘도 가리키는 집은 하나라서, 쪽지를 받은 사람이 찾아가 가구를 옮기면 원래 집이 바뀐다.

## 예시

```c
#include <stdio.h>

void swap(int *x, int *y) {
    int t = *x; *x = *y; *y = t;     // 주소를 따라가 원본을 바꾼다
}

int main(void) {
    int a[3] = {10, 20, 30};
    int *p = a;                      // a 는 &a[0] 으로 바뀐다
    printf("%d %d %d\n", *p, *(p + 1), p[2]);
    p++;                             // int 하나 크기(4바이트)만큼 이동
    *p = 99;
    printf("%d %d %d\n", a[0], a[1], a[2]);
    printf("%td %td\n", p - a, (char *)p - (char *)a);

    int x = 1, y = 2;
    swap(&x, &y);
    printf("%d %d\n", x, y);
    printf("%zu %zu\n", sizeof(a), sizeof(p));
    return 0;
}
```

```text
10 20 30
10 99 30
1 4
2 1
12 8
```

`a` 가 주소 0x1000 에 있다고 하고 그림으로 그리면 다음과 같다(`int` 4바이트, 64비트 환경).

```text
주소     0x1000   0x1004   0x1008
값         10       20       30
           ↑        ↑
           a        p (p++ 뒤).  p 자신의 값 = 0x1004
```

- `&` 는 주소를 구하고, `*` 는 그 주소에 있는 값을 읽거나 쓴다(역참조).
- `p + 1` 은 1바이트가 아니라 **가리키는 타입 하나**만큼 움직인다. 그래서 `p - a` 는 1(원소 개수), 바이트로는 4다.
- `p[i]` 는 `*(p + i)` 와 같은 뜻이다.
- `sizeof(a)` 는 배열 전체 12바이트, `sizeof(p)` 는 주소 하나의 크기 8바이트다.

값으로 넘겨서는 못 바꾸는 원본을 `swap` 이 바꿀 수 있는 것은 주소를 넘겼기 때문이다. 자료구조의 연결 리스트·트리는 노드가 다음 노드의 주소를 갖는 구조이고, 운영체제의 가상 메모리는 이 주소가 실제 물리 주소로 바뀌는 과정을 다룬다.

## 헷갈리기 쉬운 것

- **선언의 `*` vs 식의 `*`**: `int *p;` 의 `*` 는 "p 는 포인터" 라는 타입 표시이고, `*p = 3;` 의 `*` 는 역참조 연산자다. `int *p, q;` 에서 q 는 포인터가 아니라 `int` 다.
- **배열 vs 포인터**: 배열 이름은 대부분의 식에서 첫 원소의 주소로 바뀌지만 배열 자체는 포인터가 아니다. `sizeof` 결과가 다르고, `a = p` 처럼 배열에 대입할 수도 없다. 함수 매개변수 `int a[]` 는 실제로는 `int *a` 다.
- **NULL 포인터 vs 초기화 안 한 포인터**: NULL 은 "아무것도 안 가리킴" 을 나타내는 약속된 값이라 검사할 수 있다. 초기화하지 않은 포인터는 쓰레기 주소를 갖고 있어 검사할 방법이 없다.
- **`const int *p` vs `int *const p`**: 앞은 가리키는 값을 못 바꾸고, 뒤는 포인터가 가리키는 곳을 못 바꾼다.
