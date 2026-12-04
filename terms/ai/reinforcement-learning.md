---
id: reinforcement-learning
term: 강화 학습
aliases:
  - Reinforcement Learning
  - RL
  - Q-러닝
  - Q-learning
  - 탐험과 활용
category: ai
tags: [ML기초, 학습]
level: 3
kind: concept
related: [markov-decision-process, learning-paradigms, rlhf, dynamic-programming, gradient-descent, minimax]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

정답 없이 **행동하고 받은 보상**만으로 누적 보상이 커지는 행동 방식을 익히는 방법.

## 비유

설명서 없이 새 게임을 익히는 것과 같다. 버튼을 눌러 보고 점수가 오르면 그 행동을 더 하고 떨어지면 덜 하는데, 점수가 한참 뒤에 나오므로 어느 행동 덕분인지는 스스로 거슬러 따져야 한다.

## 예시

Q-러닝 갱신식: `Q(s, a) ← Q(s, a) + α · [ r + γ · max Q(s', ·) − Q(s, a) ]`

갱신 한 번을 손으로 해 본다. Q(s, a) = 2.0, 받은 보상 r = 1, 다음 상태에서 가장 큰 Q 가 4.0, α = 0.5, γ = 0.9 이면

```text
목표값(TD target) = 1 + 0.9 × 4.0 = 4.6
TD 오차           = 4.6 − 2.0     = 2.6
새 Q(s, a)        = 2.0 + 0.5 × 2.6 = 3.3
```

일렬로 놓인 다섯 칸(0~4)에서 오른쪽 끝에 닿으면 보상 1 을 받는 문제를 200 에피소드 학습시킨다.

```python
import random
random.seed(0)
N, GOAL = 5, 4
Q = [[0.0, 0.0] for _ in range(N)]     # Q[s][a], a=0 왼쪽 / a=1 오른쪽
alpha, gamma, eps = 0.5, 0.9, 0.2
for episode in range(200):
    s = 0
    while s != GOAL:
        # ε-탐욕: 확률 ε 로 아무 행동(탐험), 아니면 Q 가 큰 행동(활용)
        a = random.randrange(2) if random.random() < eps else int(Q[s][1] >= Q[s][0])
        s2 = max(0, s - 1) if a == 0 else s + 1
        r = 1.0 if s2 == GOAL else 0.0
        Q[s][a] += alpha * (r + gamma * max(Q[s2]) - Q[s][a])
        s = s2
print([round(max(q), 2) for q in Q])   # [0.73, 0.81, 0.9, 1.0, 0.0]
```

목표 바로 앞 칸의 가치가 1.0 이고 한 칸 멀어질 때마다 γ = 0.9 가 곱해져 0.9, 0.81, 0.729 가 된다. 보상은 마지막 한 번뿐이었는데 갱신을 반복하면서 가치가 뒤쪽 칸으로 전파된 것이다. 전이 확률을 어디에도 적지 않았다는 점이 가치 반복과 다르다. 환경의 규칙을 모르는 채로 겪은 (s, a, r, s') 만으로 배웠다. 인공지능·기계학습 과목의 마지막 단원에서 다루며, 표 대신 신경망으로 Q 를 근사하면 DQN 이 된다.

## 헷갈리기 쉬운 것

- **탐험 vs 활용**: 지금 가장 좋아 보이는 행동만 하면(활용) 더 좋은 행동을 영영 못 찾고, 아무거나 해 보기만 하면(탐험) 배운 것을 써먹지 못한다. ε-탐욕은 이 둘을 섞는 가장 단순한 방법이고, ε 을 학습이 진행될수록 줄이기도 한다.
- **Q-러닝 vs SARSA**: Q-러닝의 목표값은 다음 상태의 최대 Q 를 쓰고(off-policy), SARSA 는 다음에 실제로 고른 행동의 Q 를 쓴다(on-policy). 탐험 중 손해가 큰 환경에서는 SARSA 가 더 조심스러운 경로를 배운다.
- **모델 기반 vs 모델 프리**: 전이 확률과 보상 함수를 알거나 추정해서 계획하면 모델 기반, 모른 채 경험만으로 가치나 정책을 배우면 모델 프리다. Q-러닝은 모델 프리다.
- **보상 vs 가치**: 보상은 한 단계에서 바로 받는 숫자, 가치는 그 뒤로 받을 보상의 할인 합에 대한 기댓값이다. 보상이 0 인 칸도 가치는 높을 수 있다(위의 2번 칸은 0.9).
