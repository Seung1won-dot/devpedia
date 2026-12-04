---
id: mapreduce
term: 맵리듀스
aliases:
  - MapReduce
  - 맵 리듀스
  - Map-Reduce
  - 분산 배치 처리 모델
category: distributed
tags:
  - 분산시스템
  - 데이터엔지니어링
level: 2
kind: concept
related:
  - distributed-system
  - hadoop-spark
  - higher-order-function
  - functional-programming
  - sharding
  - etl-pipeline
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

큰 데이터를 **(키, 값) 쌍으로 쪼개 여러 기계에서 처리한 뒤 키별로 합치는** 분산 처리 모델.

## 비유

전국 개표처럼 투표소마다 따로 표를 분류하고(쪼개서 처리), 같은 후보의 표끼리 한곳에 모은 뒤(키별로 모으기), 후보별로 합계를 낸다(합치기). 투표소끼리는 서로 기다릴 필요가 없다.

## 예시

단어 세기. 한 프로세스 안에서 세 단계를 흉내 낸 것이다.

```python
from collections import defaultdict

splits = ["the cat sat", "the dog sat", "the cat ran"]   # 입력 조각 3개 = 맵 태스크 3개

def map_fn(line):                 # (키, 값) 쌍을 내보낸다
    return [(w, 1) for w in line.split()]

def reduce_fn(key, values):       # 같은 키의 값 목록을 하나로 줄인다
    return key, sum(values)

mapped = [pair for s in splits for pair in map_fn(s)]      # 1) 맵
groups = defaultdict(list)                                  # 2) 셔플: 키별로 모으기
for k, v in mapped:
    groups[k].append(v)
print(dict(groups))
print(sorted(reduce_fn(k, vs) for k, vs in groups.items()))  # 3) 리듀스
```

```text
{'the': [1, 1, 1], 'cat': [1, 1], 'sat': [1, 1], 'dog': [1], 'ran': [1]}
[('cat', 2), ('dog', 1), ('ran', 1), ('sat', 2), ('the', 3)]
```

맵 단계는 (키, 값) 쌍 9개를 내고, 셔플이 이를 키 5개로 묶고, 리듀스가 키마다 한 번씩 총 5번 호출된다. 실제 클러스터에서는 조각마다 다른 기계가 맵을 돌리고, `hash(키) mod R` 로 R 개의 리듀스 태스크 중 하나에 보낸다. 같은 키는 항상 같은 리듀서에 모인다.

프로그래머는 `map_fn` 과 `reduce_fn` 두 함수만 쓰고, 분할·배치·재시도는 프레임워크가 맡는다. 두 함수가 외부 상태를 건드리지 않으면 죽은 기계의 태스크를 다른 기계에서 다시 돌려도 결과가 같다. 이것이 장애 허용의 근거다. 분산 시스템과 빅데이터 과목에서 다루고, 하둡이 이 모델의 구현이며 스파크는 중간 결과를 메모리에 두는 방식으로 이를 일반화했다.

## 헷갈리기 쉬운 것

- **함수형 언어의 map/reduce vs 맵리듀스**: 이름은 거기서 왔지만, 맵리듀스의 핵심은 두 함수 사이의 **셔플**(키별로 모아 정렬해 전달)과 분산 실행이다. 리듀스도 전체를 값 하나로 접는 것이 아니라 키마다 따로 접는다.
- **셔플 비용**: 맵과 리듀스는 기계 안에서 끝나지만 셔플은 네트워크로 데이터를 옮긴다. 보통 가장 느린 단계다. 맵 쪽에서 미리 부분 합을 내는 컴바이너로 줄인다.
- **쏠림(skew)**: 특정 키("the" 같은 흔한 단어)에 값이 몰리면 그 키를 맡은 리듀서 하나만 오래 걸린다. 기계를 늘려도 해결되지 않는다.
- **배치 vs 실시간**: 입력 전체가 준비된 뒤 한 번 도는 배치 모델이다. 짧은 응답 시간이나 계속 들어오는 데이터에는 맞지 않는다.
