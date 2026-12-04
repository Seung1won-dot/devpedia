---
id: image-segmentation
term: 영상 분할
aliases:
  - Image Segmentation
  - 이미지 세그멘테이션
  - 시맨틱 분할
  - 인스턴스 분할
category: ai
tags:
  - 컴퓨터비전
  - 딥러닝
  - 평가
level: 2
kind: concept
related:
  - medical-image-segmentation
  - object-detection
  - thresholding-morphology
  - cnn
  - k-means
  - labeling
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

영상의 **픽셀마다 어느 영역·물체에 속하는지** 라벨을 붙이는 일.

## 비유

지도에 행정구역을 색칠하는 것과 같다. "주거지역은 전부 노랑" 으로 칠하면 시맨틱, 같은 주거지역이라도 필지마다 번호를 따로 매기면 인스턴스다.

## 예시

4 × 7 영상에 물체(1)가 두 덩어리 있다. 정답 마스크와 예측 마스크로 평가 지표를 계산하고, 덩어리를 세어 인스턴스로 나눈다.

```python
gt   = ["0000000",
        "0110011",
        "0110011",
        "0000000"]
pred = ["0000000",
        "0110001",
        "0111001",
        "0000000"]
G = {(y, x) for y, r in enumerate(gt)   for x, c in enumerate(r) if c == "1"}
P = {(y, x) for y, r in enumerate(pred) for x, c in enumerate(r) if c == "1"}
inter, union = len(G & P), len(G | P)
print(inter, union, round(inter / union, 3))            # 6 9 0.667  (IoU)
print(round(2 * inter / (len(G) + len(P)), 3))          # 0.8        (Dice)

def instances(pixels):                                  # 4방향으로 이어진 덩어리 세기
    todo, n = set(pixels), 0
    while todo:
        stack, n = [todo.pop()], n + 1
        while stack:
            y, x = stack.pop()
            for q in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if q in todo:
                    todo.remove(q); stack.append(q)
    return n

print(instances(G))                                     # 2
```

정답은 8픽셀, 예측은 7픽셀이고 겹치는 것이 6픽셀이다. 합집합은 8 + 7 − 6 = 9 이므로 IoU = 6 ÷ 9 ≈ 0.667, Dice = 2 × 6 ÷ (8 + 7) = 0.8 이다. 클래스가 여럿이면 클래스별 IoU 를 평균한 mIoU 를 쓴다.

같은 영상에 대한 세 가지 출력은 이렇게 다르다.

```text
시맨틱          인스턴스         파놉틱
0 0 0 0 0 0 0   0 0 0 0 0 0 0   배경(셀 수 없는 것)은 클래스만,
0 1 1 0 0 1 1   0 1 1 0 0 2 2   물체(셀 수 있는 것)는 클래스 + 번호
0 1 1 0 0 1 1   0 1 1 0 0 2 2   → 모든 픽셀이 정확히 한 라벨을 갖는다
0 0 0 0 0 0 0   0 0 0 0 0 0 0
```

위 코드처럼 "이어진 덩어리 = 한 개체" 로 세는 연결 요소 라벨링은 물체가 서로 붙어 있으면 하나로 합쳐 버린다. 그래서 인스턴스 분할 모델(Mask R-CNN 계열)은 먼저 박스로 개체를 나눈 뒤 박스 안에서 마스크를 그린다. 고전적 방법은 임계값·영역 확장·군집화(색을 k-평균으로 묶기)로 비슷한 픽셀을 모으고, 딥러닝 방법은 인코더-디코더 구조(FCN, U-Net)로 입력과 같은 크기의 클래스 맵을 낸다. 자율주행의 도로·차선 구분, 인물 사진의 배경 흐림, 의료 영상의 장기 부피 측정이 이 출력을 쓴다.

## 헷갈리기 쉬운 것

- **시맨틱 vs 인스턴스**: 시맨틱은 "이 픽셀은 사람" 까지만, 인스턴스는 "사람 1번, 사람 2번" 까지 구분한다. 시맨틱 분할로는 겹쳐 선 두 사람을 셀 수 없다.
- **IoU vs Dice**: Dice = 2·IoU ÷ (1 + IoU) 라서 순위는 항상 같고 Dice 값이 더 크게 나온다(위에서 0.667 과 0.8). 논문끼리 비교할 때 어느 쪽인지 확인한다.
- **픽셀 정확도의 함정**: 배경이 95% 인 영상에서 전부 배경이라고 답해도 정확도는 95% 다. 그래서 IoU·Dice 처럼 물체 영역 기준의 지표를 쓴다.
- **검출과의 차이**: 검출의 박스는 물체가 아닌 배경 픽셀도 포함한다. 넓이·부피·경계가 필요하면 분할이 필요하다.
