---
id: chomsky-hierarchy
term: 촘스키 위계
aliases:
  - Chomsky Hierarchy
  - 촘스키 계층
  - 형식 언어 계층
  - 촘스키 분류
category: theory
tags:
  - 계산이론
  - 컴파일러
level: 3
kind: concept
related:
  - regular-language
  - context-free-grammar
  - pushdown-automata
  - turing-machine
  - dfa-nfa
  - pumping-lemma
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

형식 문법을 **생성 규칙 모양의 제약**에 따라 네 단계 포함 관계로 나눈 분류.

## 비유

**크기가 다른 네 겹의 러시아 인형**. 안쪽 인형일수록 규칙이 엄격해 만들 수 있는 문장은 적지만, 그만큼 단순한 기계로 검사할 수 있다.

## 예시

대문자는 비단말 기호, 소문자는 단말 기호, α·β·γ 는 기호들의 열이다.

| 유형 | 문법 | 규칙의 모양 | 인식하는 기계 | 대표 언어 |
| :-- | :-- | :-- | :-- | :-- |
| 3 | 정규 | A → aB, A → a, A → ε | 유한 오토마타 | a\*b\* |
| 2 | 문맥 자유 | A → γ | 푸시다운 오토마타 | aⁿbⁿ |
| 1 | 문맥 의존 | αAβ → αγβ (γ 는 비어 있지 않음) | 선형 유계 오토마타 | aⁿbⁿcⁿ |
| 0 | 무제한 | α → β | 튜링 기계 | 튜링 기계가 인식하는 모든 언어 |

포함 관계는 유형 3 ⊂ 2 ⊂ 1 ⊂ 0 이고 각 단계는 진부분집합이다. 위 표의 대표 언어가 그 증거로, aⁿbⁿ 은 유형 2 이지만 3 은 아니고 aⁿbⁿcⁿ 은 유형 1 이지만 2 는 아니다.

문법으로 문자열을 만들어 보면 차이가 보인다.

```text
유형 3   S → aS | bT | ε,  T → bT | ε          S ⇒ aS ⇒ aaS ⇒ aabT ⇒ aabbT ⇒ aabb
유형 2   S → aSb | ε                           S ⇒ aSb ⇒ aaSbb ⇒ aabb
```

유형 3 문법은 비단말이 항상 오른쪽 끝에만 있어 왼쪽에서 오른쪽으로 한 방향으로만 자란다. 그래서 a 를 몇 개 썼는지 기억하지 못해 "aab" 도 만든다. 유형 2 는 S 가 가운데에 있어 양쪽을 짝지어 늘린다.

판정에 필요한 기억 장치로 보면 다음과 같다.

```python
import re
def type3(s): return re.fullmatch(r"a*b*", s) is not None       # 상태만
def type2(s): n = len(s) // 2; return s == "a" * n + "b" * n     # 카운터(스택) 하나
def type1(s): n = len(s) // 3; return s == "a" * n + "b" * n + "c" * n   # 입력 길이만큼의 작업 공간

for w in ["aabbb", "aabb", "aabbcc"]:
    print(w, type3(w), type2(w), type1(w))
# aabbb True False False / aabb True True False / aabbcc False False True
```

컴파일러가 이 구분을 그대로 쓴다. 토큰은 유형 3(정규식·렉서), 구문은 유형 2(BNF·파서)로 처리하고, "선언한 변수만 사용" 같은 문맥 의존 조건은 문법이 아니라 심벌 테이블을 쓰는 의미 분석으로 넘긴다.

## 헷갈리기 쉬운 것

- **번호의 방향**: 번호가 클수록 제약이 강하고 언어 집합은 작다. 유형 0 이 가장 넓다.
- **문법의 유형 vs 언어의 유형**: 언어의 유형은 그 언어를 만드는 가장 제한적인 문법으로 정한다. 유형 2 문법으로 쓰였더라도 같은 언어를 정규 문법으로 쓸 수 있으면 정규 언어다.
- **"문맥 자유"의 뜻**: 규칙 왼쪽에 비단말 하나만 있어 주변 기호와 무관하게 바꿔 쓸 수 있다는 뜻이다. 문맥 의존은 αAβ 처럼 양옆이 맞을 때만 A 를 바꾼다.
- **유형 0 밖**: 모든 언어가 위계 안에 있는 것은 아니다. 정지 문제의 여집합처럼 어떤 튜링 기계로도 인식할 수 없는 언어가 있다.
