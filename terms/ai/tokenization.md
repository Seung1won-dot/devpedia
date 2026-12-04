---
id: tokenization
term: 토큰화
aliases:
  - Tokenization
  - 토크나이제이션
  - BPE
  - Byte Pair Encoding
  - 서브워드 분리
category: ai
tags: [자연어처리, LLM]
level: 2
kind: concept
related: [token, embedding, n-gram, tf-idf, pretrained-language-model, context-window]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

글을 모델이 다룰 **단위 조각의 나열**로 쪼개 정수 번호로 바꾸는 과정.

## 비유

한글을 처음 배울 때 자주 나오는 글자 조합을 통째로 외우는 것. "습니다" 처럼 흔한 덩어리는 한 조각으로, 처음 보는 낱말은 아는 조각 여러 개로 나눠 읽는다.

## 예시

BPE(Byte Pair Encoding)는 글자 단위에서 시작해 **가장 자주 붙어 나오는 쌍**을 하나로 합치기를 반복한다. 말뭉치의 단어 빈도가 `low` 5회, `lower` 2회, `newest` 6회, `widest` 3회일 때 세 번 병합한다.

```python
from collections import Counter

words = {"l o w": 5, "l o w e r": 2, "n e w e s t": 6, "w i d e s t": 3}

def pair_counts(words):
    pairs = Counter()
    for w, freq in words.items():
        s = w.split()
        for a, b in zip(s, s[1:]):
            pairs[a, b] += freq
    return pairs

def merge(words, a, b):
    out = {}
    for w, freq in words.items():
        s, t, i = w.split(), [], 0
        while i < len(s):
            if i + 1 < len(s) and (s[i], s[i + 1]) == (a, b):
                t.append(a + b); i += 2
            else:
                t.append(s[i]); i += 1
        out[" ".join(t)] = freq
    return out

for step in range(1, 4):
    (a, b), n = pair_counts(words).most_common(1)[0]
    words = merge(words, a, b)
    print(step, a, "+", b, n, "->", list(words))
```

```text
1 e + s 9 -> ['l o w', 'l o w e r', 'n e w es t', 'w i d es t']
2 es + t 9 -> ['l o w', 'l o w e r', 'n e w est', 'w i d est']
3 l + o 7 -> ['lo w', 'lo w e r', 'n e w est', 'w i d est']
```

1단계에서 `e s` 는 newest 6 + widest 3 = 9회로 가장 많다(`s t` 도 9회로 동률이며, 여기서는 먼저 센 쪽을 골랐다). 3단계의 `l o` 는 low 5 + lower 2 = 7회다. 이렇게 얻은 병합 규칙을 순서대로 적용하면 학습 때 없던 `lowest` 도 `lo` `w` `est` 세 조각으로 나뉜다. 단어 단위였다면 사전에 없는 단어(OOV)로 버려졌을 것이다. 병합 횟수가 곧 어휘 크기를 정하는 하이퍼파라미터이고, 실제 모델은 이를 수만 번 수행한다. 실제 구현은 단어 끝 표시나 공백 표시를 기호로 넣어 단어 경계를 구분한다.

## 헷갈리기 쉬운 것

- **단어 vs 서브워드 vs 문자 단위**: 단어 단위는 어휘가 끝없이 늘고 OOV 가 생긴다. 문자 단위는 OOV 가 없지만 시퀀스가 길어진다. 서브워드는 그 중간으로, 어휘 크기를 고정하면서 OOV 를 없앤다.
- **토큰화 vs 형태소 분석**: 형태소 분석은 언어학 규칙·사전으로 뜻을 가진 최소 단위를 찾고, BPE 는 뜻과 무관하게 빈도만으로 자른다. 그래서 BPE 조각은 형태소와 일치하지 않을 수 있다.
- **BPE vs WordPiece**: 둘 다 병합을 반복하지만 고르는 기준이 다르다. BPE 는 쌍의 빈도, WordPiece 는 병합했을 때 말뭉치 우도가 가장 많이 오르는 쌍을 고른다.
- **토크나이저는 모델과 한 쌍이다**: 토큰 번호가 임베딩 행렬의 행 번호이므로, 학습 때와 다른 토크나이저를 쓰면 모델이 엉뚱한 벡터를 읽는다.
