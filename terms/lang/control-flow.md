---
id: control-flow
term: 조건문과 반복문
aliases:
  - Control Flow
  - 제어문
  - 제어 흐름
  - 분기문
  - 루프
category: lang
tags:
  - 프로그래밍기초
  - 흔한실수
level: 1
kind: concept
related:
  - operator-expression
  - function
  - recursion
  - scope
  - big-o
  - computational-thinking
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

조건에 따라 문장을 **골라 실행하거나 되풀이**하게 하는 구문.

## 비유

요리법의 "끓으면 불을 줄인다"(조건)와 "걸쭉해질 때까지 젓는다"(반복)에 해당한다. 이 두 문장이 없으면 요리법은 위에서 아래로 한 번 읽고 끝나는 목록일 뿐이다.

## 예시

2부터 20까지의 소수를 출력하고, `switch` 의 흘러내림을 확인한다.

```c
#include <stdio.h>

int main(void) {
    for (int n = 2; n <= 20; n++) {
        int is_prime = 1;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {        // 약수를 하나라도 찾으면
                is_prime = 0;
                break;               // 안쪽 for 만 빠져나간다
            }
        }
        if (!is_prime) continue;     // 아래 출력을 건너뛰고 다음 n 으로
        printf("%d ", n);
    }
    printf("\n");

    int grade = 2;
    switch (grade) {
        case 1: printf("A ");
        case 2: printf("B ");        // 여기부터 실행
        case 3: printf("C ");        // break 가 없어 아래로 흘러내린다
                break;
        default: printf("F ");
    }
    printf("\n");
    return 0;
}
```

```text
2 3 5 7 11 13 17 19
B C
```

n = 9 일 때 안쪽 반복을 손으로 따라가면: d = 2 → 9 % 2 = 1, 통과. d = 3 → 3×3 ≤ 9 이고 9 % 3 = 0 → `is_prime = 0`, `break`. n = 7 일 때는 d = 2 만 검사하고(3×3 = 9 > 7) 끝나 소수로 남는다. 조건을 `d * d <= n` 으로 두면 반복 횟수가 n 이 아니라 √n 에 비례한다. 반복문이 몇 번 도는지 세는 일이 알고리즘 과목의 시간 복잡도 분석이고, 컴퓨터구조에서는 `if`·`for` 가 비교 명령과 분기 명령으로 번역되어 분기 예측의 대상이 된다.

## 헷갈리기 쉬운 것

- **`while` vs `do-while`**: `while` 은 조건을 먼저 검사해 0번 돌 수 있고, `do-while` 은 본문을 먼저 실행해 최소 1번은 돈다.
- **`break` vs `continue`**: `break` 는 가장 안쪽 반복문(또는 `switch`) 하나를 끝내고, `continue` 는 이번 회차만 건너뛴다. 중첩 반복문 전체를 `break` 한 번으로 빠져나갈 수는 없다.
- **경계 하나 차이(off-by-one)**: `for (i = 0; i <= n; i++)` 는 n 번이 아니라 n + 1 번 돈다. 크기 n 인 배열에 쓰면 `a[n]` 을 건드린다.
- **`if (a < x < b)`**: 수학의 범위 표현이 아니다. `(a < x)` 가 먼저 0 또는 1 이 되고 그 값을 b 와 비교한다. `a < x && x < b` 로 써야 한다.
