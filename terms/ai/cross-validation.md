---
id: cross-validation
term: 교차 검증
aliases:
  - Cross-Validation
  - 교차검증
  - k-겹 교차 검증
  - k-fold CV
  - LOOCV
category: ai
tags: [ML기초, 평가, 학습]
level: 2
kind: concept
related: [train-validation-test, hyperparameter, overfitting, data-leakage, bias-variance-tradeoff, regularization]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

데이터를 k 조각으로 나눠 **검증 몫을 돌아가며 바꿔** k 번 평가한 뒤 평균을 내는 방법.

## 비유

조원 여섯 명이 돌아가며 두 명씩 채점자를 맡고 나머지가 문제를 푸는 것과 같다. 모두가 한 번씩 채점자가 되므로 특정 두 명의 채점 성향에 결과가 좌우되지 않는다.

## 예시

데이터 6개로 두 모델(평균만 답하는 모델, 직선 적합)을 3-겹 교차 검증으로 비교한다.

```python
xs, ys = [1, 2, 3, 4, 5, 6], [3, 5, 4, 8, 7, 9]

def fit_mean(tx, ty):
    m = sum(ty) / len(ty)
    return lambda x: m

def fit_line(tx, ty):
    mx, my = sum(tx) / len(tx), sum(ty) / len(ty)
    w = sum((x - mx) * (y - my) for x, y in zip(tx, ty)) / sum((x - mx) ** 2 for x in tx)
    return lambda x: my + w * (x - mx)

def k_fold_mse(fit, k=3):
    n, scores = len(xs), []
    for f in range(k):
        val = [i for i in range(n) if i % k == f]            # 검증 폴드
        trn = [i for i in range(n) if i % k != f]            # 나머지 k−1 폴드로 학습
        model = fit([xs[i] for i in trn], [ys[i] for i in trn])
        scores.append(sum((ys[i] - model(xs[i])) ** 2 for i in val) / len(val))
    return [round(s, 2) for s in scores], round(sum(scores) / k, 2)

print(k_fold_mse(fit_mean))   # ([6.81, 1.0, 6.81], 4.88)
print(k_fold_mse(fit_line))   # ([1.53, 0.92, 1.53], 1.33)
```

```text
폴드 1: 검증 x={1,4}  학습 x={2,3,5,6}
폴드 2: 검증 x={2,5}  학습 x={1,3,4,6}
폴드 3: 검증 x={3,6}  학습 x={1,2,4,5}
```

모든 점이 정확히 한 번 검증에 쓰였고 모델은 세 번 새로 학습됐다. 평균 MSE 가 4.88 대 1.33 이므로 직선 모델을 고른다. 평균 모델의 폴드별 점수가 6.81, 1.0, 6.81 로 크게 다른 것처럼, 검증 몫을 한 번만 떼었다면 어느 조각이 뽑혔느냐에 따라 결론이 달라질 수 있었다.

데이터가 적어 검증 몫을 따로 떼기 아까울 때, 그리고 하이퍼파라미터(정규화 세기 λ, k-NN 의 k, 트리 깊이)를 고를 때 쓴다. 대가는 학습을 k 번 해야 한다는 것이다. 모델을 고른 뒤에는 전체 학습 데이터로 다시 학습해 최종 모델을 만든다. 기계학습 과목의 모델 선택·평가 단원에서 다룬다.

## 헷갈리기 쉬운 것

- **교차 검증 vs 테스트 세트**: 교차 검증은 검증 몫을 대신하는 것이다. 교차 검증 점수로 모델을 골랐다면 그 점수는 이미 낙관적으로 치우쳐 있으므로, 최종 성능은 한 번도 쓰지 않은 테스트 세트로 보고한다.
- **전처리는 폴드 안에서**: 표준화의 평균·표준편차나 특성 선택을 전체 데이터로 먼저 하고 나누면 검증 폴드의 정보가 학습에 새어 든다. 폴드마다 학습 몫으로만 맞추고 검증 몫에는 적용만 한다.
- **k 의 선택**: k 가 크면 학습 몫이 커져 성능 추정의 편향은 줄지만 계산이 늘어난다. k = n 이면 한 개만 빼고 학습하는 LOOCV 다. 보통 5 나 10 을 쓴다.
- **그냥 나누면 안 되는 경우**: 범주 비율이 치우친 분류는 폴드마다 비율을 맞추고(층화), 같은 환자·사용자의 데이터는 한 폴드에 묶고(그룹), 시계열은 과거로 학습해 미래로 검증하도록 순서를 지킨다.
