---
id: instruction-set-architecture
term: 명령어 집합 구조
aliases:
  - ISA
  - Instruction Set Architecture
  - 명령어 집합 아키텍처
  - RISC
  - CISC
category: os
tags:
  - 컴퓨터구조
  - 하드웨어
  - 면접
level: 2
kind: concept
related:
  - assembly-language
  - addressing-mode
  - cpu-performance
  - register
  - instruction-cycle
  - von-neumann
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

기계어 프로그램이 볼 수 있는 **명령어·레지스터·메모리 접근 규칙**을 정한 하드웨어와 소프트웨어의 약속.

## 비유

콘센트 규격과 같다. 규격만 맞으면 발전소(프로세서 내부 구현)가 바뀌어도 가전제품(프로그램)은 그대로 꽂아 쓴다.

## 예시

C 문장 `a[i] = a[i] + b;` (`int` 배열) 를 두 ISA 로 옮기면 다음과 같다.

```text
# RISC-V (적재-저장 구조): a 의 시작 주소 = s0, i = s1, b = s2
slli t0, s1, 2        # t0 = i × 4
add  t0, s0, t0       # t0 = &a[i]
lw   t1, 0(t0)        # 메모리 → 레지스터
add  t1, t1, s2       # 연산은 레지스터끼리만
sw   t1, 0(t0)        # 레지스터 → 메모리

; x86-64 (CISC): a = rdi, i = rsi, b = edx
add dword ptr [rdi + rsi*4], edx     ; 주소 계산·읽기·덧셈·쓰기를 명령어 하나로
```

RISC-V 는 명령어가 모두 32비트이고 필드 위치가 고정이다. `add x9, x20, x21` 을 R 형식으로 부호화하면 다음과 같다.

```text
 funct7   rs2    rs1   funct3  rd     opcode
0000000  10101  10100  000    01001  0110011      (rs2 = 21, rs1 = 20, rd = 9)
= 0000 0001 0101 1010 0000 0100 1011 0011 = 0x015A04B3
```

| | RISC (RISC-V, ARM, MIPS) | CISC (x86) |
|---|---|---|
| 명령어 길이 | 고정(32비트) | 가변(x86-64 는 1~15바이트) |
| 메모리 접근 | load/store 만 | 연산 명령어가 직접 메모리를 읽고 씀 |
| 명령어 수 / CPI | 많음 / 낮음 | 적음 / 높음 |

RISC 는 명령어 수가 늘어나는 대신 해독이 단순해 CPI 와 클록 주기를 줄이는 쪽을 택한 것이고, 어느 쪽이 빠른지는 성능 방정식의 세 항을 곱해 봐야 안다. 컴파일러 과목의 코드 생성, 시스템프로그래밍의 어셈블리·호출 규약, 컴퓨터구조의 데이터패스 설계가 모두 ISA 를 전제로 한다.

## 헷갈리기 쉬운 것

- **ISA vs 마이크로아키텍처**: ISA 는 무엇을 실행하는지에 대한 규격, 마이크로아키텍처는 그것을 어떻게 구현했는지(파이프라인 단계 수, 캐시 크기)다. 인텔과 AMD 는 같은 x86-64 ISA 를 서로 다른 구현으로 만든다.
- **RISC = 명령어 종류가 적다?**: 핵심은 개수가 아니라 고정 길이, 단순한 주소 지정, load/store 분리처럼 해독과 파이프라이닝이 쉬운 형태라는 점이다.
- **요즘 x86 은 CISC 인가**: ISA 는 CISC 이지만 내부에서는 명령어를 RISC 와 비슷한 마이크로 연산(μop)으로 쪼개 실행한다. 겉의 규격과 속의 구현이 다르다.
- **ISA vs ABI**: ABI 는 ISA 위에서 인자를 어느 레지스터로 넘길지, 스택을 어떻게 쓸지 정한 추가 약속이다.
