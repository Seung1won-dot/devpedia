---
id: chain-rule
term: 연쇄 법칙
aliases:
  - Chain Rule
  - 체인 룰
  - 합성함수의 미분
category: math
tags: [미적분, 딥러닝, 면접]
level: 2
kind: concept
related: [derivative, backpropagation, partial-derivative-gradient, gradient-descent, neural-network, vanishing-gradient]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

합성 함수의 변화율을 **바깥 함수와 안쪽 함수의 변화율의 곱**으로 구하는 규칙.

## 비유

맞물린 톱니바퀴에서 A 가 한 바퀴 돌 때 B 가 3바퀴, B 가 한 바퀴 돌 때 C 가 2바퀴 돌면, A 한 바퀴에 C 는 3 × 2 = 6바퀴 돈다. 다만 함수에서는 이 배율이 위치마다 달라진다.

## 예시

`y = (3x + 1)²` 을 x = 2 에서 미분한다. 안쪽을 `u = 3x + 1`, 바깥을 `y = u²` 로 놓는다.

```text
dy/dx = dy/du × du/dx = 2u × 3 = 6(3x + 1)
x = 2 → u = 7 → dy/dx = 2·7·3 = 42
```

뉴런 하나의 손실에 적용하면 역전파가 된다. `z = w·x + b`, `L = (z - y)²` 이고 w = 2, b = 1, x = 3, 정답 y = 5 일 때:

```python
w, b, x, y = 2.0, 1.0, 3.0, 5.0
z = w * x + b            # 7.0   순전파
L = (z - y) ** 2         # 4.0
dL_dz = 2 * (z - y)      # 4.0   역전파: 바깥부터
dL_dw = dL_dz * x        # 12.0  (dz/dw = x)
dL_db = dL_dz * 1        # 4.0   (dz/db = 1)

h = 1e-6                 # 수치 미분으로 검산
loss = lambda w, b: (w * x + b - y) ** 2
print(dL_dw, round((loss(w + h, b) - loss(w, b)) / h, 3))   # 12.0 12.0
print(dL_db, round((loss(w, b + h) - loss(w, b)) / h, 3))   # 4.0 4.0
```

변수가 여러 경로로 영향을 주면 경로별 곱을 **더한다**. `f = x·y`, `x = t²`, `y = t³` 이면

```text
df/dt = (∂f/∂x)(dx/dt) + (∂f/∂y)(dy/dt) = y·2t + x·3t² = 5t⁴
t = 2 → 8·4 + 4·12 = 80        (검산: f = t⁵, f' = 5t⁴ = 80)
```

`dL_dz` 를 한 번 계산해 두고 w 와 b 양쪽에 재사용한 점이 역전파의 핵심이다. 층이 100개여도 뒤에서부터 한 번 훑으면 모든 가중치의 미분이 나온다. 딥러닝에서는 이 곱이 층마다 이어지므로, 1 보다 작은 값이 계속 곱해지면 기울기 소실이 생긴다. PyTorch 의 `autograd` 는 계산 그래프의 각 노드에 이 규칙을 적용하는 구현이다.

## 헷갈리기 쉬운 것

- **연쇄 법칙 vs 곱의 법칙**: `f(g(x))` 처럼 함수 안에 함수가 들어가면 연쇄 법칙, `f(x)·g(x)` 처럼 나란히 곱해져 있으면 곱의 법칙(`f'g + fg'`)이다.
- **어디서 계산하는가**: `f'(g(x))·g'(x)` 에서 바깥 미분은 x 가 아니라 `g(x)` 에서 계산한다. 위 예에서 `2u` 에 x = 2 가 아니라 u = 7 을 넣는다.
- **경로가 여러 개일 때**: 곱하는 것은 한 경로 안에서, 더하는 것은 경로 사이에서다. 한 변수가 그래프에서 두 번 쓰이면 기울기는 합쳐진다(PyTorch 에서 `grad` 가 누적되는 이유).
- **순방향 vs 역방향 자동 미분**: 같은 연쇄 법칙을 입력 쪽부터 곱하느냐 출력 쪽부터 곱하느냐의 차이다. 출력(손실)이 하나고 입력(가중치)이 많으면 역방향이 유리하다.
