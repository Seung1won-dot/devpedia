---
id: equivalence-relation
term: 동치 관계
aliases:
  - Equivalence Relation
  - 동치류
  - Equivalence Class
  - 동치 분할
category: theory
tags:
  - 이산수학
level: 2
kind: concept
related:
  - set-relation
  - modular-arithmetic
  - partial-order
  - union-find
  - function-injective-surjective
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

**반사·대칭·추이**를 모두 만족해 집합을 겹치지 않는 묶음들로 나누는 관계.

## 비유

**같은 반 친구**. 나는 나와 같은 반이고, 내가 너와 같은 반이면 너도 나와 같은 반이며, 그렇게 묶인 반들은 전교생을 겹치지 않게 나눈다.

## 예시

집합 S = {0, 1, …, 8} 위에서 a ~ b 를 "a − b 가 3 의 배수"로 정의한다.

```text
반사  a − a = 0 은 3 의 배수                          → a ~ a
대칭  a − b = 3k 이면 b − a = 3(−k)                    → b ~ a
추이  a − b = 3k, b − c = 3m 이면 a − c = 3(k + m)     → a ~ c
```

세 조건이 모두 성립하므로 동치 관계이고, 서로 관계있는 원소끼리 모으면 동치류가 된다.

```python
S = range(9)
R = lambda a, b: (a - b) % 3 == 0
classes = []
for a in S:
    for c in classes:
        if R(a, c[0]):          # 대표 원소 하나와만 비교해도 된다(대칭·추이 덕분)
            c.append(a); break
    else:
        classes.append([a])
print(classes)                  # [[0, 3, 6], [1, 4, 7], [2, 5, 8]]
```

동치류 [0], [1], [2] 는 서로 겹치지 않고 합치면 S 전체다. 이런 나눔을 **분할**이라 하며, 동치 관계와 분할은 하나가 정해지면 다른 하나도 정해진다.

반례도 같은 방법으로 확인한다. "|a − b| ≤ 1" 은 반사·대칭이지만 0 ~ 1, 1 ~ 2 인데 0 ~ 2 가 아니어서 추이가 깨진다. 그래서 묶음이 겹치고 분할이 생기지 않는다.

합동식(mod n)의 잉여류, 유니온 파인드가 관리하는 "같은 집합" 관계, 그래프의 연결 요소, DFA 최소화에서 "구별할 수 없는 상태"끼리 합치는 과정이 모두 동치류를 구하는 일이다. 프로그래밍에서 `equals` 를 직접 구현할 때 지켜야 하는 규약도 이 세 조건이다.

## 헷갈리기 쉬운 것

- **동치 관계 vs 부분 순서**: 둘 다 반사·추이를 요구하고, 세 번째 조건만 다르다. 대칭이면 동치 관계, 반대칭이면 부분 순서다.
- **대칭 vs 반대칭**: 반대칭은 "대칭이 아니다"가 아니다. 등호(=)는 대칭이면서 반대칭이다.
- **동치류의 대표**: [0] 과 [3] 은 같은 동치류다. 대표 원소는 누구를 골라도 되고, 대표에 따라 결과가 달라지지 않는 연산만 잘 정의된다(well-defined).
- **"대칭 + 추이면 반사"는 틀린 추론**: 어떤 원소와도 관계가 없는 원소가 있으면 a ~ b, b ~ a 에서 a ~ a 를 끌어낼 b 가 없다.
