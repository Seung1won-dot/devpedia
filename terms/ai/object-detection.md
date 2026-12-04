---
id: object-detection
term: 객체 검출
aliases:
  - Object Detection
  - 객체 탐지
  - 물체 검출
  - 오브젝트 디텍션
category: ai
tags:
  - 컴퓨터비전
  - 딥러닝
  - 평가
level: 2
kind: concept
related:
  - image-segmentation
  - cnn
  - precision-recall-f1
  - classification-regression
  - labeling
  - feature-descriptor
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

영상 속 물체마다 **무엇인지와 어디 있는지**를 사각형으로 알아내는 일.

## 비유

단체 사진에서 사람마다 네모를 치고 이름표를 붙이는 일이다. 같은 사람에게 네모를 여러 겹 쳤다면 가장 자신 있는 하나만 남기고 지운다.

## 예시

검출 결과 하나는 (클래스, 신뢰도 점수, 바운딩 박스 x1, y1, x2, y2)다. 박스가 정답과 얼마나 맞는지는 **IoU** = 교집합 넓이 ÷ 합집합 넓이로 잰다.

```text
정답 A = (0, 0, 10, 10)   예측 B = (5, 0, 15, 10)        넓이는 각각 100
교집합 : 가로 min(10, 15) − max(0, 5) = 5,  세로 10  →  50
합집합 : 100 + 100 − 50 = 150
IoU    = 50 / 150 ≈ 0.333       → 기준 0.5 에 못 미치므로 오검출(FP)로 센다
```

검출기는 한 물체에 겹치는 박스를 여러 개 내놓는다. **NMS**(비최대 억제)는 점수가 높은 순으로 보면서, 이미 남긴 박스와 IoU 가 임계값 이상인 박스를 버린다.

```python
def iou(a, b):                                   # 박스 = (x1, y1, x2, y2)
    iw = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    ih = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = iw * ih
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return inter / (area(a) + area(b) - inter)

def nms(dets, thr=0.5):                          # dets = [(점수, 박스)]
    keep = []
    for score, box in sorted(dets, reverse=True):          # 점수 높은 순
        if all(iou(box, k) < thr for _, k in keep):        # 남긴 박스와 덜 겹칠 때만
            keep.append((score, box))
    return keep

gt = (0, 0, 10, 10)
print(round(iou(gt, (5, 0, 15, 10)), 3))         # 0.333
dets = [(0.9, (0, 0, 10, 10)), (0.8, (1, 1, 11, 11)), (0.7, (20, 20, 30, 30))]
print(round(iou(dets[0][1], dets[1][1]), 3))     # 0.681
print([s for s, _ in nms(dets)])                 # [0.9, 0.7]
```

두 번째 박스는 첫 번째와 교집합이 9 × 9 = 81, 합집합이 200 − 81 = 119 라서 IoU ≈ 0.681 이고, 0.5 이상이므로 같은 물체로 보고 지운다. 세 번째는 겹치지 않아 남는다.

평가도 IoU 로 한다. 예측이 정답과 IoU 0.5 이상이고 클래스가 맞으면 TP, 아니면 FP, 짝이 없는 정답은 FN 으로 세어 정밀도·재현율을 구하고, 점수 임계값을 바꿔 가며 그린 정밀도-재현율 곡선의 아래 넓이가 AP, 클래스 평균이 mAP 다. 모델 구조는 후보 영역을 먼저 뽑고 분류하는 2단계 방식(Faster R-CNN 계열)과 한 번에 박스와 클래스를 내는 1단계 방식(YOLO, SSD 계열)으로 나뉘며, 어느 쪽이든 CNN 이나 트랜스포머 백본이 뽑은 특징 위에서 박스 좌표를 회귀한다.

## 헷갈리기 쉬운 것

- **분류 vs 검출 vs 분할**: 분류는 영상 전체에 라벨 하나, 검출은 물체마다 박스, 분할은 픽셀마다 라벨이다. 뒤로 갈수록 출력이 세밀하고 라벨링 비용이 크다.
- **IoU 임계값이 둘이다**: NMS 의 임계값(중복 제거용, 예측끼리 비교)과 평가의 임계값(TP 판정용, 예측과 정답 비교)은 다른 것이다. mAP@0.5 의 0.5 는 뒤쪽이다.
- **NMS 의 약점**: 실제로 붙어 있는 두 물체(군중 속 사람)도 IoU 가 높으면 하나가 지워진다. 그래서 점수만 깎는 Soft-NMS 나 NMS 가 필요 없는 구조가 나왔다.
- **IoU 는 겹치지 않으면 항상 0**: 박스가 1픽셀 떨어져 있든 100픽셀 떨어져 있든 0 이라 학습 신호가 되지 못한다. 손실 함수로는 GIoU 처럼 거리를 반영한 변형을 쓴다.
