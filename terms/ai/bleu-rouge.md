---
id: bleu-rouge
term: BLEU/ROUGE
aliases:
  - BLEU
  - ROUGE
  - Bilingual Evaluation Understudy
  - 블루 점수
  - 루지 점수
category: ai
tags: [자연어처리, 평가]
level: 2
kind: metric
related: [n-gram, precision-recall-f1, seq2seq, llm-eval, tokenization, dynamic-programming]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

생성문과 정답문의 **n-gram 겹침**으로 번역·요약 품질을 매기는 자동 지표.

## 비유

모범 답안과 겹치는 낱말·구절의 수로 서술형 답안을 채점하는 것. 채점은 빠르고 일관되지만, 같은 뜻을 다른 낱말로 쓴 답은 점수를 받지 못한다.

## 예시

정답문(reference)과 생성문(candidate)이 다음과 같다.

```text
정답문  the cat is on the mat      (6단어)
생성문  the cat sat on the mat     (6단어)
```

**BLEU** 는 정밀도 쪽이다. 생성문의 n-gram 중 정답문에도 있는 비율을 구한다.

```text
1-gram  생성문 6개 중 일치 5개 (the, cat, on, the, mat)        p1 = 5/6
2-gram  생성문 5개 중 일치 3개 (the cat, on the, the mat)      p2 = 3/5
3-gram  생성문 4개 중 일치 1개 (on the mat)                   p3 = 1/4
4-gram  생성문 3개 중 일치 0개                                p4 = 0

길이 벌점 BP = 1               (생성문 길이 c = 6 ≥ 정답문 길이 r = 6)
BLEU-2 = BP × √(p1 × p2) = √(5/6 × 3/5) = √0.5 = 0.707
BLEU-4 = BP × (p1·p2·p3·p4)^(1/4) = 0        (p4 = 0 이라 기하평균이 0)
```

일치 횟수는 정답문에 나온 횟수까지만 센다(클리핑). 생성문이 `the the the the the the the` 이면 "the" 7개가 모두 정답문에 있는 단어지만, 정답문에 "the" 가 2번뿐이므로 p1 = 2/7 이다. 또 생성문이 `the cat` 뿐이면 p1 = 2/2 = 1 로 정밀도는 만점이라, 짧은 답을 깎는 길이 벌점 `BP = e^(1 − r/c) = e^(1 − 6/2) = 0.135` 를 곱한다.

**ROUGE** 는 재현율 쪽이다. 정답문의 n-gram 중 생성문에 나온 비율을 구한다.

```text
ROUGE-1 = 정답문 1-gram 6개 중 5개 = 5/6 = 0.833
ROUGE-2 = 정답문 2-gram 5개 중 3개 = 3/5 = 0.6
ROUGE-L = 최장 공통 부분열(LCS) "the cat on the mat" 길이 5 → 5/6 = 0.833
생성문이 "the cat" 뿐이면 ROUGE-1 = 2/6 = 0.333
```

"sat" 한 단어만 달라도 BLEU-4 가 0 이 된 것처럼 문장 하나로는 점수가 불안정해서, BLEU 는 테스트 세트 전체의 n-gram 횟수를 합쳐 한 번 계산한다. 자연어 처리 과목에서 기계 번역은 BLEU, 요약은 ROUGE 로 평가하며, ROUGE-L 의 LCS 는 알고리즘 과목의 동적 계획법 문제 그대로다.

## 헷갈리기 쉬운 것

- **BLEU vs ROUGE**: BLEU 는 "생성문에 쓴 것 중 맞는 비율"(정밀도), ROUGE 는 "정답문에 있는 것 중 담아낸 비율"(재현율)이 기본이다. 번역은 없는 말을 지어내지 않는 것이, 요약은 중요한 내용을 빠뜨리지 않는 것이 중요해서 이렇게 나뉜다. 요즘 ROUGE 는 정밀도와 F1 도 함께 보고한다.
- **길이 벌점은 짧을 때만**: 생성문이 정답문보다 길면 BP = 1 이다. 긴 쪽은 정밀도가 스스로 떨어지므로 따로 벌점을 주지 않는다.
- **점수가 높다고 좋은 문장은 아니다**: 겹침만 세므로 동의어·어순 변화는 손해를 보고, 뜻이 반대여도 단어가 겹치면 점수가 나온다. 그래서 사람 평가나 임베딩 기반 지표(BERTScore 등)를 함께 본다.
- **토큰화에 따라 점수가 달라진다**: 같은 출력도 띄어쓰기·형태소 분리 방식에 따라 n-gram 이 달라진다. 서로 다른 논문의 BLEU 를 비교할 때는 토큰화 방식이 같은지 확인한다.
