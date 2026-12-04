---
id: predicate-logic
term: 술어 논리
aliases:
  - Predicate Logic
  - First-Order Logic
  - 1차 논리
  - 한정자
  - Quantifier
category: theory
tags:
  - 이산수학
level: 1
kind: concept
related:
  - propositional-logic
  - proof-techniques
  - set-relation
  - boolean-algebra
  - function-injective-surjective
  - proof-by-induction
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

변수가 든 문장에 **"모든"·"어떤"** 을 붙여 대상 전체에 대한 참·거짓을 따지는 논리 체계.

## 비유

**출석부 점검**. "모든 학생이 출석했다"(∀)는 한 명만 빠져도 거짓이고, "출석한 학생이 있다"(∃)는 한 명만 찾으면 참이다.

## 예시

술어 P(x) 는 x 에 값을 넣어야 참·거짓이 정해지는 문장이다. 정의역(논의 영역)을 D = {1, 2, 3, 4} 로 두고 한정자 순서를 바꿔 본다.

```text
(1) ∀x ∃y (x + y = 5)   x 마다 y 를 따로 골라도 된다: 1→4, 2→3, 3→2, 4→1   참
(2) ∃y ∀x (x + y = 5)   y 하나가 모든 x 를 감당해야 한다: 그런 y 는 없다      거짓
```

```python
D = [1, 2, 3, 4]
print(all(any(x + y == 5 for y in D) for x in D))   # (1) True
print(any(all(x + y == 5 for x in D) for y in D))   # (2) False

Q = lambda x: x % 2 == 0                            # 부정: ¬∀x Q(x) ≡ ∃x ¬Q(x)
print((not all(Q(x) for x in D)) == any(not Q(x) for x in D))   # True
```

부정은 한정자를 뒤집고 안쪽 술어를 부정하는 일을 바깥에서 안으로 반복한다.

```text
"모든 학생은 어떤 과목을 수강한다"      ∀s ∃c Takes(s, c)
부정                                   ¬∀s ∃c Takes(s, c)
                                     ≡ ∃s ¬∃c Takes(s, c)
                                     ≡ ∃s ∀c ¬Takes(s, c)    "아무 과목도 수강하지 않는 학생이 있다"
```

유한한 정의역에서 ∀ 는 `all`(AND 를 이어 붙인 것), ∃ 는 `any`(OR 를 이어 붙인 것)와 같으므로 위 부정 규칙은 드모르간 법칙의 확장이다. 이산수학의 증명 문제(반례 하나로 ∀ 명제를 깨기), 해석학의 ε-δ 정의, SQL 의 `EXISTS`·`NOT EXISTS`, 알고리즘의 루프 불변식 서술에 그대로 다시 쓰인다.

## 헷갈리기 쉬운 것

- **∀x ∃y vs ∃y ∀x**: 앞은 x 마다 y 가 달라도 되고, 뒤는 y 하나가 공통이어야 한다. 뒤가 참이면 앞도 참이지만 역은 성립하지 않는다.
- **명제 논리 vs 술어 논리**: 명제 논리는 "p, q" 처럼 쪼갤 수 없는 문장만 다룬다. "모든 사람은 죽는다, 소크라테스는 사람이다" 같은 추론은 변수와 한정자가 있어야 표현된다.
- **빈 정의역의 ∀**: 대상이 하나도 없으면 ∀x P(x) 는 참이다(공허한 참). `all([])` 이 `True` 인 이유다.
- **∀x (P(x) → Q(x)) 의 부정**: ∃x (P(x) ∧ ¬Q(x)) 다. 화살표를 그대로 두고 ∃x (P(x) → ¬Q(x)) 로 쓰면 틀린다.
