---
id: hmac
term: 메시지 인증 코드(MAC)
aliases:
  - Message Authentication Code
  - HMAC
  - 메시지 인증 부호
  - 키 있는 해시
  - Keyed Hash
category: security
tags:
  - 암호화
  - 해시
  - 인증
level: 2
kind: concept
related:
  - hash
  - digital-signature
  - symmetric-encryption
  - jwt
  - webhook
  - cia-triad
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

**비밀 키와 메시지**로 계산해, 내용이 안 바뀌었고 키를 가진 쪽이 보냈음을 확인하는 짧은 값.

## 비유

편지 봉투의 밀랍 인장은 같은 도장을 가진 받는 사람만 진짜인지 대조할 수 있고, 편지를 바꿔치기한 사람은 도장이 없어 다시 찍지 못한다. 다만 도장이 양쪽에 다 있으므로 둘 중 누가 찍었는지는 가리지 못한다.

## 예시

HMAC 은 해시 함수 H 로 MAC 을 만드는 표준 구성이다. 키 K 를 블록 크기(SHA-256 은 64바이트)에 맞춰 0 으로 채운 뒤 두 번 해시한다.

```text
HMAC(K, m) = H( (K ⊕ opad) ‖ H( (K ⊕ ipad) ‖ m ) )
ipad = 0x36 을 64번,  opad = 0x5c 를 64번,  ‖ 는 이어 붙이기
```

```python
import hmac, hashlib

key = b"lab-secret"
msg = b"amount=1000&to=kim"
tag = hmac.new(key, msg, hashlib.sha256).hexdigest()
print(tag[:16])                                   # 89f95018ff04f650

# 받는 쪽: 같은 키로 다시 계산해 비교한다
forged = b"amount=9000&to=kim"
print(hmac.compare_digest(tag, hmac.new(key, forged, hashlib.sha256).hexdigest()))  # False
print(hmac.compare_digest(tag, hmac.new(key, msg, hashlib.sha256).hexdigest()))     # True

# 정의대로 직접 계산해도 같은 값이 나온다
K = key + b"\x00" * (64 - len(key))
ipad = bytes(x ^ 0x36 for x in K)
opad = bytes(x ^ 0x5C for x in K)
manual = hashlib.sha256(opad + hashlib.sha256(ipad + msg).digest()).hexdigest()
print(manual == tag)                              # True
```

금액을 1000 에서 9000 으로 바꾼 공격자는 키가 없어 맞는 태그를 만들지 못하고, 받는 쪽의 비교가 False 가 된다. 키 없이 `sha256(msg)` 만 붙였다면 공격자가 바꾼 메시지의 해시를 새로 계산해 함께 바꾸면 그만이다.

`==` 대신 `compare_digest` 를 쓰는 이유는 일반 문자열 비교가 처음 다른 글자에서 멈춰, 응답 시간으로 앞에서부터 몇 글자가 맞았는지 새어 나갈 수 있기 때문이다. JWT 의 HS256 서명, 웹훅 요청의 서명 헤더, TLS 1.2 이하 CBC 스위트의 레코드 무결성 검사가 HMAC 이다(TLS 1.3 은 GCM 같은 인증 암호를 쓴다). 암호학의 해시·인증 단원에서 다룬다.

## 헷갈리기 쉬운 것

- **해시 vs MAC**: 해시는 키가 없어 누구나 계산한다. 우연한 손상은 잡지만 의도적인 변조는 못 잡는다. MAC 은 키를 아는 쪽만 만들고 검증한다.
- **MAC vs 전자서명**: MAC 은 대칭키라 검증할 수 있는 쪽이 위조도 할 수 있다. 제3자에게 "상대가 보냈다"를 증명하지 못한다(부인 방지 없음). 전자서명은 개인키로 만들고 공개키로 검증하므로 부인 방지가 된다.
- **`H(K ‖ m)` 이 아닌 이유**: SHA-256 같은 구조의 해시는 `H(K ‖ m)` 값만 알면 키 없이도 `m` 뒤에 내용을 덧붙인 메시지의 해시를 이어서 계산할 수 있다(길이 확장 공격). HMAC 의 이중 해시가 이를 막는다.
- **MAC 은 재전송을 막지 못한다**: 가로챈 메시지와 태그를 그대로 다시 보내면 검증을 통과한다. 메시지 안에 일련번호나 시각을 넣어 함께 인증해야 한다.
