---
id: lambda-calculus
term: 람다 계산
aliases:
  - Lambda Calculus
  - 람다 대수
  - 람다 계산법
  - λ-calculus
category: lang
tags:
  - 함수형
  - 계산이론
level: 3
kind: concept
related:
  - church-turing-thesis
  - functional-programming
  - closure
  - higher-order-function
  - turing-machine
  - lazy-evaluation
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

**함수를 만드는 것과 적용하는 것**만으로 모든 계산을 표현하는 형식 체계.

## 비유

**부품이 한 종류뿐인 조립 장난감**. 숫자도 참·거짓도 반복도 따로 주어지지 않고, "입력을 받아 바꿔 끼우는 조각" 하나만으로 전부 조립해 낸다.

## 예시

문법은 세 가지뿐이다.

```text
x          변수
λx.M       추상화: 매개변수 x, 몸체 M 인 함수
M N        적용: 함수 M 에 인자 N 을 준다 (왼쪽 결합: M N P = (M N) P)
```

계산 규칙은 β-축약 하나다. (λx.M) N 은 M 안의 x 를 N 으로 바꿔 쓴 것으로 줄어든다.

```text
(λx.λy.x) a b
→ (λy.a) b          x 를 a 로 치환
→ a                 y 는 몸체에 없으므로 b 는 버려진다
```

숫자는 "f 를 몇 번 적용하는가"로 나타낸다(처치 수). 다음 수를 만드는 SUCC 를 1 에 적용해 본다.

```text
ONE  = λf.λx.f x
TWO  = λf.λx.f (f x)
SUCC = λn.λf.λx.f (n f x)

SUCC ONE
→ λf.λx.f (ONE f x)
→ λf.λx.f ((λx.f x) x)
→ λf.λx.f (f x)            = TWO
```

Python 의 `lambda` 로 그대로 옮길 수 있다.

```python
ZERO  = lambda f: lambda x: x
SUCC  = lambda n: lambda f: lambda x: f(n(f)(x))
ADD   = lambda m: lambda n: lambda f: lambda x: m(f)(n(f)(x))
MUL   = lambda m: lambda n: lambda f: m(n(f))
to_int = lambda n: n(lambda k: k + 1)(0)

TWO = SUCC(SUCC(ZERO)); THREE = SUCC(TWO)
print(to_int(ADD(TWO)(THREE)), to_int(MUL(TWO)(THREE)))   # 5 6

# 이름 없는 함수로 재귀 만들기: 고정점 조합자 (즉시 평가 언어용 Z 조합자)
Z = lambda f: (lambda x: f(lambda v: x(x)(v)))(lambda x: f(lambda v: x(x)(v)))
fact = Z(lambda self: lambda n: 1 if n == 0 else n * self(n - 1))
print(fact(5))                                            # 120
```

인자를 여러 개 받는 함수는 `λx.λy.…` 처럼 하나씩 받는 함수의 연쇄로 쓴다(커링). 데이터·조건·재귀가 모두 함수만으로 표현되므로 람다 계산은 튜링 기계와 같은 계산 능력을 갖는다. 함수형 언어의 이론적 뼈대이고, 프로그래밍 언어론에서는 여기에 타입을 붙인 단순 타입 람다 계산으로 타입 시스템과 평가 전략(값에 의한 호출, 이름에 의한 호출)을 정의한다.

## 헷갈리기 쉬운 것

- **자유 변수와 이름 충돌**: 치환할 때 인자의 자유 변수가 몸체의 매개변수 이름에 붙잡히면 뜻이 바뀐다. (λx.λy.x) y 를 그대로 치환해 λy.y 로 쓰면 틀리고, 먼저 매개변수 이름을 바꿔(α-변환) λz.y 를 얻어야 한다.
- **축약 순서**: 어느 부분부터 줄이느냐에 따라 끝나기도 하고 안 끝나기도 한다. (λx.a) ((λx.x x)(λx.x x)) 는 바깥부터 줄이면 바로 a 지만 인자부터 줄이면 끝나지 않는다. 다만 끝나는 경우의 결과는 순서와 무관하게 같다(처치-로서 정리).
- **Y 조합자 vs Z 조합자**: Y = λf.(λx.f (x x))(λx.f (x x)) 를 Python 처럼 인자를 먼저 계산하는 언어에 그대로 쓰면 무한 재귀에 빠진다. 계산을 한 번 미루는 Z 를 쓴다.
- **언어의 `lambda` 키워드**: 익명 함수 문법은 람다 계산에서 이름을 빌려 온 것일 뿐이다. 람다 계산 자체는 변수·추상화·적용만 있는 계산 모델이다.
