---
id: programming-paradigm
term: 프로그래밍 패러다임
aliases:
  - Programming Paradigm
  - 명령형 프로그래밍
  - 선언형 프로그래밍
  - Imperative Programming
  - Declarative Programming
category: lang
tags:
  - 프로그래밍기초
  - 함수형
  - OOP
level: 1
kind: concept
related:
  - functional-programming
  - oop
  - lambda-calculus
  - type-system
  - sql
  - higher-order-function
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

프로그램을 **무엇의 조합으로 보고 어떻게 서술할지** 정하는 큰 틀의 작성 양식.

## 비유

**길 안내 방식**. "200m 직진 후 좌회전"처럼 동작을 차례로 일러 주는 방식이 있고, "시청 정문"이라고 목적지만 말하고 경로는 내비게이션에 맡기는 방식이 있다.

## 예시

같은 문제 "1~6 중 짝수의 제곱의 합"(4 + 16 + 36 = 56)을 패러다임별로 쓴다.

```python
nums = [1, 2, 3, 4, 5, 6]

# 명령형(절차적): 상태(total)를 명령문으로 한 단계씩 바꾼다
total = 0
for n in nums:
    if n % 2 == 0:
        total += n * n
print(total)                                   # 56

# 함수형: 상태 변경 없이 함수를 합성한다
from functools import reduce
print(reduce(lambda acc, n: acc + n,
             map(lambda n: n * n, filter(lambda n: n % 2 == 0, nums)), 0))   # 56

# 객체지향: 상태와 그 상태를 다루는 동작을 객체로 묶고 메시지를 보낸다
class EvenSquareSum:
    def __init__(self): self.total = 0
    def add(self, n):
        if n % 2 == 0: self.total += n * n
acc = EvenSquareSum()
for n in nums: acc.add(n)
print(acc.total)                               # 56
```

```sql
-- 선언형: 원하는 결과의 조건만 쓴다. 어떤 순서로 훑을지는 DBMS 가 정한다
SELECT SUM(n * n) FROM nums WHERE n % 2 = 0;   -- 56
```

```prolog
% 논리형: 사실과 규칙을 적고 질의하면, 처리기가 규칙을 만족하는 값을 탐색한다
parent(tom, bob).  parent(bob, ann).
ancestor(X, Y) :- parent(X, Y).
ancestor(X, Y) :- parent(X, Z), ancestor(Z, Y).
% ?- ancestor(tom, Who).   Who = bob ; Who = ann.
```

분류의 큰 줄기는 둘이다. **명령형**은 "어떻게"를 쓰며 절차적·객체지향이 여기 속하고, **선언형**은 "무엇을"을 쓰며 함수형·논리형·질의 언어가 여기 속한다. 명령형은 튜링 기계(상태를 바꾸는 기계), 함수형은 람다 계산, 논리형은 술어 논리를 바탕 모델로 삼는다. 프로그래밍 언어론에서는 패러다임마다 변수의 의미(저장 공간인가, 값에 붙인 이름인가)와 평가 전략, 타입 시스템이 어떻게 달라지는지를 이어서 다룬다.

## 헷갈리기 쉬운 것

- **패러다임 vs 언어**: 대부분의 언어는 다중 패러다임이다. 위 Python 코드처럼 한 언어로 세 방식을 모두 쓸 수 있고, 패러다임은 언어가 아니라 코드의 작성 방식에 붙는 이름이다.
- **절차적 vs 객체지향**: 둘 다 명령형이다. 절차적은 데이터와 함수를 따로 두고, 객체지향은 데이터와 그것을 다루는 함수를 한 단위로 묶는다.
- **선언형 vs 함수형**: 함수형은 선언형의 한 갈래다. SQL·HTML·정규식처럼 함수 개념 없이도 선언형일 수 있다.
- **패러다임 vs 디자인 패턴**: 패러다임은 프로그램 전체의 사고 틀, 디자인 패턴은 그 안에서 반복되는 특정 설계 문제의 해법이다.
