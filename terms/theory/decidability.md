---
id: decidability
term: 결정 가능성
aliases:
  - Decidability
  - 결정 가능 언어
  - 인식 가능 언어
  - Turing-Recognizable
  - 재귀 열거 언어
category: theory
tags:
  - 계산이론
level: 3
kind: concept
related:
  - halting-problem
  - turing-machine
  - reduction
  - church-turing-thesis
  - dfa-nfa
  - chomsky-hierarchy
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

어떤 입력에도 **반드시 멈춰서** 예·아니오를 답하는 알고리즘이 있는가 하는 문제의 성질.

## 비유

**분실물 센터 문의**. "있습니다"든 "없습니다"든 반드시 답을 주는 직원과, 찾으면 알려 주지만 없을 때는 끝없이 창고만 뒤지는 직원의 차이다.

## 예시

언어 L 에 대해 튜링 기계 M 이 하는 일로 두 등급을 나눈다.

```text
                     w ∈ L 일 때        w ∉ L 일 때
결정한다(decide)      멈추고 수락         멈추고 거부
인식한다(recognize)   멈추고 수락         거부하거나, 멈추지 않는다
```

결정 가능한 문제의 예: E_DFA = "주어진 DFA 가 아무 문자열도 수락하지 않는가". 시작 상태에서 수락 상태에 닿을 수 있는지 그래프 탐색으로 확인하면 되고, 상태가 유한하므로 반드시 끝난다.

```python
from collections import deque

def e_dfa(delta, start, accept):
    seen, q = {start}, deque([start])
    while q:
        s = q.popleft()
        if s in accept: return False          # 수락 상태에 닿는다 → 공집합이 아니다
        for a in "01":
            t = delta[(s, a)]
            if t not in seen: seen.add(t); q.append(t)
    return True                               # 방문할 상태가 바닥나면 종료

d = {("A","0"):"A", ("A","1"):"B", ("B","0"):"A", ("B","1"):"B",
     ("C","0"):"C", ("C","1"):"C"}
print(e_dfa(d, "A", {"C"}), e_dfa(d, "A", {"B"}))   # True False — C 는 A 에서 닿지 않는다
```

인식만 되는 문제의 모양은 "실행해 보고 끝나면 예"다.

```python
def reaches_one(n):                   # 3n+1 규칙으로 1 에 도달하면 멈추고 수락
    steps = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1; steps += 1
    return steps

print(reaches_one(27))                # 111
```

이 함수는 1 에 도달하는 n 에서는 멈추지만, 도달하지 않는 n 이 있다면 그 입력에서는 영원히 돈다. 그대로는 인식기일 뿐 결정기가 아니다. 같은 구조로 A_TM = "기계 M 이 입력 w 를 수락하는가"는 M 을 w 로 돌려 보는 만능 튜링 기계가 인식하지만, 결정하는 기계는 없다(대각선 논법).

두 등급을 잇는 정리: **L 이 결정 가능 ⇔ L 과 L 의 여집합이 모두 인식 가능**. 두 인식기를 한 단계씩 번갈아 돌리면 w 는 둘 중 한쪽에 속하므로 어느 하나가 반드시 수락하고, 그때 멈추면 된다. 따라서 A_TM 의 여집합은 인식조차 되지 않는다. 계산 이론 과목에서 이후의 결정 불가능성 증명은 대부분 A_TM 이나 정지 문제에서 환원하는 방식으로 진행된다.

## 헷갈리기 쉬운 것

- **결정 불가능 vs 인식 불가능**: 정지 문제는 결정 불가능하지만 인식은 가능하다. 그 여집합("멈추지 않는다")은 인식도 불가능하다.
- **결정 가능 vs 다루기 쉬움**: 결정 가능은 "언젠가 멈춘다"만 보장한다. 지수 시간이 걸려도 결정 가능이다. 다항 시간 여부는 P·NP 에서 따로 다룬다.
- **개별 입력 vs 문제 전체**: 결정 불가능은 모든 입력을 처리하는 하나의 알고리즘이 없다는 뜻이다. 특정 프로그램 하나가 멈추는지는 증명할 수 있는 경우가 많다.
- **용어 짝**: 결정 가능 = 재귀 언어, 인식 가능 = 재귀 열거 언어 = 준결정 가능. 교재마다 다른 이름을 쓴다.
