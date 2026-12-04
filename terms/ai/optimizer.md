---
id: optimizer
term: 옵티마이저
aliases:
  - Optimizer
  - 최적화기
  - 모멘텀
  - Momentum
  - AdamW
category: ai
tags: [딥러닝, 학습]
level: 2
kind: concept
related: [gradient-descent, backpropagation, hyperparameter, batch-epoch, loss-function, regularization]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

기울기를 받아 가중치를 **얼마나 어느 쪽으로 고칠지** 정하는 갱신 규칙.

## 비유

내리막을 내려가는 방식의 차이. 매 순간 발밑 경사만 보고 걷는 사람(SGD), 굴러 내려가며 속도가 붙는 공(모멘텀), 길마다 보폭을 따로 조절하는 사람(Adam)이 같은 언덕을 다르게 내려간다.

## 예시

손실 `L(w) = w²`(기울기 `2w`, 최솟값 w = 0)을 w = 5 에서 시작해 학습률 0.1 로 세 걸음 내려간다.

```python
import math
grad = lambda w: 2 * w            # 손실 L(w) = w² 의 기울기
lr = 0.1

w = 5.0                            # 1) SGD
for t in range(3):
    w -= lr * grad(w)
print("SGD     ", round(w, 4))

w, v = 5.0, 0.0                    # 2) 모멘텀 (β = 0.9)
for t in range(3):
    v = 0.9 * v + grad(w)
    w -= lr * v
print("Momentum", round(w, 4))

w, m, s = 5.0, 0.0, 0.0            # 3) Adam (β1 = 0.9, β2 = 0.999)
for t in range(1, 4):
    g = grad(w)
    m = 0.9 * m + 0.1 * g                  # 기울기의 이동 평균
    s = 0.999 * s + 0.001 * g * g          # 기울기 제곱의 이동 평균
    m_hat, s_hat = m / (1 - 0.9 ** t), s / (1 - 0.999 ** t)   # 편향 보정
    w -= lr * m_hat / (math.sqrt(s_hat) + 1e-8)
print("Adam    ", round(w, 4))
```

```text
SGD      2.56      5 → 4 → 3.2 → 2.56          (매번 w 의 20% 씩)
Momentum 0.31      5 → 4 → 2.3 → 0.31          (속도 v = 10 → 17 → 19.9)
Adam     4.7002    5 → 4.9 → 4.8 → 4.7         (매번 약 lr 만큼)
```

모멘텀은 같은 방향의 기울기가 쌓여 걸음이 커지므로 빠르지만, 이대로 가면 0 을 지나쳤다가 되돌아온다. Adam 은 기울기를 그 크기(√s)로 나누기 때문에 기울기가 10 이든 0.01 이든 첫걸음이 거의 학습률 0.1 그대로다. 이 예에서는 느려 보이지만, 파라미터마다 기울기 크기가 수천 배씩 다른 실제 신경망에서는 이 성질 덕분에 학습률 하나로 전체가 고르게 움직인다. PyTorch 에서는 `torch.optim.SGD(params, lr, momentum=0.9)`, `torch.optim.Adam(params, lr)` 로 고르며, 딥러닝 실습에서 학습이 안 될 때 학습률 다음으로 바꿔 보는 것이 이 선택이다.

## 헷갈리기 쉬운 것

- **역전파 vs 옵티마이저**: 역전파(`loss.backward()`)는 기울기를 계산하고, 옵티마이저(`optimizer.step()`)는 그 기울기로 가중치를 고친다. 옵티마이저를 바꿔도 기울기 계산은 같다.
- **Adam 의 편향 보정**: m 과 s 를 0 에서 시작하므로 초반 값이 0 쪽으로 치우친다. `1 − β^t` 로 나눠 바로잡는데, 위 예에서 첫 단계 m = 1.0 을 0.1 로 나눠 실제 기울기 10 을 되찾는 부분이다.
- **Adam vs AdamW**: Adam 에 L2 규제를 기울기에 더해 넣으면 규제 항까지 √s 로 나뉘어 의도와 다르게 작동한다. AdamW 는 가중치 감쇠를 갱신 식에서 따로 빼 준다.
- **Adam 이 항상 낫지는 않다**: 수렴은 빠르지만 이미지 분류 등에서는 모멘텀 SGD 가 일반화 성능이 더 좋게 나오는 경우가 보고돼 있다.
