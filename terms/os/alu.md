---
id: alu
term: ALU
aliases:
  - Arithmetic Logic Unit
  - 산술 논리 연산 장치
  - 산술논리연산장치
  - 산술 논리 장치
category: os
tags:
  - 컴퓨터구조
  - 논리회로
  - 하드웨어
level: 2
kind: concept
related:
  - adder
  - twos-complement
  - register
  - datapath-control-unit
  - multiplexer-decoder
  - bitwise
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

제어 신호가 고른 **덧셈·뺄셈·논리 연산**을 두 입력에 수행하고 결과와 상태 플래그를 내는 조합 회로.

## 비유

기능 버튼이 달린 **계산기의 계산부**다. 숫자 두 개와 버튼(+, −, AND)을 받으면 답을 내지만, 답을 기억하지는 못하므로 적어 둘 곳(레지스터)이 따로 필요하다.

## 예시

4비트 ALU 를 그대로 흉내 낸 코드다. 뺄셈은 감산기를 따로 두지 않고 B 를 반전한 뒤 올림 입력에 1 을 넣어 A + (B 의 2의 보수)로 계산한다.

```python
def alu(a, b, op, n=4):
    mask = (1 << n) - 1
    if op == "and": return a & b, {}
    if op == "or":  return a | b, {}
    b2, cin = (b ^ mask, 1) if op in ("sub", "slt") else (b, 0)   # 뺄셈: B 반전 + 올림 1
    total = a + b2 + cin
    r = total & mask
    sign = lambda x: x >> (n - 1)
    f = {"Z": int(r == 0), "N": sign(r), "C": total >> n,
         "V": int(sign(a) == sign(b2) != sign(r))}
    if op == "slt": return f["N"] ^ f["V"], f
    return r, f

for a, b, op in [(5, 3, "add"), (5, 3, "sub"), (3, 5, "sub"), (3, 5, "slt"), (8, 1, "slt")]:
    r, f = alu(a, b, op)
    print(f"{a:04b} {op:3} {b:04b} = {r:04b}", f)
```

```text
0101 add 0011 = 1000 {'Z': 0, 'N': 1, 'C': 0, 'V': 1}
0101 sub 0011 = 0010 {'Z': 0, 'N': 0, 'C': 1, 'V': 0}
0011 sub 0101 = 1110 {'Z': 0, 'N': 1, 'C': 0, 'V': 0}
0011 slt 0101 = 0001 {'Z': 0, 'N': 1, 'C': 0, 'V': 0}
1000 slt 0001 = 0001 {'Z': 0, 'N': 0, 'C': 1, 'V': 1}
```

첫 줄의 5 + 3 = 8 은 4비트 부호 있는 범위(−8~7)를 넘어 1000(−8)이 되고 V = 1 이 선다. 올림 C 는 0 이므로 부호 없는 수로 보면 8 이 맞는 답이다. 마지막 줄은 −8 과 1 의 비교인데 뺄셈 결과가 0111 로 넘쳐 N = 0 이 된다. 그래서 "작다" 는 N 만 보지 않고 N XOR V 로 판정한다.

ALU 의 플래그는 조건 분기(`beq` 는 뺄셈 결과의 Z 를 본다)가 쓰고, 연산 선택 신호는 제어 장치가 만든다. 논리회로에서 배운 전가산기와 멀티플렉서를 비트 수만큼 이어 붙인 것이 ALU 이고, 컴퓨터구조의 데이터패스에서 EX 단계의 중심이 된다.

## 헷갈리기 쉬운 것

- **올림(C) vs 오버플로(V)**: C 는 부호 없는 수의 범위를 넘었다는 표시, V 는 부호 있는 수의 범위를 넘었다는 표시다. V 는 부호가 같은 두 수를 더했는데 결과 부호가 다를 때만 선다.
- **뺄셈의 C**: A + B 반전 + 1 로 계산하면 A ≥ B(부호 없는 비교)일 때 C = 1 이 나온다. x86 은 이를 뒤집어 빌림(borrow) 플래그로 쓰고 ARM 은 그대로 쓴다.
- **ALU 는 기억하지 않는다**: 조합 회로라서 입력이 바뀌면 출력도 바뀐다. 결과와 플래그를 보존하는 것은 레지스터의 일이다.
- **ALU vs 가산기**: 가산기는 ALU 의 부품 하나다. ALU 는 가산기·논리 게이트의 결과들 중 하나를 멀티플렉서로 골라 내보낸다.
