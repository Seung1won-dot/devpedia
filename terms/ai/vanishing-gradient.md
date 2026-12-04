---
id: vanishing-gradient
term: 기울기 소실
aliases:
  - Vanishing Gradient
  - Exploding Gradient
  - 기울기 폭주
  - 그래디언트 소실
  - 기울기 소멸
category: ai
tags: [딥러닝, 학습, 면접]
level: 2
kind: concept
related: [backpropagation, activation-function, rnn, lstm, batch-normalization, chain-rule]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

역전파에서 미분값이 층마다 곱해져 **0에 가깝게 줄거나 발산**하는 현상.

## 비유

여러 사람을 거치는 귓속말 전달. 한 사람마다 목소리가 1/4 로 줄면 열 번째 사람에게는 아무것도 들리지 않고, 반대로 1.5배씩 키우면 끝에서는 고함이 된다.

## 예시

뉴런이 층마다 하나뿐인 10층 망 `h ← act(w·h)` 에서, 출력을 첫 층 입력으로 미분한 값(= 층별 국소 미분 `w × act'(z)` 를 10번 곱한 값)을 구한다.

```python
import math

def first_layer_grad(w, depth, act):
    h, grad = 0.5, 1.0
    for _ in range(depth):
        z = w * h
        if act == "sigmoid":
            h = 1 / (1 + math.exp(-z))
            grad *= w * h * (1 - h)          # 층 하나의 국소 미분
        else:                                # relu
            h = max(0.0, z)
            grad *= w * (1.0 if z > 0 else 0.0)
    return grad

print(first_layer_grad(1.0, 10, "sigmoid"))  # 3.48e-07
print(first_layer_grad(1.0, 10, "relu"))     # 1.0
print(first_layer_grad(1.5, 10, "relu"))     # 57.665
```

손으로 어림하면 이렇다. 시그모이드의 미분 `σ(1−σ)` 는 최대 0.25 이므로 w = 1 일 때 10층을 지난 기울기는 아무리 커도 `0.25¹⁰ ≈ 9.5 × 10⁻⁷` 이다(실제 값 3.48 × 10⁻⁷). 앞쪽 층의 가중치는 사실상 갱신되지 않는다. ReLU 는 양수 구간의 미분이 1 이라 곱해도 줄지 않지만, 가중치가 1.5 면 `1.5¹⁰ ≈ 57.7` 로 불어난다. 층이 50개면 `0.9⁵⁰ ≈ 0.005`, `1.1⁵⁰ ≈ 117` 로, 1 에서 조금만 벗어나도 결과가 갈린다.

대처는 원인별로 다르다. 소실에는 ReLU 계열 활성화 함수, 가중치 초기화(Xavier, He), 배치 정규화, 잔차 연결(ResNet 의 `x + F(x)`)을 쓰고, 폭주에는 기울기의 노름이 기준을 넘으면 줄이는 기울기 클리핑(`torch.nn.utils.clip_grad_norm_`)을 쓴다. RNN 은 같은 가중치를 시점 수만큼 반복해 곱하므로 이 문제가 특히 심하고, 그 해법으로 LSTM 이 나온다.

## 헷갈리기 쉬운 것

- **소실 vs 폭주**: 원인은 같고(연쇄 법칙의 반복 곱셈) 방향만 다르다. 소실은 앞쪽 층이 조용히 학습되지 않아 알아채기 어렵고, 폭주는 손실이 `nan` 이 되어 바로 드러난다.
- **기울기 소실 vs 학습 완료**: 둘 다 기울기가 0 에 가깝지만, 소실은 손실이 아직 높은데 앞쪽 층의 기울기만 작은 상태다. 층별 기울기 크기를 찍어 보면 구분된다.
- **기울기 클리핑은 소실을 고치지 못한다**: 큰 기울기를 자르는 것이지 작은 기울기를 키우는 것이 아니다.
- **죽은 ReLU 와는 다른 문제**: 죽은 ReLU 는 특정 뉴런의 입력이 늘 음수라 그 뉴런만 기울기가 0 인 것이고, 기울기 소실은 깊이 때문에 앞쪽 층 전체의 기울기가 작아지는 것이다.
