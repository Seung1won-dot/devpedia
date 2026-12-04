---
id: memory-mapped-io
term: 메모리 맵 입출력(MMIO)
aliases:
  - Memory-Mapped I/O
  - MMIO
  - 메모리 사상 입출력
  - 메모리 맵드 I/O
category: embedded
tags:
  - 마이크로컨트롤러
  - 컴퓨터구조
  - 저수준
level: 2
kind: concept
related:
  - gpio
  - register
  - bitwise
  - bare-metal-programming
  - device-driver
  - bootloader
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

장치의 레지스터를 **메모리 주소 공간의 일부에 배치**해 일반 읽기·쓰기 명령으로 제어하는 방식.

## 비유

아파트 동·호수 체계 안에 관리실과 경비실도 호수를 받아 들어가 있는 것이다. 편지를 301호에 넣듯 관리실 호수에 넣으면 사람이 사는 집이 아니라 관리 업무가 움직인다.

## 예시

STM32F4 에서 GPIOA 블록은 0x4002_0000 에서 시작하고, 출력 데이터 레지스터(ODR)의 오프셋은 0x14 다. 따라서 ODR 의 주소는 0x4002_0000 + 0x14 = 0x4002_0014 다.

```c
#include <stdint.h>
#include <stdio.h>

static uint32_t fake_odr;                      /* PC 에서 돌려 보려고 만든 가짜 레지스터 */
#define GPIOA_ODR (*(volatile uint32_t *)&fake_odr)
/* 실제 STM32F4 에서는: #define GPIOA_ODR (*(volatile uint32_t *)0x40020014U) */

int main(void) {
    GPIOA_ODR |=  (1U << 5);                   /* 5번 비트만 1 → PA5 HIGH */
    printf("0x%08X\n", (unsigned)GPIOA_ODR);
    GPIOA_ODR |=  (1U << 13);                  /* 다른 비트는 건드리지 않는다 */
    printf("0x%08X\n", (unsigned)GPIOA_ODR);
    GPIOA_ODR &= ~(1U << 5);                   /* 5번 비트만 0 → PA5 LOW */
    printf("0x%08X\n", (unsigned)GPIOA_ODR);
    return 0;
}
```

```text
0x00000020
0x00002020
0x00002000
```

1 << 5 = 0x20, 1 << 13 = 0x2000 이므로 출력과 맞는다. 정수 주소를 포인터로 바꿔 역참조하는 한 줄이 MMIO 의 전부다. CPU 입장에서는 평범한 store 명령이지만, 그 주소를 디코딩한 버스가 RAM 이 아니라 GPIO 회로로 신호를 보낸다.

`volatile` 은 "이 값은 프로그램 밖에서 바뀔 수 있고, 읽기·쓰기 자체에 효과가 있다"고 컴파일러에 알린다. 빼면 최적화가 연속된 쓰기를 하나로 합치거나 상태 레지스터를 기다리는 반복문의 읽기를 한 번으로 줄일 수 있다. 컴퓨터구조의 입출력 단원에서 개념을 배우고, 임베디드 과목에서 데이터시트의 레지스터 맵을 보고 직접 주소를 계산한다. 제조사 헤더의 `GPIOA->ODR` 도 구조체 포인터로 같은 계산을 감싼 것이다.

## 헷갈리기 쉬운 것

- **MMIO vs 포트 맵 I/O(분리형 I/O)**: 포트 맵 방식은 메모리와 별개의 I/O 주소 공간을 두고 x86 의 `in`/`out` 같은 전용 명령을 쓴다. MMIO 는 전용 명령이 필요 없는 대신 주소 공간 일부를 장치에 내준다. ARM·RISC-V 는 MMIO 만 쓴다.
- **MMIO vs mmap**: 이름이 비슷하지만 mmap 은 파일이나 장치를 프로세스의 **가상** 주소 공간에 붙이는 시스템 콜이다. MMIO 는 하드웨어가 **물리** 주소를 장치에 배정한 것이다.
- **읽고-고치고-쓰기는 원자적이지 않다**: `|=` 는 읽기, OR, 쓰기 세 단계다. 그 사이에 인터럽트가 같은 레지스터를 고치면 변경이 사라진다. 한 번의 쓰기로 비트를 세우는 전용 레지스터(BSRR 등)가 따로 있는 이유다.
- **레지스터 읽기에도 부작용이 있을 수 있다**: UART 수신 데이터 레지스터처럼 읽으면 상태 플래그가 지워지는 것이 있다. 디버거로 들여다보는 것만으로 동작이 달라질 수 있다.
