---
id: church-turing-thesis
term: 처치-튜링 명제
aliases:
  - Church-Turing Thesis
  - 처치-튜링 논제
  - 처치-튜링 가설
  - 계산 가능성 논제
category: theory
tags:
  - 계산이론
level: 3
kind: concept
related:
  - turing-machine
  - lambda-calculus
  - halting-problem
  - decidability
  - chomsky-hierarchy
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

**절차대로 따라 하면 풀리는 문제**는 모두 튜링 기계로도 계산된다는 주장.

## 비유

**서로 다른 나라의 요리 도구**. 냄비·웍·타진처럼 생김새는 달라도 만들 수 있는 요리의 범위가 같다면, 어느 하나를 "요리 가능"의 기준으로 삼아도 된다는 생각이다.

## 예시

3 + 2 를 서로 다른 세 가지 계산 모델로 계산한다.

```python
# (1) 튜링 기계: 단항수 덧셈 "111+11" → "11111"
def tm_add(tape):
    t, head, state = list(tape) + ["_"], 0, "scan"
    while state != "halt":
        c = t[head]
        if state == "scan":
            if c == "+": t[head] = "1"; head += 1          # + 를 1 로 덮어쓴다
            elif c == "_": head -= 1; state = "erase"     # 오른쪽 끝에 닿으면 한 칸 되돌아간다
            else: head += 1
        elif state == "erase":
            t[head] = "_"; state = "halt"                 # 늘어난 1 하나를 지운다
    return "".join(t).strip("_")

# (2) 람다 계산: 처치 수 — n 은 "f 를 n 번 적용하는 함수"
three = lambda f: lambda x: f(f(f(x)))
two   = lambda f: lambda x: f(f(x))
add   = lambda m: lambda n: lambda f: lambda x: m(f)(n(f)(x))
to_int = lambda n: n(lambda k: k + 1)(0)

# (3) 재귀 함수: add(m, 0) = m, add(m, n+1) = succ(add(m, n))
def rec_add(m, n):
    return m if n == 0 else rec_add(m, n - 1) + 1

print(tm_add("111+11"), to_int(add(three)(two)), rec_add(3, 2))   # 11111 5 5
```

(1) 은 테이프와 상태, (2) 는 함수 적용, (3) 은 재귀 정의만 쓴다. 출발점이 전혀 다른데 계산할 수 있는 함수의 범위가 같다는 것은 **증명된 정리**다(튜링 기계 ⇔ 람다 계산 ⇔ 일반 재귀 함수). 이후 제안된 레지스터 기계, 다중 테이프 튜링 기계, 실제 프로그래밍 언어도 모두 이 범위를 넘지 못했다.

명제 자체는 그 위에 한 걸음을 더 얹는다. "사람이 직관적으로 알고리즘이라 부르는 것"이라는 수학 바깥의 개념을 튜링 기계와 같다고 보자는 것이다. 이 명제를 받아들이기 때문에 "정지 문제를 푸는 튜링 기계가 없다"에서 "정지 문제를 푸는 알고리즘은 어떤 언어·어떤 컴퓨터로도 없다"로 넘어갈 수 있다. 계산 이론 과목에서 결정 불가능성 증명을 쓸 때 튜링 기계의 전이표 대신 의사 코드로 서술해도 되는 근거이기도 하다.

## 헷갈리기 쉬운 것

- **정리 vs 명제**: 모델 사이의 동등성은 증명된 정리지만, 명제 자체는 "직관적 계산 가능성"이 형식적 대상이 아니어서 증명할 수 없다. 반례가 나오면 깨질 수 있으나 아직 나온 적이 없다.
- **계산 가능성 vs 효율**: 이 명제는 "풀 수 있느냐"만 말한다. 얼마나 빨리 푸느냐는 복잡도 이론의 문제다.
- **양자 컴퓨터**: 양자 컴퓨터도 튜링 기계가 못 푸는 문제를 풀지는 못한다. 일부 문제를 더 빠르게 풀 수 있다고 알려져 있을 뿐이며, 이것은 효율에 관한 "확장된 처치-튜링 명제" 쪽의 논점이다.
- **튜링 완전**: 어떤 언어가 튜링 기계를 흉내 낼 수 있다는 성질이다. 이 명제 덕분에 "튜링 완전한 언어는 계산 가능한 것을 모두 계산한다"고 말할 수 있다.
