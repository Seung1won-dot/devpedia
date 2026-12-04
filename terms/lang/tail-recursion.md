---
id: tail-recursion
term: 꼬리 재귀
aliases:
  - Tail Recursion
  - 꼬리 호출 최적화
  - Tail Call Optimization
  - TCO
  - 꼬리 호출
category: lang
tags:
  - 함수형
  - 컴파일
  - 메모리
level: 2
kind: concept
related:
  - recursion
  - stack-heap-memory
  - compiler-optimization
  - calling-convention
  - functional-programming
  - lazy-evaluation
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

자기 호출의 결과를 **그대로 반환**해서, 호출 뒤에 남은 일이 없는 재귀의 형태.

## 비유

**릴레이 서류 전달**. 다음 사람에게 서류를 넘기고 답을 기다렸다가 내 도장을 찍어야 한다면 줄을 서서 기다려야 하지만, 넘기는 것으로 내 일이 끝난다면 자리를 비워도 된다.

## 예시

1 부터 n 까지의 합을 두 가지 재귀로 쓴다.

```c
#include <stdio.h>

long sum_rec(long n) {                 /* 꼬리 재귀가 아니다 */
    if (n == 0) return 0;
    return n + sum_rec(n - 1);         /* 돌아온 뒤 n + … 덧셈이 남는다 */
}

long sum_tail(long n, long acc) {      /* 꼬리 재귀 */
    if (n == 0) return acc;
    return sum_tail(n - 1, acc + n);   /* 호출 결과를 그대로 반환한다 */
}

int main(void) {
    printf("%ld\n", sum_tail(100000000L, 0));
    return 0;
}
```

n = 3 일 때 계산이 펼쳐지는 모양이 다르다.

```text
sum_rec(3)                      sum_tail(3, 0)
= 3 + sum_rec(2)                = sum_tail(2, 3)
= 3 + (2 + sum_rec(1))          = sum_tail(1, 5)
= 3 + (2 + (1 + sum_rec(0)))    = sum_tail(0, 6)
= 3 + (2 + (1 + 0)) = 6         = 6
```

왼쪽은 "돌아와서 더할 n"을 기억하느라 스택 프레임이 n 개 쌓인다. 오른쪽은 중간 결과를 누산기 `acc` 에 실어 보내므로 돌아와서 할 일이 없고, 컴파일러는 현재 프레임을 재사용해 호출을 점프로 바꿀 수 있다. 이것이 꼬리 호출 최적화다.

```text
$ cc -O0 t.c && ./a.out      세그멘테이션 오류 (프레임 1 억 개 → 스택 오버플로)
$ cc -O2 t.c && ./a.out      5000000050000000
```

clang 으로 확인하면 `-O0` 의 어셈블리에는 `sum_tail` 안에 자기 자신을 부르는 호출 명령이 남아 있고, `-O2` 에서는 사라진다. 최적화 결과는 `while (n != 0) { acc += n; n--; }` 반복문과 같다.

Python 은 꼬리 호출을 최적화하지 않아, 같은 꼬리 재귀 함수를 Python 으로 옮겨 n = 100000 으로 부르면 기본 재귀 한도(1000)에 걸려 `RecursionError` 가 난다. 반대로 Scheme 은 언어 명세가 꼬리 호출을 스택 증가 없이 실행하도록 요구한다. 반복문이 없는 함수형 언어에서 루프를 쓰는 표준 방법이고, 컴파일러 과목에서는 호출 규약과 스택 프레임을 다룬 뒤 최적화 예로 다시 나온다.

## 헷갈리기 쉬운 것

- **마지막 줄 vs 마지막 동작**: `return n * f(n - 1)` 은 호출이 마지막 줄에 있지만 곱셈이 남으므로 꼬리 호출이 아니다. 기준은 위치가 아니라 "호출 뒤에 할 일이 있는가"다.
- **꼬리 재귀 vs 꼬리 호출 최적화**: 꼬리 재귀는 코드의 모양, 최적화는 컴파일러·런타임이 해 주는 일이다. 모양을 갖춰도 Python, 대부분의 Java 구현처럼 최적화하지 않는 환경에서는 스택이 그대로 쌓인다.
- **C 의 보장 여부**: C 표준은 꼬리 호출 최적화를 요구하지 않는다. 최적화 옵션과 컴파일러에 따라 달라지므로 깊은 재귀의 안전을 여기에 기대면 안 된다.
- **누산기로 바꾸기 어려운 재귀**: 피보나치의 `f(n-1) + f(n-2)` 나 트리 순회처럼 호출이 둘 이상이면 한쪽만 꼬리 호출이 될 수 있다. 나머지는 명시적 스택이나 다른 변환이 필요하다.
