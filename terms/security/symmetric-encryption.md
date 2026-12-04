---
id: symmetric-encryption
term: 대칭키 암호
aliases:
  - Symmetric Encryption
  - 대칭 암호
  - 비밀키 암호
  - AES
  - 블록 암호 운용 모드
category: security
tags:
  - 암호화
  - 보안통신
level: 2
kind: concept
related:
  - encryption
  - public-key-cryptography
  - diffie-hellman
  - hmac
  - tls
  - cia-triad
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

**잠글 때와 풀 때 같은 키**를 쓰는 암호 방식.

## 비유

집 열쇠다. 잠그는 열쇠와 여는 열쇠가 같아서 빠르고 간단하지만, 같이 쓸 사람에게 열쇠를 안전하게 건네는 일은 따로 해결해야 한다.

## 예시

AES 는 128비트(16바이트) 블록을 한 번에 하나씩 바꾸는 블록 암호다. 키는 128·192·256비트이고 라운드 수는 각각 10·12·14 다. 표준 문서(FIPS 197)의 시험 벡터를 OpenSSL 로 확인한다.

```bash
printf '\x00\x11\x22\x33\x44\x55\x66\x77\x88\x99\xaa\xbb\xcc\xdd\xee\xff' \
  | openssl enc -aes-128-ecb -nopad -K 000102030405060708090a0b0c0d0e0f | xxd -p
# 69c4e0d86a7b0430d8cdb78070b4c55a
```

블록 하나보다 긴 데이터를 어떻게 이어 붙여 암호화할지가 **운용 모드**다. 같은 16바이트가 두 번 반복되는 평문으로 비교한다.

```bash
printf 'ATTACK AT DAWN!!ATTACK AT DAWN!!' > msg.bin      # 32바이트 = 2블록
K=000102030405060708090a0b0c0d0e0f
openssl enc -aes-128-ecb -nopad -K $K -in msg.bin | xxd -p -c 16
openssl enc -aes-128-cbc -nopad -K $K -iv 00000000000000000000000000000000 -in msg.bin | xxd -p -c 16
```

```text
ECB   8a21cef935d8587bea999da471a91c41
      8a21cef935d8587bea999da471a91c41     ← 같은 평문 블록 = 같은 암호문 블록
CBC   8a21cef935d8587bea999da471a91c41
      366cbbd5f9918ab10220ad359faffd94     ← 앞 블록의 암호문과 XOR 한 뒤 암호화
```

ECB 는 블록마다 독립으로 암호화하므로 평문의 반복 패턴이 암호문에 그대로 남는다. CBC 는 `C[i] = E(P[i] XOR C[i-1])`, `C[0] = IV` 로 앞 블록을 섞는다. 여기서는 IV 를 0 으로 두었기 때문에 첫 블록이 ECB 와 같게 나왔다. 실제로는 메시지마다 예측할 수 없는 IV 를 써야 같은 평문이 매번 다른 암호문이 된다.

```text
모드   병렬 암호화   패딩   무결성 검증   비고
ECB    가능          필요   없음          패턴 노출, 쓰지 않는다
CBC    불가          필요   없음          IV 는 예측 불가능해야 한다
CTR    가능          불필요 없음          카운터를 암호화해 평문과 XOR
GCM    가능          불필요 있음(태그)    CTR + 인증, TLS 1.3 에서 쓴다
```

대칭키 암호는 공개키 암호보다 훨씬 빨라 실제 데이터는 모두 대칭키로 암호화한다. 정보보호·암호학 과목의 블록 암호 단원에서 다루고, 네트워크의 TLS 와 디스크 암호화에서 다시 나온다.

## 헷갈리기 쉬운 것

- **대칭키 vs 공개키**: 대칭키는 빠르지만 키를 미리 나눠 가져야 하고, n 명이 서로 통신하려면 키가 n(n−1)/2 개 필요하다. 그래서 키 합의는 디피-헬만이나 공개키로, 데이터는 대칭키로 하는 혼합 방식을 쓴다.
- **블록 암호 vs 스트림 암호**: 블록 암호는 고정 크기 블록 단위, 스트림 암호는 키 스트림을 만들어 평문과 XOR 한다. CTR 모드는 블록 암호를 스트림 암호처럼 쓰는 방법이다.
- **키 vs IV(논스)**: 키는 비밀이고 오래 쓴다. IV 는 비밀이 아니어서 암호문과 함께 보내지만, 같은 키로 같은 IV 를 다시 쓰면 안 된다. CTR·GCM 에서 재사용하면 두 암호문의 XOR 이 두 평문의 XOR 이 된다.
- **암호화 ≠ 무결성**: CBC·CTR 암호문은 공격자가 비트를 뒤집어도 복호화가 오류 없이 끝난다. MAC 을 붙이거나 GCM 같은 인증 암호를 쓴다.
