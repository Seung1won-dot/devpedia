---
id: process-memory-layout
term: 프로세스 메모리 구조
aliases:
  - Process Memory Layout
  - 프로세스 주소 공간
  - 메모리 레이아웃
  - 코드·데이터·힙·스택 영역
  - BSS
category: os
tags:
  - 시스템프로그래밍
  - 메모리
  - 프로세스
  - 면접
level: 2
kind: concept
related:
  - stack-heap-memory
  - virtual-memory
  - process
  - elf
  - buffer-overflow
  - dynamic-memory-allocation
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

실행 중인 프로그램의 주소 공간을 **코드·전역 변수·동적 할당·함수 호출용 구역**으로 나눈 배치.

## 비유

식당 건물의 구역 나누기. 벽에 붙은 레시피(코드), 붙박이 선반(전역 변수), 필요할 때 빌려 쓰는 창고(힙), 주문이 들어오면 쌓였다 빠지는 접시 더미(스택)가 각자 정해진 자리에 있다.

## 예시

```c
#include <stdio.h>
#include <stdlib.h>

int init = 7;            // 데이터: 초깃값이 있는 전역 변수
int uninit;              // BSS: 초깃값이 없는 전역 변수(0 으로 채워짐)
const char *msg = "hi";  // 문자열 "hi" 자체는 읽기 전용 영역

int main(void) {
    int local = 1;                   // 스택
    int *dyn = malloc(sizeof *dyn);  // 힙
    printf("text   %p\n", (void *)main);
    printf("rodata %p\n", (void *)msg);
    printf("data   %p\n", (void *)&init);
    printf("bss    %p\n", (void *)&uninit);
    printf("heap   %p\n", (void *)dyn);
    printf("stack  %p\n", (void *)&local);
    free(dyn);
    return 0;
}
```

```text
text   0x100300548
rodata 0x100300658
data   0x100308000
bss    0x100308010
heap   0x100335ba0
stack  0x16fafe828
```

macOS(arm64)에서 실행한 결과다. 주소 값은 ASLR 때문에 실행할 때마다 달라지지만 **텍스트 < 데이터 < BSS < 힙 < 스택** 순서는 유지된다. 힙은 높은 주소 쪽으로, 스택은 낮은 주소 쪽으로 자라며 그 사이가 비어 있다.

| 영역 | 들어가는 것 | 크기가 정해지는 때 |
|---|---|---|
| 텍스트(코드) | 기계어 명령, 읽기 전용 | 컴파일 시 |
| 데이터 | 초기화된 전역·static 변수 | 컴파일 시 |
| BSS | 초기화되지 않은 전역·static 변수 | 컴파일 시(파일에는 크기만 기록) |
| 힙 | `malloc` 으로 받은 메모리 | 실행 중 |
| 스택 | 지역 변수, 매개변수, 복귀 주소 | 실행 중(함수 호출마다) |

운영체제에서는 이 배치가 가상 주소 공간과 페이지 보호 비트(텍스트는 쓰기 금지)로 이어지고, 시스템 프로그래밍에서는 ELF 의 `.text` `.data` `.bss` 섹션이 각 영역으로 적재된다. 보안 과목의 스택 버퍼 오버플로도 이 그림 위에서 설명한다.

## 헷갈리기 쉬운 것

- **static 지역 변수**: 함수 안에 선언해도 스택이 아니라 데이터(초깃값 있음)나 BSS(없음)에 놓인다. 그래서 함수가 끝나도 값이 남는다.
- **BSS 는 실행 파일 크기를 늘리지 않는다**: `int a[1000000];` 전역 배열은 파일에 "이만큼 0 으로 채워라" 는 크기만 기록된다. 초깃값을 주면 데이터 영역이 되어 파일이 그만큼 커진다.
- **스레드**: 스레드마다 스택은 따로 갖고, 텍스트·데이터·BSS·힙은 프로세스 안에서 공유한다.
- **힙 영역 vs 힙 자료구조**: 이름만 같다. 메모리의 힙은 동적 할당 구역이고, 우선순위 큐에 쓰는 힙(완전 이진 트리)과는 관계없다.
