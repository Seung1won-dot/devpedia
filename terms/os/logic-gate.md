---
id: logic-gate
term: 논리 게이트
aliases:
  - Logic Gate
  - 논리 소자
  - 게이트
  - NAND 게이트
category: os
tags:
  - 논리회로
  - 하드웨어
  - 컴퓨터구조
level: 1
kind: concept
related:
  - boolean-algebra
  - truth-table
  - combinational-circuit
  - adder
  - bitwise
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

0과 1 입력 몇 개를 받아 **불 연산 하나**의 결과를 내보내는 디지털 회로의 최소 부품.

## 비유

**레고의 기본 블록**. 모양은 몇 종류뿐이지만 이어 붙이면 덧셈기도 CPU 도 만들 수 있다.

## 예시

2입력 기본 6종의 출력을 한 표에 모으면 다음과 같다.

| A | B | AND | OR | NAND | NOR | XOR | XNOR |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

NOT 은 입력이 하나이고 값을 뒤집는다. 시험 단골은 "NAND 만으로 다른 게이트를 만들어라"이다.

```text
NOT A   = NAND(A, A)                          게이트 1개
A AND B = NAND(NAND(A,B), NAND(A,B))          게이트 2개
A OR B  = NAND(NAND(A,A), NAND(B,B))          게이트 3개  (드모르간: A+B = (A'·B')')
A XOR B = NAND(NAND(A,T), NAND(B,T)),  T = NAND(A,B)   게이트 4개
```

검산(A=1, B=0 의 XOR): T = NAND(1,0) = 1, NAND(1,1) = 0, NAND(0,1) = 1, NAND(0,1) = 1 → XOR = 1.

```python
from itertools import product
nand = lambda a, b: 1 - (a & b)
for a, b in product([0, 1], repeat=2):
    t = nand(a, b)
    assert nand(a, a) == 1 - a
    assert nand(nand(a, b), nand(a, b)) == a & b
    assert nand(nand(a, a), nand(b, b)) == a | b
    assert nand(nand(a, t), nand(b, t)) == a ^ b
print("ok")   # ok
```

NOT·AND·OR 를 모두 만들 수 있으므로 NAND 하나로 어떤 불 함수든 구현된다(범용 게이트, NOR 도 같다). CMOS 에서는 NAND·NOR 가 AND·OR 보다 트랜지스터가 적게 들어 실제 칩도 이 둘을 기본으로 쓴다. 논리회로에서는 곱의 합 식을 NAND-NAND 2단 회로로 바꾸는 문제로, 컴퓨터구조에서는 가산기·ALU·멀티플렉서의 재료로 다시 나온다.

## 헷갈리기 쉬운 것

- **XOR vs OR**: 입력이 둘 다 1일 때 OR 는 1, XOR 는 0 이다. XOR 는 "두 입력이 다르면 1"이고, 입력이 여러 개면 1의 개수가 홀수일 때 1 이다.
- **NAND vs NOR 의 범용성**: 둘 다 단독으로 범용이다. AND 만, OR 만, 또는 AND+OR 조합은 NOT 을 만들 수 없어 범용이 아니다.
- **버블(작은 동그라미)**: 회로도에서 출력이나 입력에 붙은 동그라미는 NOT 을 뜻한다. 입력 양쪽에 버블이 붙은 OR 기호는 NAND 와 같은 게이트다(드모르간).
