---
id: function
term: 함수
aliases:
  - Function
  - 서브루틴
  - Subroutine
  - 프로시저
category: lang
tags:
  - 프로그래밍기초
  - 메모리
level: 1
kind: concept
related:
  - scope
  - call-by-value-reference
  - recursion
  - stack-heap-memory
  - calling-convention
  - pointer
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

입력을 받아 일을 하고 결과를 돌려주는, **이름 붙인 코드 묶음**.

## 비유

동전과 버튼(인자)을 넣으면 안에서 무슨 일이 일어나는지 몰라도 음료(반환값)가 나오는 자판기다. 다만 C 함수는 넣은 동전의 **복사본**을 받으므로 원본 지갑은 건드리지 못한다.

## 예시

```c
#include <stdio.h>

int fact(int n) {                    // n: 매개변수(호출마다 새로 생기는 지역 변수)
    if (n <= 1) return 1;            // 기저 조건
    return n * fact(n - 1);
}

void add_one(int x) { x = x + 1; }   // 복사본만 바뀐다
void add_one_p(int *x) { *x = *x + 1; }

int main(void) {
    int a = 3;
    add_one(a);
    printf("%d\n", a);               // 3
    add_one_p(&a);
    printf("%d\n", a);               // 4
    printf("%d\n", fact(4));         // 24
    return 0;
}
```

`fact(4)` 가 실행되는 동안 호출 스택에는 호출마다 스택 프레임(매개변수, 지역 변수, 돌아갈 주소)이 하나씩 쌓인다.

```text
호출(스택이 자란다)                 반환(스택이 줄어든다)
main
└ fact(4)  n=4, 4 * ? 대기         ← 4 * 6 = 24 반환
  └ fact(3)  n=3, 3 * ? 대기       ← 3 * 2 = 6 반환
    └ fact(2)  n=2, 2 * ? 대기     ← 2 * 1 = 2 반환
      └ fact(1)  n=1               ← 1 반환 (기저 조건)
```

프레임이 최대 4개까지 쌓였다가 거꾸로 사라진다. 네 프레임의 `n` 은 이름만 같고 서로 다른 변수다. `add_one` 이 a 를 못 바꾸는 것도 같은 이유로, x 는 `add_one` 의 프레임에 있는 복사본이다. 기저 조건이 없으면 프레임이 끝없이 쌓여 스택 오버플로가 난다. 컴퓨터구조에서는 이 과정을 호출 규약(인자를 어느 레지스터에, 반환 주소를 어디에)으로, 시스템 프로그래밍에서는 프로세스 메모리의 스택 영역으로 다시 배운다.

## 헷갈리기 쉬운 것

- **매개변수 vs 인자**: 매개변수(parameter)는 함수 정의에 적힌 변수 `n`, 인자(argument)는 호출할 때 넘기는 값 `4` 다.
- **선언 vs 정의**: 선언(원형) `int fact(int n);` 은 이름과 타입만 알리고, 정의는 본문까지 갖는다. 선언은 여러 번 해도 되지만 정의는 프로그램 전체에 하나여야 한다.
- **반환 vs 출력**: `return` 은 호출한 쪽에 값을 넘기고, `printf` 는 화면에 찍을 뿐이다. 값을 출력만 하는 함수의 결과는 다른 계산에 쓸 수 없다.
- **지역 변수의 주소 반환**: 함수가 끝나면 프레임이 사라지므로, 지역 변수의 주소를 반환해 쓰면 정의되지 않은 동작이다.
