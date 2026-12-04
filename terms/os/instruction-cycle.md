---
id: instruction-cycle
term: 명령어 사이클
aliases:
  - Instruction Cycle
  - Fetch-Decode-Execute Cycle
  - 인출-해독-실행 사이클
  - 명령어 주기
  - 인출 사이클
category: os
tags:
  - 컴퓨터구조
  - 하드웨어
  - 면접
level: 1
kind: concept
related:
  - register
  - von-neumann
  - cpu
  - interrupt
  - datapath-control-unit
  - pipelining
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

CPU 가 명령어 하나를 **가져오고 해석하고 수행**하는 일을 끝없이 되풀이하는 과정.

## 비유

악보를 보며 연주하는 것과 같다. 다음 마디를 읽고, 무슨 음인지 알아보고, 건반을 누른 뒤 눈을 다음 마디로 옮기는 일을 곡이 끝날 때까지 반복한다.

## 예시

누산기(AC) 하나짜리 컴퓨터에서 M[202] ← M[200] + M[201] 을 실행한다. 메모리 초기값은 M[200] = 7, M[201] = 5 이다.

```python
mem = {100: ("LOAD", 200), 101: ("ADD", 201), 102: ("STORE", 202), 103: ("HALT", 0),
       200: 7, 201: 5, 202: 0}
pc, ac = 100, 0
while True:
    ir = mem[pc]; pc += 1                 # 인출: IR ← M[PC], PC ← PC + 1
    op, addr = ir                         # 해독
    if op == "LOAD":    ac = mem[addr]    # 실행
    elif op == "ADD":   ac += mem[addr]
    elif op == "STORE": mem[addr] = ac
    elif op == "HALT":  break
    print(f"IR={op:5} {addr}  PC={pc}  AC={ac}  M[202]={mem[202]}")
```

```text
IR=LOAD  200  PC=101  AC=7  M[202]=0
IR=ADD   201  PC=102  AC=12  M[202]=0
IR=STORE 202  PC=103  AC=12  M[202]=12
```

실제 하드웨어에서 인출 한 번은 마이크로 연산 세 단계로 나뉜다.

```text
t1: MAR ← PC                       주소 레지스터에 다음 명령어 주소
t2: MBR ← M[MAR],  PC ← PC + 1     메모리 읽기와 PC 증가를 동시에
t3: IR  ← MBR                      읽은 내용을 명령어 레지스터로
```

PC 는 실행 단계가 아니라 인출 단계에서 이미 증가한다. 그래서 `ADD 201` 을 실행하는 동안 PC 는 102 를 가리키고, 분기 명령어는 실행 단계에서 이 PC 를 덮어쓴다. 교재에 따라 간접 주소를 푸는 간접 사이클과, 실행이 끝날 때마다 인터럽트 요청을 확인하는 인터럽트 사이클을 더해 네 단계로 설명한다. 이 한 바퀴를 한 클록에 끝내면 단일 사이클 설계, 단계마다 클록을 쓰면 다중 사이클 설계, 여러 명령어의 단계를 겹치면 파이프라인이 된다. 운영체제의 인터럽트 처리와 컨텍스트 스위칭도 이 주기의 경계에서 일어난다.

## 헷갈리기 쉬운 것

- **PC vs MAR**: PC 는 다음 명령어의 주소만 담고, MAR 은 지금 메모리에 내보내는 주소(명령어든 데이터든)를 담는다. `ADD 201` 실행 중 MAR 은 201, PC 는 102 다.
- **IR vs MBR**: MBR(MDR)은 메모리에서 방금 읽었거나 쓸 값이 지나가는 곳이고, IR 은 그중 명령어만 실행이 끝날 때까지 붙잡아 둔다.
- **인터럽트 확인 시점**: 명령어 실행 도중이 아니라 한 명령어가 끝난 뒤다. 그래야 복귀했을 때 다음 명령어부터 깔끔하게 이어 갈 수 있다.
- **명령어 사이클 vs 클록 사이클**: 명령어 하나를 끝내는 데 클록 사이클이 여러 개 들 수 있다. 그 평균 개수가 CPI 다.
