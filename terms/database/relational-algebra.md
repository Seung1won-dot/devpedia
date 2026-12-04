---
id: relational-algebra
term: 관계 대수
aliases:
  - Relational Algebra
  - 관계대수
  - 셀렉션
  - 프로젝션
category: database
tags:
  - 관계형
  - SQL
level: 2
kind: concept
related:
  - join
  - sql
  - rdbms
  - query-plan
  - functional-dependency
  - set-relation
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

릴레이션을 받아 **새 릴레이션을 돌려주는 연산들**을 조합해 질의를 표현하는 절차적 언어.

## 비유

엑셀 표에 **행 필터, 열 숨기기, 두 시트 맞붙이기**를 순서대로 적용하는 작업 지시서. 각 단계의 결과가 다시 표라서 다음 단계의 입력으로 이어 붙일 수 있다.

## 예시

```text
학생 S(sid, name, dept)          수강 E(sid, course, grade)
1  김하늘  컴퓨터                1  DB        A
2  이도윤  컴퓨터                1  OS        B
3  박서연  수학                  2  DB        B
4  최민준  전자                  3  DB        A
                                 3  알고리즘  A
```

기본 연산 하나씩:

```text
σ dept='컴퓨터' (S)     행 고르기 → (1, 김하늘, 컴퓨터), (2, 이도윤, 컴퓨터)
π dept (S)              열 고르기 → 컴퓨터, 수학, 전자        (중복 제거되어 3행)
S × E                   카티션 곱 → 4 × 5 = 20행
S ⋈ E                   자연 조인 → sid 가 같은 쌍만 남겨 5행 (4번 학생은 사라짐)
π sid (S) − π sid (E)   차집합   → 4                         (수강 기록이 없는 학생)
```

문제: "DB 과목에서 A 를 받은 학생의 이름"을 관계 대수로 쓰고 결과를 구하라.

```text
π name ( σ course='DB' ∧ grade='A' ( S ⋈ E ) )

1) S ⋈ E                         5행
2) σ course='DB' ∧ grade='A'     (1, 김하늘, 컴퓨터, DB, A), (3, 박서연, 수학, DB, A)
3) π name                        김하늘, 박서연
```

같은 결과를 내는 다른 식: `π name ( S ⋈ σ course='DB' ∧ grade='A' (E) )`. 셀렉션을 조인 안쪽으로 밀어 넣어 조인에 들어가는 E 를 5행에서 2행으로 줄였다.

```sql
SELECT DISTINCT name FROM S NATURAL JOIN E WHERE course = 'DB' AND grade = 'A';
```

SQL 은 "무엇을"만 적지만 DBMS 는 이를 관계 대수 트리로 바꾼 뒤, 위처럼 결과가 같은 식 중 비용이 낮은 것을 골라 실행한다. 데이터베이스 수업의 질의 최적화(셀렉션 푸시다운, 조인 순서)와 `EXPLAIN` 실행 계획 읽기가 이 표기를 그대로 쓴다.

## 헷갈리기 쉬운 것

- **셀렉션(σ) vs SQL 의 SELECT**: σ 는 행을 거르는 연산이라 SQL 의 `WHERE` 에 해당한다. SQL 의 `SELECT` 절은 열을 고르는 프로젝션(π)이다.
- **집합 vs 백**: 관계 대수의 릴레이션은 집합이라 π 결과에서 중복이 사라진다. SQL 은 중복을 남기므로 같게 하려면 `DISTINCT` 를 붙인다.
- **자연 조인 vs 세타 조인**: 자연 조인은 이름이 같은 속성끼리 값이 같은 쌍만 남기고 그 속성을 한 번만 출력한다. 세타 조인은 임의의 조건을 쓰는 σ 조건 (R × S) 와 같다.
- **관계 대수 vs 관계 해석**: 대수는 연산 순서를 적는 절차적 표기, 해석은 결과가 만족할 조건만 적는 선언적 표기이며 표현력은 같다.
