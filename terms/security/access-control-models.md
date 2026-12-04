---
id: access-control-models
term: 접근 제어 모델
aliases:
  - Access Control Models
  - 접근 통제 모델
  - 임의적 접근 제어
  - 강제적 접근 제어
  - DAC·MAC·RBAC
category: security
tags:
  - 접근제어
  - 인가
  - 보안정책
level: 2
kind: concept
related:
  - rbac
  - least-privilege
  - file-permission
  - authentication-authorization
  - cia-triad
  - audit-log
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

누가 어떤 자원에 무엇을 할 수 있는지를 **누가 어떤 기준으로 정하는가**에 따라 나눈 권한 부여 방식들.

## 비유

회사 문서 열람 규칙이다. 작성자가 보여 줄 사람을 직접 고르는 방식, 문서에 찍힌 보안 등급과 사원증 등급을 비교하는 방식, "인사팀"이라는 직무에 열람권이 붙어 있는 방식이 있다.

## 예시

```text
모델    권한을 정하는 주체        판단 기준                   대표 사례
DAC     자원의 소유자             사용자 신원 (ACL)           유닉스 파일 권한
MAC     시스템(관리자) 정책       주체·객체의 보안 등급       군 문서 등급, SELinux
RBAC    관리자가 역할에 부여      사용자가 가진 역할          DB 역할, 클라우드 IAM
```

**DAC**(임의적) — 소유자가 재량으로 준다.

```bash
chmod 640 report.txt     # 소유자 rw-(6), 그룹 r--(4), 그 외 ---(0)
```

읽을 수 있는 사용자가 내용을 다른 파일에 복사해 `chmod 644` 로 풀어도 시스템이 막지 않는다. 한번 준 정보의 흐름을 통제하지 못하는 것이 DAC 의 한계다.

**MAC**(강제적) — 소유자도 바꿀 수 없는 규칙을 시스템이 강제한다. 기밀성 모델인 벨-라파듈라의 두 규칙을 코드로 옮기면 이렇다.

```python
LEVEL = {"공개": 0, "대외비": 1, "비밀": 2}

def can_read(subject, obj):    # 단순 보안 속성: 위로 읽기 금지 (no read up)
    return LEVEL[subject] >= LEVEL[obj]

def can_write(subject, obj):   # *-속성: 아래로 쓰기 금지 (no write down)
    return LEVEL[subject] <= LEVEL[obj]

for obj in LEVEL:
    print("대외비 사용자 →", obj, "읽기", can_read("대외비", obj), "쓰기", can_write("대외비", obj))
```

```text
대외비 사용자 → 공개 읽기 True 쓰기 False
대외비 사용자 → 대외비 읽기 True 쓰기 True
대외비 사용자 → 비밀 읽기 False 쓰기 True
```

아래로 쓰기를 막는 이유는 대외비 내용을 공개 문서에 옮겨 적는 유출을 막기 위해서다. DAC 의 복사 문제가 여기서 닫힌다.

**RBAC**(역할 기반) — 사용자 → 역할 → 권한 두 단계로 연결한다. 사용자 100명, 권한 50개를 직접 이으면 최대 5000 개의 연결을 관리해야 하지만, 역할 5개를 두면 사용자-역할 100개 안팎과 역할-권한 최대 250개로 줄어든다.

정보보호 과목의 접근 통제 단원과 정보보안기사 시험에서 세 모델의 비교 표와 벨-라파듈라·비바 규칙을 묻는다. 운영체제의 보호 단원과 데이터베이스의 GRANT 에서 다시 나온다.

## 헷갈리기 쉬운 것

- **MAC 약어 세 가지**: 강제적 접근 제어(Mandatory Access Control), 메시지 인증 코드, 네트워크의 MAC 주소는 모두 다른 것이다. 문맥으로 구분한다.
- **벨-라파듈라 vs 비바**: 벨-라파듈라는 기밀성 모델로 "위로 읽기 금지, 아래로 쓰기 금지"다. 비바는 무결성 모델로 방향이 반대다("아래에서 읽기 금지, 위로 쓰기 금지"). 낮은 등급의 믿을 수 없는 데이터가 높은 등급을 오염시키지 못하게 한다.
- **DAC vs MAC 의 핵심 차이**: 권한을 **소유자가 넘겨줄 수 있는가**다. 등급을 쓰느냐가 아니라 사용자가 정책을 우회할 재량이 있느냐로 구분한다.
- **모델은 섞어 쓴다**: 리눅스는 파일 권한(DAC) 위에 SELinux(MAC)를 얹는다. 둘 다 허용해야 접근된다. RBAC 에 시간·위치 같은 속성 조건을 더한 것이 ABAC 이다.
