---
id: dynamic-memory-allocation
term: 동적 메모리 할당
aliases:
  - Dynamic Memory Allocation
  - 동적 할당
  - 힙 할당
  - malloc
  - free
category: lang
tags:
  - 프로그래밍기초
  - 메모리관리
  - 흔한실수
level: 2
kind: concept
related:
  - stack-heap-memory
  - pointer
  - memory-leak
  - garbage-collection
  - process-memory-layout
  - constructor-destructor
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

실행 중에 필요한 크기만큼 **힙**에서 공간을 빌리고 직접 돌려주는 것.

## 비유

인원이 정해진 뒤에 회의실을 예약하고, 끝나면 직접 반납하는 것이다. 반납을 잊으면 빈 방인데도 아무도 못 쓰고, 반납한 방에 다시 들어가면 다른 팀 회의와 겹친다.

## 예시

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 3;
    int *a = malloc(n * sizeof(int));        // 힙에 int 3칸 (12바이트)
    if (a == NULL) return 1;                 // 실패하면 NULL
    for (int i = 0; i < n; i++) a[i] = (i + 1) * 10;

    int *tmp = realloc(a, 5 * sizeof(int));  // 5칸으로 늘림. 주소가 바뀔 수 있다
    if (tmp == NULL) { free(a); return 1; }
    a = tmp;
    a[3] = 40; a[4] = 50;

    int sum = 0;
    for (int i = 0; i < 5; i++) sum += a[i];
    printf("%d\n", sum);                     // 150

    free(a);                                 // malloc 1번 → free 1번
    a = NULL;                                // 해제한 주소를 다시 쓰지 않도록
    return 0;
}
```

```text
스택 (함수가 끝나면 자동으로 사라짐)        힙 (free 할 때까지 남음)
a  ─────────────────────────────→  [10][20][30][40][50]
n = 3, sum = 150
```

포인터 변수 `a` 는 스택에 있고, 그것이 가리키는 20바이트는 힙에 있다. 지역 배열 `int a[3]` 과 달리 크기를 실행 중에 정할 수 있고 함수가 끝나도 남는다. 그 대가로 해제를 직접 해야 한다. `realloc` 결과를 `a` 에 바로 받지 않는 이유는, 실패해 NULL 이 돌아오면 원래 블록의 주소를 잃어 해제할 방법이 없어지기 때문이다. 자료구조에서 연결 리스트·트리의 노드를 하나씩 만드는 데 쓰고, 시스템 프로그래밍에서는 힙 영역과 할당기 구현으로, 운영체제에서는 가상 메모리로 이어진다.

## 헷갈리기 쉬운 것

- **메모리 누수 vs 해제 후 사용(dangling pointer)**: 누수는 `free` 를 **안 해서** 공간이 계속 잡혀 있는 것, 해제 후 사용은 `free` **한 뒤에** 그 주소를 읽고 쓰는 것이다. 같은 주소를 두 번 `free` 하는 이중 해제도 정의되지 않은 동작이다.
- **`malloc` vs `calloc`**: `malloc` 이 준 공간의 내용은 정해져 있지 않다. `calloc(n, size)` 는 0 으로 채워서 준다.
- **`sizeof(a)` 로 크기 구하기**: `a` 는 포인터이므로 `sizeof(a)` 는 8(주소 크기)이다. 동적 배열의 원소 개수는 직접 변수에 들고 다녀야 한다.
- **`malloc`/`free` vs `new`/`delete`**: C++ 의 `new` 는 공간을 잡은 뒤 생성자를 호출하고 `delete` 는 소멸자를 호출한다. 둘을 섞어 `new` 로 받은 것을 `free` 하면 안 된다.
