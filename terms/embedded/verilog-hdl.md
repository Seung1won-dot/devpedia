---
id: verilog-hdl
term: Verilog
aliases:
  - Verilog HDL
  - Hardware Description Language
  - 하드웨어 기술 언어
  - 베릴로그
  - HDL
category: embedded
tags:
  - 논리회로
  - 하드웨어
level: 2
kind: tool
related:
  - fpga
  - combinational-circuit
  - sequential-circuit
  - flip-flop
  - mealy-moore-fsm
  - adder
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

디지털 회로의 구조와 동작을 **코드로 적어** 시뮬레이션하고 게이트로 합성하게 하는 설계 수단.

## 비유

**건물 설계 도면**. 도면의 줄들이 위에서부터 차례로 실행되는 것이 아니라 건물의 모든 방이 동시에 존재하듯, 코드의 각 문장은 동시에 동작하는 회로 조각이다.

## 예시

조합 회로는 `assign`, 순차 회로는 `always @(posedge clk)` 로 쓴다.

```verilog
// 전가산기: 조합 회로 → 연속 할당
module full_adder (input wire a, b, cin, output wire s, cout);
    assign s    = a ^ b ^ cin;
    assign cout = (a & b) | (cin & (a ^ b));
endmodule
// 4비트 업 카운터: 순차 회로 → 클록 에지에서만 갱신
module counter4 (
    input  wire       clk,
    input  wire       rst,   // 동기식 리셋
    input  wire       en,
    output reg  [3:0] q
);
    always @(posedge clk) begin
        if (rst)     q <= 4'd0;
        else if (en) q <= q + 4'd1;   // 15 다음은 0 (4비트만 남는다)
    end
endmodule
```

시험 단골은 블로킹(`=`)과 논블로킹(`<=`)의 차이다.

```verilog
always @(posedge clk) begin   // (가) 논블로킹
    q1 <= d;
    q2 <= q1;                 // 에지 직전의 q1 을 받는다
end
always @(posedge clk) begin   // (나) 블로킹
    q1 = d;
    q2 = q1;                  // 방금 바뀐 q1, 곧 d 를 받는다
end
```

```text
초기 q1 = q2 = 0,  에지마다 d = 1, 0, 1, 1
(가)  q1: 1 0 1 1    q2: 0 1 0 1    → q2 가 q1 보다 한 클록 늦다 (2단 시프트 레지스터)
(나)  q1: 1 0 1 1    q2: 1 0 1 1    → q2 = q1 = d (같은 값을 저장하는 플립플롭)
```

논블로킹은 오른쪽 값을 모두 먼저 읽은 뒤 한꺼번에 대입하므로 실제 플립플롭들이 같은 에지에 동시에 바뀌는 동작과 일치한다. 그래서 "클록이 있는 `always` 에는 `<=`, 조합 논리용 `always @(*)` 에는 `=`"가 기본 규칙이다. 논리회로 실습에서 손으로 그린 회로를 코드로 옮기는 데 쓰고, 컴퓨터구조 수업의 CPU 설계 과제와 FPGA 구현이 이 언어 위에서 이루어진다.

## 헷갈리기 쉬운 것

- **소프트웨어 언어가 아니다**: `assign` 문들과 `always` 블록들은 적힌 순서와 무관하게 동시에 동작한다. C 처럼 "위에서 아래로 실행"된다고 생각하고 쓰면 의도와 다른 회로가 나온다.
- **wire vs reg**: `wire` 는 `assign` 이나 모듈 출력으로 구동되는 연결선, `reg` 는 `always` 블록 안에서 대입받는 변수다. `reg` 라고 해서 항상 플립플롭이 되는 것은 아니고, `always @(*)` 안의 `reg` 는 조합 회로로 합성된다.
- **의도하지 않은 래치**: 조합 논리 `always @(*)` 에서 `if` 에 `else` 가 없거나 `case` 에 빠진 경우가 있으면, "값을 유지"해야 하므로 래치가 합성된다. 모든 경로에서 출력에 값을 주거나 기본값을 먼저 대입한다.
- **시뮬레이션 vs 합성**: `#10` 지연, `initial`, `$display` 는 테스트벤치용이라 대부분 회로로 합성되지 않는다. 시뮬레이션이 통과해도 합성 결과가 다르게 동작할 수 있다.
- **Verilog vs VHDL**: 둘 다 HDL 이고 같은 회로를 기술한다. Verilog 는 C 와 비슷한 문법, VHDL 은 타입 검사가 엄격한 문법이다.
