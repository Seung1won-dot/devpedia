---
id: dropout
term: 드롭아웃
aliases:
  - Dropout
  - 드랍아웃
  - Inverted Dropout
  - 뉴런 무작위 제거
category: ai
tags: [딥러닝, 학습]
level: 2
kind: concept
related: [overfitting, regularization, neural-network, batch-normalization, ensemble-learning, expectation-variance]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

학습 중 뉴런을 **무작위로 꺼서** 특정 뉴런에 의존하지 못하게 하는 규제 기법.

## 비유

조별 과제에서 매 회의마다 조원 절반을 무작위로 빼고 진행하는 것. 누가 빠져도 과제가 굴러가야 하니 한 사람에게만 기대는 구조가 생기지 않는다.

## 예시

끌 확률 p = 0.5 로 어떤 층의 출력 `[1, 2, 3, 4]` 에 드롭아웃을 적용한다.

```python
import random
random.seed(0)
p = 0.5                                   # 끌 확률
h = [1.0, 2.0, 3.0, 4.0]                  # 어떤 층의 출력

mask = [0 if random.random() < p else 1 for _ in h]
train_out = [x * m / (1 - p) for x, m in zip(h, mask)]   # 학습: 끄고, 남은 것은 1/(1-p) 배
print(mask, train_out)

trials = 100_000                          # 첫 뉴런(값 1.0)의 학습 시 평균 출력
avg = sum((0 if random.random() < p else 1) * 1.0 / (1 - p) for _ in range(trials)) / trials
print(round(avg, 2))
print(h)                                  # 추론: 아무것도 끄지 않고 그대로
```

```text
[1, 1, 0, 0] [2.0, 4.0, 0.0, 0.0]
1.0
[1.0, 2.0, 3.0, 4.0]
```

살아남은 값에 `1/(1−p) = 2` 를 곱하는 이유는 기댓값을 맞추기 위해서다. 값 1.0 인 뉴런의 학습 시 출력은 확률 0.5 로 0, 확률 0.5 로 2.0 이므로 기댓값이 `0.5 × 0 + 0.5 × 2 = 1.0` 으로 추론 때의 값과 같다(시뮬레이션 평균도 1.0). 이렇게 학습 때 미리 키워 두는 방식을 인버티드 드롭아웃이라 하고, PyTorch 의 `nn.Dropout(p)` 가 이 방식이다. 덕분에 추론 코드는 아무 보정 없이 그대로 쓴다.

매 스텝마다 마스크가 바뀌므로 뉴런 n개짜리 층에서는 최대 2ⁿ 가지의 서로 다른 부분망이 가중치를 공유하며 학습되고, 추론은 이들을 평균 낸 것에 가깝다. 그래서 드롭아웃을 앙상블의 근사로 설명하기도 한다. 기계학습 과목의 규제(L2, 조기 종료)와 같은 목적이며, 완전연결층이 큰 모델에서 과적합을 줄일 때 쓴다.

## 헷갈리기 쉬운 것

- **p 의 뜻**: PyTorch 의 `nn.Dropout(p=0.2)` 에서 p 는 **끌** 확률이다. 일부 교재와 예전 TensorFlow API 는 **남길** 확률(keep_prob)로 적으므로 식을 볼 때 어느 쪽인지 확인한다.
- **학습 vs 추론**: 드롭아웃은 학습 때만 켠다. `model.eval()` 을 호출하지 않고 평가하면 뉴런이 계속 꺼져 점수가 낮고 실행마다 달라진다.
- **드롭아웃 vs L2 규제**: 둘 다 과적합을 줄이지만 방법이 다르다. L2 는 손실에 가중치 크기 벌점을 더하고, 드롭아웃은 손실은 그대로 두고 망 구조를 매번 흔든다.
- **과소적합에는 역효과**: 학습 손실조차 높은 모델에 드롭아웃을 넣으면 용량이 더 줄어 나빠진다.
