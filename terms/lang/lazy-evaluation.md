---
id: lazy-evaluation
term: 지연 평가
aliases:
  - Lazy Evaluation
  - 느긋한 계산법
  - 게으른 평가
  - Call by Need
  - 필요에 의한 호출
category: lang
tags:
  - 함수형
  - 성능최적화
level: 2
kind: concept
related:
  - generator-iterator
  - functional-programming
  - lambda-calculus
  - memoization
  - closure
  - tail-recursion
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

식의 값을 **실제로 필요해지는 순간까지** 계산하지 않고 미뤄 두는 실행 전략.

## 비유

**주문을 받고 나서 만드는 식당**. 미리 만들어 쌓아 두지 않으니 안 팔릴 음식에 재료를 쓰지 않지만, 주문이 들어온 순간에 기다리는 시간이 생긴다.

## 예시

즉시 평가와 지연 평가에서 계산이 일어나는 시점을 출력으로 확인한다.

```python
from itertools import count, islice

def trace(x):
    print("계산:", x); return x * x

eager = [trace(x) for x in range(1, 4)]     # 리스트: 만드는 즉시 "계산: 1, 2, 3" 이 모두 찍힌다
lazy = (trace(x) for x in count(1))         # 제너레이터: 무한 수열인데 여기서는 아무것도 안 찍힌다
print(list(islice(lazy, 2)))                # 앞의 2 개만 요구 → "계산: 1", "계산: 2", [1, 4]
print(next(lazy))                           # 하나 더 요구   → "계산: 3", 9
```

`count(1)` 은 끝이 없는 수열이지만 요구한 만큼만 계산하므로 멈춘다. 언어 차원에서 지연 평가를 구현하는 장치는 **썽크**(thunk)다. 식을 계산하지 않고 "계산하는 방법"으로 싸 두었다가, 처음 값을 요구받을 때 계산하고 결과를 저장한다.

```python
class Thunk:
    def __init__(self, fn): self.fn, self.done = fn, False
    def force(self):
        if not self.done:
            self.value, self.done = self.fn(), True   # 첫 요구 때 한 번만 계산
        return self.value

t = Thunk(lambda: trace(7))     # 아직 출력 없음
print(t.force(), t.force())     # "계산: 7" 은 한 번만 찍히고, 49 49
```

인자 전달 방식으로 정리하면 다음과 같다.

```text
값에 의한 호출(call by value)     인자를 먼저 계산해서 넘긴다. 안 쓰는 인자도 계산한다
이름에 의한 호출(call by name)    식 그대로 넘긴다. 쓸 때마다 다시 계산한다
필요에 의한 호출(call by need)    식 그대로 넘기고, 처음 쓸 때 계산한 값을 재사용한다
```

Haskell 은 기본이 필요에 의한 호출이라 `take 5 [1..]` 처럼 무한 리스트를 그대로 다룬다. 즉시 평가 언어에도 부분적으로 들어 있다. `False and f()` 에서 `f` 를 부르지 않는 단락 평가, Python 의 제너레이터, Java 의 Stream, 데이터 처리 엔진이 변환을 계획으로만 쌓아 두다가 결과를 요구할 때 실행하는 방식이 모두 같은 발상이다. 프로그래밍 언어론에서는 람다 계산의 축약 순서(정규 순서와 적용 순서)와 연결해 다룬다.

## 헷갈리기 쉬운 것

- **지연 평가 vs 단락 평가**: 단락 평가는 `and`·`or` 같은 논리 연산자에만 적용되는 특수한 경우다. 지연 평가는 모든 인자와 자료 구조에 적용되는 일반 전략이다.
- **이름에 의한 호출 vs 필요에 의한 호출**: 둘 다 미루지만, 필요에 의한 호출은 결과를 저장해 한 번만 계산한다. 부수 효과가 없을 때 두 방식의 결과는 같고 비용만 다르다.
- **부수 효과와의 궁합**: 언제 계산될지 코드만 보고 알기 어려워 출력·예외·시간 측정의 순서가 예상과 달라진다. 제너레이터를 반환한 뒤 파일이 이미 닫혀 있는 오류가 대표적이다.
- **메모리**: 계산을 미룬다고 항상 절약되는 것은 아니다. 계산되지 않은 썽크가 길게 쌓이면 오히려 메모리를 많이 쓴다(공간 누수).
- **제너레이터는 일회용**: Python 제너레이터는 값을 저장하지 않아 한 번 소비하면 다시 순회할 수 없다. 썽크처럼 값을 기억하는 것과 다르다.
