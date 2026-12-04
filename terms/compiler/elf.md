---
id: elf
term: ELF
aliases:
  - Executable and Linkable Format
  - 실행 파일 형식
  - 이엘에프
  - 목적 파일 형식
category: compiler
tags:
  - 시스템프로그래밍
  - 저수준
  - 리눅스
level: 3
kind: concept
related:
  - linker
  - symbol-table
  - process-memory-layout
  - static-dynamic-library
  - compilation-pipeline
  - endianness
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

리눅스·유닉스 계열에서 **목적 파일·실행 파일·공유 라이브러리**를 담는 표준 이진 파일 구조.

## 비유

이삿짐 상자와 그 겉에 붙인 목록표. 상자 안의 칸(코드, 데이터, 이름표 목록)이 어디에 얼마만큼 있는지를 맨 앞 목록표가 알려 줘서, 링커와 로더는 목록표만 보고 필요한 칸을 찾는다.

## 예시

```c
/* e.c */
int counter = 3;
int zeroed;
const char msg[] = "hi";
int add(int a, int b) { return a + b + counter + zeroed; }
```

x86-64 리눅스용 목적 파일로 컴파일해(`clang --target=x86_64-linux-gnu -c e.c`) 앞부분을 덤프한 결과.

```text
$ xxd -l 20 e.o
00000000: 7f45 4c46 0201 0100 0000 0000 0000 0000  .ELF............
00000010: 0100 3e00                                ..>.

7f 45 4c 46   매직 넘버: 0x7f 'E' 'L' 'F'
02            클래스: 64비트 (1 이면 32비트)
01            데이터: 리틀 엔디언 (2 면 빅 엔디언)
01            ELF 버전
01 00         e_type = 1    ET_REL, 재배치 가능 목적 파일 (2 = 실행 파일, 3 = 공유 객체)
3e 00         e_machine = 0x3e = 62, x86-64
```

```text
$ objdump -h e.o          (일부)
Name      Size
.text     0000001e        add 의 기계어 30바이트
.data     00000004        counter (초깃값 3)
.rodata   00000003        "hi" + '\0'
.bss      00000004        zeroed (파일에는 크기만 기록)
.symtab   000000a8        기호 표

$ objdump -t e.o          (일부)
0000000000000000 g  F .text    000000000000001e add
0000000000000000 g  O .data    0000000000000004 counter
0000000000000000 g  O .bss     0000000000000004 zeroed
0000000000000000 g  O .rodata  0000000000000003 msg
```

소스의 각 정의가 어느 섹션에 몇 바이트로 들어갔는지 그대로 보인다. 주소가 전부 0 인 것은 목적 파일이라 아직 배치가 정해지지 않았기 때문이고, 링커가 여러 `.o` 의 같은 이름 섹션을 합치며 주소를 정한다(재배치). macOS 에는 `readelf` 가 없어 `xxd` 와 `objdump` 로 확인했다.

시스템 프로그래밍의 링킹·로딩 단원에서 기호 해석과 재배치를 이 구조 위에서 설명하고, 운영체제의 `exec` 는 ELF 의 프로그램 헤더를 읽어 세그먼트를 프로세스 주소 공간에 매핑한다. 디버거가 함수 이름을 찾는 곳도 ELF 안의 기호 표와 디버그 섹션이다.

## 헷갈리기 쉬운 것

- **섹션 vs 세그먼트**: 섹션(`.text`, `.data` …)은 링커가 보는 단위로 섹션 헤더 표에 적히고, 세그먼트는 로더가 메모리에 올리는 단위로 프로그램 헤더 표에 적힌다. 권한이 같은 섹션 여러 개가 세그먼트 하나로 묶인다. 목적 파일에는 프로그램 헤더가 없다.
- **`.bss` 는 파일에서 자리를 차지하지 않는다**: 섹션 헤더에 크기만 있고 내용은 없다. 로더가 그 크기만큼 0 으로 채운 메모리를 마련한다.
- **ELF 는 리눅스 전용 형식이 아니고, 모든 OS 의 형식도 아니다**: BSD 계열 등도 ELF 를 쓰지만 Windows 는 PE, macOS 는 Mach-O 를 쓴다. 그래서 같은 CPU 라도 실행 파일을 그대로 옮겨 실행할 수 없다.
- **실행 파일인데 e_type 이 3 으로 나온다**: 위치 독립 실행 파일(PIE)은 ASLR 을 위해 공유 객체와 같은 ET_DYN 으로 만들어진다. 최근 리눅스 배포판의 기본 빌드가 대개 이 방식이다.
