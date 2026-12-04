---
id: function-injective-surjective
term: 단사·전사·전단사 함수
aliases:
  - Injective, Surjective, Bijective Function
  - 일대일 함수
  - 일대일 대응
  - Injection
  - Bijection
category: theory
tags:
  - 이산수학
level: 1
kind: concept
related:
  - set-relation
  - pigeonhole-principle
  - combinatorics
  - hash-collision
  - equivalence-relation
  - predicate-logic
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

출력이 **겹치지 않는지**, 공역을 **빠짐없이 덮는지**로 함수를 나누는 세 가지 성질.

## 비유

**사람을 의자에 앉히기**. 한 의자에 두 명이 앉지 않으면 단사, 빈 의자가 없으면 전사, 둘 다면 사람과 의자가 정확히 하나씩 짝지어진 전단사다.

## 예시

f: A → B 에 대해 정의를 술어 논리로 쓰면 다음과 같다.

```text
단사   ∀a₁ ∀a₂ (f(a₁) = f(a₂) → a₁ = a₂)      출력이 같으면 입력도 같다
전사   ∀b ∈ B ∃a ∈ A (f(a) = b)                공역 = 치역
전단사 단사이면서 전사                           역함수가 존재한다
```

```python
def classify(f, A, B):
    image = [f(a) for a in A]
    inj = len(set(image)) == len(A)        # 서로 다른 입력 → 서로 다른 출력
    sur = set(image) == set(B)             # 공역의 모든 원소가 적어도 한 번 나온다
    return inj, sur

A = [0, 1, 2, 3]
print(classify(lambda x: 2 * x, A, range(8)))        # (True, False)  3 은 아무도 안 가리킨다
print(classify(lambda x: x % 2, A, [0, 1]))          # (False, True)  0 과 2 가 같은 곳으로
print(classify(lambda x: (x + 1) % 4, A, A))         # (True, True)   역함수는 (y - 1) % 4
print(classify(lambda x: x * x % 4, A, A))           # (False, False) 치역이 {0, 1}
```

증명 문제의 줄거리도 정의를 그대로 따른다. f(x) = 2x + 1 (정수 → 정수)은 2a + 1 = 2b + 1 이면 a = b 이므로 단사지만, f(x) = 2 를 만족하는 정수 x 가 없으므로 전사가 아니다.

유한 집합에서는 크기만으로 판단되는 것이 있다. 단사가 있으려면 |A| ≤ |B|, 전사가 있으려면 |A| ≥ |B|, 전단사가 있으려면 |A| = |B| 여야 한다. 첫 번째의 대우가 비둘기집 원리이고, 해시 함수가 키 공간보다 작은 버킷으로 보내는 한 충돌을 피할 수 없는 이유다. 조합론에서는 "두 집합 사이에 전단사를 만들어 개수가 같음을 보이는" 증명에, 계산 이론에서는 자연수와의 전단사 유무로 가산·비가산을 가르는 대각선 논법에 다시 쓰인다.

## 헷갈리기 쉬운 것

- **공역 vs 치역**: 공역은 함수를 정의할 때 정한 도착 집합, 치역은 실제로 나온 값의 집합이다. 같은 식 f(x) = x² 도 공역을 실수 전체로 잡으면 전사가 아니고, 0 이상의 실수로 잡으면 전사다.
- **일대일 함수 vs 일대일 대응**: 일대일 함수는 단사, 일대일 대응은 전단사를 뜻한다. 이름이 비슷해 시험에서 자주 바꿔 쓴다.
- **단사 vs 함수의 조건**: "입력 하나에 출력 하나"는 함수이기 위한 조건이고, 단사는 그 반대 방향인 "출력 하나에 입력 하나 이하"다.
- **무한 집합**: 유한 집합에서는 A 에서 A 로 가는 단사가 곧 전사지만, 무한 집합에서는 아니다. 자연수에서 n → 2n 은 단사이지만 홀수를 빠뜨린다.
