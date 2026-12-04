---
id: dfa-nfa
term: DFA와 NFA
aliases:
  - Deterministic Finite Automaton
  - Nondeterministic Finite Automaton
  - 결정적 유한 오토마타
  - 비결정적 유한 오토마타
  - 부분집합 구성
category: theory
tags:
  - 계산이론
  - 컴파일러
level: 2
kind: concept
related:
  - finite-automata
  - regular-language
  - regex
  - lexer
  - pumping-lemma
  - pushdown-automata
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

다음 상태가 **하나로 정해지는** 것과 **여러 갈래를 허용하는** 것, 두 종류의 유한 상태 인식기.

## 비유

**미로 찾기**. 한쪽은 갈림길마다 표지판이 하나뿐이라 길이 정해져 있고, 다른 쪽은 갈림길마다 분신을 만들어 모든 길로 동시에 보내 한 명이라도 출구에 닿으면 성공으로 친다.

## 예시

언어 L = "끝에서 두 번째 글자가 1 인 0/1 문자열"을 인식하는 NFA 다. q0 에서 1 을 읽을 때 "지금이 끝에서 두 번째"라고 추측해 q1 로 갈라진다.

```text
NFA (시작 q0, 수락 q2)          0          1
  q0                          {q0}       {q0, q1}
  q1                          {q2}       {q2}
  q2                          ∅          ∅
```

부분집합 구성은 "NFA 가 동시에 있을 수 있는 상태들의 집합"을 DFA 의 상태 하나로 삼는다. 시작 상태 {q0} 에서 닿는 집합만 만들어 나간다.

```text
DFA                              0      1
  A = {q0}            (시작)     A      B
  B = {q0, q1}                   C      D
  C = {q0, q2}        (수락)     A      B
  D = {q0, q1, q2}    (수락)     C      D
```

B 에서 1 을 읽으면 q0 → {q0, q1}, q1 → {q2} 의 합집합 {q0, q1, q2} = D 가 된다. q2 를 포함하는 집합이 수락 상태다.

```python
nfa = {("q0","0"):{"q0"}, ("q0","1"):{"q0","q1"}, ("q1","0"):{"q2"}, ("q1","1"):{"q2"}}
start, dfa = frozenset({"q0"}), {}
todo = [start]
while todo:                                   # 부분집합 구성
    S = todo.pop()
    for a in "01":
        T = frozenset(q for s in S for q in nfa.get((s, a), ()))
        dfa[(S, a)] = T
        if T not in {k[0] for k in dfa} and T not in todo: todo.append(T)

def run(w):
    S = start
    for ch in w: S = dfa[(S, ch)]
    return "q2" in S

print(len({k[0] for k in dfa}))                 # 4
print(run("0110"), run("0101"), run("10"))      # True False True
```

"0110" 은 A → A → B → D → C 로 끝나 수락된다. NFA 는 상태 3 개, DFA 는 4 개다. "끝에서 k 번째가 1" 로 일반화하면 NFA 는 k + 1 개로 충분하지만 DFA 는 마지막 k 글자를 모두 기억해야 해서 2ᵏ 개가 필요하다. 인식하는 언어의 범위는 같고 크기만 다르다는 것이 핵심이다. 컴파일러의 어휘 분석기 생성기는 정규식 → NFA(톰슨 구성) → DFA(부분집합 구성) → 최소화 순서로 이 과정을 그대로 수행한다.

## 헷갈리기 쉬운 것

- **비결정 vs 확률**: NFA 는 무작위로 한 길을 고르는 기계가 아니다. 수락으로 가는 길이 하나라도 있으면 수락이다.
- **표현력 vs 크기**: NFA 가 DFA 보다 더 많은 언어를 인식하는 것은 아니다. 둘 다 정확히 정규 언어를 인식하고, 차이는 상태 수(최악 2ⁿ 배)와 실행 방식이다.
- **전이 함수의 모양**: DFA 는 (상태, 글자) → 상태 하나이고 모든 칸이 채워져야 한다. NFA 는 (상태, 글자 또는 ε) → 상태의 집합이며 공집합(갈 곳 없음)도 허용한다.
- **ε-전이**: 글자를 읽지 않고 이동하는 전이다. 부분집합 구성에서는 각 집합에 ε 로 닿는 상태를 모두 더한 ε-닫힘을 먼저 구한다.
