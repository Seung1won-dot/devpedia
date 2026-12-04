---
id: gaussian-elimination
term: 가우스 소거법
aliases:
  - Gaussian Elimination
  - Row Reduction
  - 가우스 소거
  - 행 사다리꼴
  - Row Echelon Form
category: math
tags: [선형대수, 복잡도]
level: 2
kind: concept
related: [matrix, inverse-matrix, determinant, basis-rank, floating-point, big-o]
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

행끼리 더하고 빼서 **계단 모양으로 미지수를 하나씩 지워** 연립일차방정식을 푸는 절차.

## 비유

용의자 세 명의 진술이 뒤섞여 있을 때, 한 진술을 이용해 다른 진술에서 한 사람 이야기를 지워 나가면 마지막에는 한 사람에 대한 문장만 남는다. 거기서부터 거꾸로 올라가며 나머지를 확정한다.

## 예시

다음 연립방정식을 첨가 행렬 `[A | b]` 로 쓰고 푼다.

```text
 x +  y +  z =  6        [ 1  1  1 |  6 ]
2x + 3y +  z = 11        [ 2  3  1 | 11 ]
 x + 2y + 3z = 14        [ 1  2  3 | 14 ]

R2 ← R2 - 2·R1           [ 1  1  1 |  6 ]
R3 ← R3 - 1·R1           [ 0  1 -1 | -1 ]
                         [ 0  1  2 |  8 ]

R3 ← R3 - 1·R2           [ 1  1  1 |  6 ]
                         [ 0  1 -1 | -1 ]     ← 행 사다리꼴
                         [ 0  0  3 |  9 ]

후진 대입: 3z = 9 → z = 3,  y - z = -1 → y = 2,  x + y + z = 6 → x = 1
검산: 2·1 + 3·2 + 3 = 11,  1 + 2·2 + 3·3 = 14
```

```python
from fractions import Fraction as F

def solve(A, b):
    n = len(A)
    M = [[F(v) for v in row] + [F(c)] for row, c in zip(A, b)]   # 첨가 행렬
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(M[r][i]))         # 부분 피벗팅
        M[i], M[p] = M[p], M[i]
        for r in range(i + 1, n):                                # 아래 행 소거
            m = M[r][i] / M[i][i]
            M[r] = [a - m * c for a, c in zip(M[r], M[i])]
    x = [F(0)] * n
    for i in reversed(range(n)):                                 # 후진 대입
        x[i] = (M[i][n] - sum(M[i][j] * x[j] for j in range(i + 1, n))) / M[i][i]
    return x
print([int(v) for v in solve([[1, 1, 1], [2, 3, 1], [1, 2, 3]], [6, 11, 14])])   # [1, 2, 3]
```

삼중 반복문이라 시간 복잡도는 O(n³) 이다. `numpy.linalg.solve` 가 쓰는 LU 분해는 이 소거 과정에서 곱한 배수(위의 2, 1, 1)를 버리지 않고 L 행렬에 저장한 것이다. 같은 절차로 역행렬, 행렬식, 랭크를 모두 구하므로 선형대수 계산 문제의 기본 도구가 되고, 회로 해석·선형 회귀의 정규방정식·그래픽스의 교점 계산이 결국 `Ax = b` 풀이로 귀결된다.

## 헷갈리기 쉬운 것

- **가우스 소거 vs 가우스-조르당 소거**: 앞은 피벗 아래만 0 으로 만든 행 사다리꼴(REF)에서 멈추고 후진 대입한다. 뒤는 피벗 위까지 지우고 피벗을 1 로 맞춘 기약 행 사다리꼴(RREF)까지 간다.
- **해의 개수 판정**: 소거 뒤 `[0 0 0 | 5]` 같은 행이 나오면 해가 없고, `[0 0 0 | 0]` 이 나와 피벗 없는 열(자유 변수)이 생기면 해가 무수히 많다.
- **피벗이 0 일 때**: 그 자리로 나눌 수 없으므로 아래 행과 바꾼다. 0 이 아니어도 아주 작은 값이면 부동소수점 오차가 커지므로, 실제 구현은 열에서 절댓값이 가장 큰 행을 올리는 부분 피벗팅을 항상 한다.
- **허용되는 행 연산은 세 가지**: 두 행 교환, 한 행에 0 이 아닌 수 곱하기, 한 행의 배수를 다른 행에 더하기. 열을 섞으면 미지수 순서가 바뀐다.
