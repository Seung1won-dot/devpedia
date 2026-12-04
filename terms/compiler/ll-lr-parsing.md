---
id: ll-lr-parsing
term: LL/LR 파싱
aliases:
  - LL Parsing
  - LR Parsing
  - 하향식 파싱
  - 상향식 파싱
  - 시프트-리듀스 파싱
category: compiler
tags:
  - 컴파일러
  - 계산이론
level: 3
kind: concept
related:
  - parser
  - context-free-grammar
  - lexer
  - ast
  - pushdown-automata
  - stack-queue
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

토큰을 왼쪽부터 읽으며 파스 트리를 **뿌리부터 예측해 내려가거나 잎부터 묶어 올라가는** 두 방식.

## 비유

문장을 분석할 때 "문장은 주어+서술어일 것이다"라고 틀을 먼저 세우고 단어를 끼워 넣는 방법과, 단어를 읽어 가며 "이 둘은 명사구" 하고 아래에서부터 묶어 올리는 방법이다.

## 예시

**LL(1)** — 다음 토큰 1개만 보고 어떤 생성 규칙을 펼칠지 정한다. 좌재귀를 없앤 문법을 쓴다.

```text
E  → T E'
E' → + T E' | ε
T  → id | ( E )
```

```text
        FIRST        FOLLOW
E       { id, ( }    { $, ) }
E'      { +, ε }     { $, ) }
T       { id, ( }    { +, $, ) }
```

FOLLOW(T) 는 T 뒤에 오는 E' 의 FIRST 에서 ε 을 뺀 `+` 와, E' 가 ε 이 될 수 있으므로 FOLLOW(E) 의 `$`, `)` 를 합친 것이다. 파싱 표는 "A → α 를 FIRST(α) 칸에, α 가 ε 이 될 수 있으면 FOLLOW(A) 칸에" 넣어 만든다.

```text
        id         +            (          )         $
E       E → T E'                E → T E'
E'                 E' → + T E'             E' → ε    E' → ε
T       T → id                  T → ( E )
```

한 칸에 규칙이 둘 들어가지 않으므로 이 문법은 LL(1) 이다.

**LR** — 토큰을 스택에 쌓다가(시프트) 스택 꼭대기가 규칙의 우변과 맞으면 좌변으로 바꾼다(리듀스). 좌재귀 문법 `E → E + T | T`, `T → id` 를 그대로 쓸 수 있다. 입력 `id + id`:

```text
스택         남은 입력    동작
$            id + id $    시프트
$ id         + id $       리듀스 T → id
$ T          + id $       리듀스 E → T
$ E          + id $       시프트
$ E +        id $         시프트
$ E + id     $            리듀스 T → id
$ E + T      $            리듀스 E → E + T
$ E          $            수락
```

리듀스 순서를 거꾸로 읽으면 최우단 유도(E ⇒ E + T ⇒ E + id ⇒ T + id ⇒ id + id)가 된다. 손으로 짜는 재귀 하강 파서는 LL 계열이고, yacc·bison 이 만드는 파서는 LALR(1) 이다. 컴파일러 과목 중간고사의 단골 문제가 FIRST/FOLLOW 계산과 시프트-리듀스 추적이다.

## 헷갈리기 쉬운 것

- **이름의 뜻**: LL 은 Left-to-right 로 읽고 Leftmost(최좌단) 유도, LR 은 Left-to-right 로 읽고 Rightmost(최우단) 유도를 **역순**으로 만든다. 둘 다 입력은 왼쪽부터 읽는다.
- **좌재귀**: `E → E + T` 를 LL 파서에 그대로 넣으면 E 를 펼치려고 다시 E 를 부르는 무한 재귀에 빠진다. LL 에서는 `E'` 를 도입해 없애야 하고, LR 에서는 문제가 되지 않는다.
- **표현력**: LL(1) 문법은 모두 LR(1) 문법이지만 반대는 아니다. LR 계열의 크기는 SLR(1) ⊂ LALR(1) ⊂ LR(1) 순이다.
- **시프트-리듀스 충돌 vs 리듀스-리듀스 충돌**: 앞의 것은 쌓을지 묶을지, 뒤의 것은 어느 규칙으로 묶을지를 표가 정하지 못하는 것이다. if-else 의 매달린 else 가 시프트-리듀스 충돌의 대표 예다.
