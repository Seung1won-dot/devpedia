---
id: pushdown-automata
term: 푸시다운 오토마타
aliases:
  - Pushdown Automaton
  - PDA
  - 내리누름 오토마타
  - 스택 오토마타
category: theory
tags:
  - 계산이론
  - 컴파일러
level: 3
kind: concept
related:
  - context-free-grammar
  - dfa-nfa
  - stack-queue
  - chomsky-hierarchy
  - parser
  - ll-lr-parsing
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

유한 상태 기계에 **스택 하나**를 붙여 문맥 자유 언어를 인식하는 계산 모델.

## 비유

**식당의 접시 더미**. 0 을 볼 때마다 접시를 하나 올리고 1 을 볼 때마다 하나 내리면 개수를 맞출 수 있지만, 맨 위 접시만 볼 수 있어서 더미 중간은 확인하지 못한다.

## 예시

L = { 0ⁿ1ⁿ | n ≥ 1 } 을 인식하는 PDA 다. 전이는 (상태, 입력 글자, 스택 top) → (다음 상태, top 자리에 넣을 문자열)이고, Z 는 스택 바닥 기호다.

```text
(q0, 0, Z) → (q0, 0Z)     첫 0: 0 을 push
(q0, 0, 0) → (q0, 00)     계속 0: push
(q0, 1, 0) → (q1, ε)      첫 1: pop 하고 q1 로 (이제 0 은 못 온다)
(q1, 1, 0) → (q1, ε)      계속 1: pop
수락: 입력을 다 읽었을 때 상태가 q1 이고 스택이 Z 뿐
```

```python
delta = {("q0","0","Z"):("q0","0Z"), ("q0","0","0"):("q0","00"),
         ("q0","1","0"):("q1",""),  ("q1","1","0"):("q1","")}

def pda(w):
    state, stack = "q0", "Z"                  # 문자열의 맨 앞이 스택 top
    for ch in w:
        key = (state, ch, stack[0])
        if key not in delta: return False     # 정의되지 않은 전이 → 거부
        state, push = delta[key]
        stack = push + stack[1:]
    return state == "q1" and stack == "Z"

print(pda("000111"), pda("0010"), pda("011"), pda("001"))   # True False False False
```

"000111" 을 읽는 동안의 (상태, 스택) 변화:

```text
읽은 글자   0        0         0          1         1        1
상태·스택   q0 0Z    q0 00Z    q0 000Z    q1 00Z    q1 0Z    q1 Z    → 수락
```

"011" 은 마지막 1 에서 top 이 Z 라 전이가 없고, "001" 은 스택에 0 이 남아 거부된다. 유한 오토마타가 못 하는 "개수 맞추기"를 스택이 대신 기억한다. PDA 가 인식하는 언어는 문맥 자유 문법이 생성하는 언어와 정확히 같고, 컴파일러의 LL·LR 파서는 파싱 표(상태 전이)와 스택으로 이루어진 결정적 PDA 다. 재귀 하향 파서에서는 함수 호출 스택이 그 역할을 한다.

## 헷갈리기 쉬운 것

- **결정적 vs 비결정적**: 유한 오토마타와 달리 PDA 는 비결정적인 쪽이 더 강하다. 짝수 길이 회문 { w wᴿ } 은 가운데를 추측해야 해서 비결정적 PDA 로만 인식된다.
- **스택 하나의 한계**: { aⁿbⁿcⁿ } 은 인식하지 못한다. b 를 읽으며 a 를 다 꺼내면 c 와 비교할 것이 남지 않는다.
- **스택 두 개**: 스택을 두 개 붙이면 테이프의 왼쪽·오른쪽을 흉내 낼 수 있어 튜링 기계와 같은 능력이 된다.
- **수락 방식**: "최종 상태로 수락"과 "빈 스택으로 수락" 두 정의가 있고, 비결정적 PDA 에서는 인식하는 언어 범위가 같다. 시험에서는 어느 정의를 쓰는지 먼저 확인한다.
