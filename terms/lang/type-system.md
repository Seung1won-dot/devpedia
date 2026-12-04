---
id: type-system
term: 타입 시스템
aliases:
  - Type System
  - 자료형 체계
  - 타입 안전성
  - Type Safety
  - 강타입·약타입
category: lang
tags:
  - 타입
  - 컴파일
level: 2
kind: concept
related:
  - static-dynamic-typing
  - type-inference
  - generics
  - structural-typing
  - semantic-analysis
  - programming-paradigm
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

값과 식을 **종류별로 분류**해 의미 없는 연산을 규칙으로 걸러 내는 언어의 검사 체계.

## 비유

**전기 플러그와 콘센트 규격**. 모양이 맞지 않으면 꽂히지 않게 해서 220V 기기를 110V 에 연결하는 사고를 막는데, 어댑터(형변환)를 얼마나 쉽게 허용하느냐가 규격의 엄격함을 가른다.

## 예시

두 개의 독립된 축으로 언어를 놓아 본다.

| | 암묵적 변환이 적다 (강) | 암묵적 변환이 많다 (약) |
| :-- | :-- | :-- |
| **정적** (실행 전 검사) | Java, Rust, Haskell | C, C++ |
| **동적** (실행 중 검사) | Python, Ruby | JavaScript, PHP |

C 는 컴파일 시점에 타입을 검사하지만 변환을 조용히 끼워 넣는다.

```c
#include <stdio.h>

int main(void) {
    int x = -1;
    unsigned int y = 1;
    printf("%d\n", x < y);     /* 0 — x 가 unsigned 로 바뀌어 4294967295 < 1 을 비교한다 */
    printf("%d\n", 'A' + 1);   /* 66 — char 가 int 로 승격된다 */
    double d = 3.9;
    int n = d;                 /* 소수부를 버리는 변환이 경고 없이 일어난다 */
    printf("%d\n", n);         /* 3 */
    return 0;
}
```

Python 은 실행 중에 검사하지만 뜻이 맞지 않는 연산은 변환하지 않고 거부한다.

```python
try:
    print("1" + 1)
except TypeError as e:
    print("TypeError:", e)     # TypeError: can only concatenate str (not "int") to str
print(1 + True, "3" * 2)       # 2 33 — bool 은 int 의 하위 타입, str * int 는 반복으로 정의됨
```

**타입 안전성**은 "타입 검사를 통과한 프로그램은 타입 오류로 정의되지 않은 동작에 빠지지 않는다"는 성질이다. 이론에서는 두 정리로 나누어 증명한다.

```text
진행(progress)       잘 타입된 식은 이미 값이거나, 한 단계 더 계산할 수 있다 (막히지 않는다)
보존(preservation)   잘 타입된 식을 한 단계 계산해도 타입이 그대로 유지된다
```

C 는 `int` 배열의 범위 밖을 읽거나 포인터를 다른 타입으로 캐스팅해 읽는 코드가 검사를 통과하므로 타입 안전하지 않다. 컴파일러 과목의 의미 분석 단계가 이 검사를 구현하고, 프로그래밍 언어론에서는 타입 규칙을 추론 규칙으로 적어 위 두 정리를 구조적 귀납법으로 증명한다.

## 헷갈리기 쉬운 것

- **정적/동적 vs 강/약**: 정적/동적은 검사 **시점**, 강/약은 암묵적 변환을 얼마나 허용하느냐다. 서로 독립이라 C 는 정적·약, Python 은 동적·강이다.
- **강/약의 정의**: 정적/동적과 달리 강타입·약타입은 합의된 엄밀한 정의가 없는 상대적 표현이다. 시험 답안에서는 "암묵적 형변환 허용 정도" 또는 "타입 안전성 보장 여부" 중 어느 뜻으로 쓰는지 밝힌다.
- **정적 타입 vs 타입 표기**: 정적 타입 언어라고 타입을 모두 적어야 하는 것은 아니다. 타입 추론이 있으면 표기 없이도 실행 전에 검사된다.
- **타입 검사의 한계**: 타입 검사를 통과해도 0 으로 나누기나 무한 루프는 남는다. 타입 시스템은 보수적이어서 실제로는 문제없는 프로그램을 거부하기도 한다.
