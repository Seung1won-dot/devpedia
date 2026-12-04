---
id: olap-oltp
term: OLTP와 OLAP
aliases:
  - Online Transaction Processing
  - Online Analytical Processing
  - 온라인 트랜잭션 처리
  - 온라인 분석 처리
category: data
tags:
  - 데이터엔지니어링
  - 데이터분석
  - 관계형
level: 2
kind: concept
related:
  - data-warehouse
  - transaction-acid
  - group-by-aggregate
  - denormalization
  - csv-parquet
  - etl-pipeline
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

DB 일을 **짧은 건별 읽기·쓰기**와 **대량 집계 질의**로 나누는 두 가지 작업 유형.

## 비유

마트 계산대와 본사 기획실이다. 계산대는 손님 한 명의 영수증을 빠르고 틀림없이 찍는 것이 일이고, 기획실은 영수증 수백만 장을 모아 "지난달 지역별 매출" 을 뽑는 것이 일이다.

## 예시

같은 주문 표에 두 종류의 질의를 던져 본다.

```python
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders(id INTEGER PRIMARY KEY, region TEXT, month TEXT, amount INT);
INSERT INTO orders(region, month, amount) VALUES
  ('서울','2026-10',30),('서울','2026-10',50),('부산','2026-10',20),
  ('서울','2026-11',40),('부산','2026-11',60),('부산','2026-11',10);
""")
# OLTP: 기본 키로 행 하나를 찾아 고치고 바로 커밋한다
with db:
    db.execute("UPDATE orders SET amount = amount + 5 WHERE id = 3")
print(db.execute("SELECT * FROM orders WHERE id = 3").fetchone())
# OLAP: 표 전체를 훑어 차원(지역, 월)별로 요약한다
for row in db.execute("""SELECT region, month, COUNT(*), SUM(amount)
                         FROM orders GROUP BY region, month ORDER BY region, month"""):
    print(row)
```

```text
(3, '부산', '2026-10', 25)
('부산', '2026-10', 1, 25)
('부산', '2026-11', 2, 70)
('서울', '2026-10', 2, 80)
('서울', '2026-11', 1, 40)
```

| | OLTP | OLAP |
| :-- | :-- | :-- |
| 질의 | 키로 행 몇 개를 읽고 쓴다 | 수많은 행을 훑어 집계한다 |
| 사용자 | 앱을 쓰는 다수의 고객 | 소수의 분석가·대시보드 |
| 중요한 것 | 동시성, 트랜잭션(ACID), 응답 시간 | 스캔 처리량, 질의의 유연성 |
| 스키마 | 정규화(중복 제거) | 스타 스키마(사실 표 + 차원 표), 반정규화 |
| 저장 방식 | 행 지향 | 열 지향 |
| 데이터 | 현재 상태 | 시간에 따라 쌓인 이력 |

저장 방식이 갈리는 이유는 계산으로 보인다. 행 하나가 100바이트(열 20개)인 주문 1억 건에서 `SUM(amount)` 를 구할 때, 행 지향 저장은 행 전체를 읽어야 해서 약 10GB 를 훑는다. 열 지향 저장은 4바이트짜리 amount 열만 읽으면 되므로 약 400MB 이고, 같은 열의 값은 서로 비슷해 압축도 잘 된다. 반대로 주문 한 건을 넣을 때 행 지향은 한 곳에 쓰면 끝나지만 열 지향은 열 20개의 저장 위치를 따로 건드려야 한다.

위 OLAP 질의의 `GROUP BY region, month` 가 다차원 큐브의 한 단면이다. 월을 분기로 묶어 올리면 롤업, 지역을 지점으로 쪼개 내리면 드릴다운, 한 달만 잘라 보면 슬라이스라고 부른다. 운영 DB 에서 무거운 집계를 돌리면 결제 같은 트랜잭션이 느려지므로, ETL 로 분석용 저장소에 복사해 두고 거기서 OLAP 질의를 돌리는 구성이 데이터베이스·빅데이터 과목의 표준 그림이다.

## 헷갈리기 쉬운 것

- **OLAP 는 제품 이름이 아니다**: 작업 유형이다. 같은 PostgreSQL 로 둘 다 할 수 있지만 규모가 커지면 OLAP 는 열 지향 엔진(ClickHouse, BigQuery, DuckDB 등)으로 옮긴다.
- **OLAP vs 데이터 웨어하우스**: 웨어하우스는 분석용 데이터를 모아 둔 저장소이고, OLAP 는 그 위에서 돌리는 질의의 성격이다.
- **정규화가 항상 옳은가**: OLTP 에서는 갱신 이상을 막으려고 정규화한다. OLAP 에서는 갱신이 드물고 조인이 비싸므로 일부러 중복을 허용한다.
- **트랜잭션 양 vs 데이터 양**: OLTP 가 "작다" 는 뜻이 아니다. 초당 수만 건의 짧은 트랜잭션은 OLTP 의 어려움이고, 질의 한 번이 수억 행을 읽는 것은 OLAP 의 어려움이다.
