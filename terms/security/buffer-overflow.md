---
id: buffer-overflow
term: 버퍼 오버플로
aliases:
  - Buffer Overflow
  - 버퍼 오버플로우
  - 버퍼 넘침
  - 스택 오버런
  - BOF
category: security
tags:
  - 보안
  - 시스템프로그래밍
  - 메모리
  - 저수준
level: 2
kind: concept
related:
  - process-memory-layout
  - input-validation
  - calling-convention
  - c-string
  - pointer
  - privilege-escalation
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

배열에 **할당된 크기보다 긴 데이터를 써서** 인접한 메모리까지 덮어쓰는 결함.

## 비유

칸이 8개인 약통에 알약 30개를 부어 옆 칸의 다른 약과 섞이는 것. 통은 넘친다고 알려 주지 않고, 무엇이 망가졌는지는 나중에 그 칸을 열어 봐야 안다.

## 예시

```c
#include <stdio.h>
#include <string.h>

void greet_unsafe(const char *name) {
    char buf[8];
    strcpy(buf, name);                      // 길이를 확인하지 않는다
    printf("hello %s\n", buf);
}

void greet_safe(const char *name) {
    char buf[8];
    snprintf(buf, sizeof buf, "%s", name);  // 최대 7글자 + '\0' 까지만 쓴다
    printf("hello %s\n", buf);
}

int main(int argc, char **argv) {
    const char *name = argc > 1 ? argv[1] : "kim";
    if (argc > 2) greet_unsafe(name); else greet_safe(name);
    return 0;
}
```

`A` 32글자를 인자로 주면 `greet_safe` 는 `hello AAAAAAA` 를 출력하고 정상 종료한다. `greet_unsafe` 는 8바이트 배열에 33바이트를 쓰고, macOS(arm64, clang)에서 실행했을 때 함수가 끝나기 전에 프로세스가 강제 종료됐다. `-fsanitize=address` 로 빌드하면 `stack-buffer-overflow ... WRITE of size 33` 과 함께 `bo.c` 의 `strcpy` 줄을 짚어 준다.

```text
높은 주소
  | 복귀 주소           |  ← 함수가 끝나면 여기 적힌 주소로 돌아간다
  | 저장된 프레임 포인터 |
  | 카나리(검사 값)      |  ← 스택 보호가 켜져 있으면 삽입된다
  | buf[0..7]           |  ← strcpy 는 여기서부터 높은 주소 쪽으로 쓴다
낮은 주소
```

지역 배열이 복귀 주소보다 낮은 주소에 있어서, 넘친 데이터가 복귀 주소에 닿으면 프로그램의 실행 흐름이 입력에 의해 바뀔 수 있다. 이것이 단순한 충돌이 아니라 보안 취약점으로 분류되는 이유다.

| 방어 | 원리 |
|---|---|
| 경계 검사 | `strcpy`·`gets`·`sprintf` 대신 길이를 받는 `snprintf`·`fgets` 를 쓰고 입력 길이를 검증한다 |
| 스택 카나리 | 복귀 주소 앞에 임의의 값을 두고, 함수가 끝날 때 값이 바뀌었으면 즉시 중단한다(`-fstack-protector`) |
| ASLR | 스택·힙·라이브러리의 주소를 실행마다 무작위로 바꿔 주소 예측을 어렵게 한다 |
| 실행 불가 스택(NX) | 스택·힙 페이지에서 코드 실행을 금지한다 |

시스템 프로그래밍에서는 C 문자열과 스택 프레임 단원에서, 정보 보호 과목에서는 메모리 취약점의 첫 사례로 다룬다. 카나리·ASLR·NX 는 피해를 줄이는 완화책이고, 근본 대책은 경계 검사와 메모리 안전 언어(Rust, Java 등)다.

## 헷갈리기 쉬운 것

- **버퍼 오버플로 vs 스택 오버플로**: 스택 오버플로는 재귀가 너무 깊어 스택 영역 자체가 바닥나는 것이다. 버퍼 오버플로는 배열 하나의 경계를 넘는 것이고 스택뿐 아니라 힙에서도 일어난다.
- **`strncpy` 의 함정**: 원본이 n 글자 이상이면 끝에 `'\0'` 을 붙이지 않는다. 길이 제한이 있다고 안전한 것이 아니므로 마지막 바이트를 직접 0 으로 채우거나 `snprintf` 를 쓴다.
- **C 는 경계를 검사하지 않는다**: `buf[8]` 에 쓰는 것은 컴파일 오류도 런타임 오류도 아닌 미정의 동작이다. 당장 멀쩡해 보여도 다른 변수가 조용히 바뀌어 있을 수 있다.
- **완화책 vs 수정**: 카나리는 연속으로 덮어쓰는 경우만 잡고 ASLR 은 주소가 유출되면 무력해진다. 방어 기법이 켜져 있어도 버그 자체는 고쳐야 한다.
