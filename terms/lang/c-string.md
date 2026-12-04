---
id: c-string
term: C 문자열
aliases:
  - C String
  - Null-terminated String
  - 널 종료 문자열
  - 문자 배열
category: lang
tags:
  - 프로그래밍기초
  - 메모리
  - 흔한실수
level: 1
kind: concept
related:
  - pointer
  - array
  - character-encoding
  - buffer-overflow
  - dynamic-memory-allocation
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

글자를 차례로 놓고 **끝에 값 0 인 바이트**를 두어 끝을 표시한 char 배열.

## 비유

길이를 적어 두지 않고 마지막 칸 뒤에 "여기까지" 팻말을 세운 기차다. 몇 량인지 알려면 팻말이 나올 때까지 처음부터 세어야 하고, 팻말이 없으면 남의 선로까지 계속 세어 나간다.

## 예시

```c
#include <stdio.h>
#include <string.h>

size_t my_strlen(const char *s) {
    size_t n = 0;
    while (s[n] != '\0') n++;        // 널 문자를 만날 때까지 센다
    return n;
}

int main(void) {
    char s[] = "cat";                // {'c','a','t','\0'} 로 4바이트
    printf("%zu %zu %zu\n", sizeof(s), strlen(s), my_strlen(s));
    s[1] = '\0';                     // 중간에 널을 넣으면 거기서 끝난다
    printf("[%s] %zu %zu\n", s, sizeof(s), strlen(s));

    char a[8] = "ab";
    strcat(a, "cd");                 // a 의 널 위치부터 덮어 쓰고 새 널을 붙인다
    printf("%s %d\n", a, strcmp(a, "abcd"));
    printf("%d\n", strcmp("apple", "banana") < 0);
    return 0;
}
```

```text
4 3 3
[c] 4 1
abcd 0
1
```

메모리에는 이렇게 놓인다.

```text
s:  'c'  'a'  't'  '\0'          sizeof = 4 (배열 전체), strlen = 3 (널 앞까지)
    'c'  '\0' 't'  '\0'          s[1] = '\0' 뒤: 배열 크기는 그대로 4, 길이는 1
```

`strlen` 은 길이를 어디서 읽어 오는 것이 아니라 매번 처음부터 세므로 O(n) 이다. 반복문 조건에 `i < strlen(s)` 를 쓰면 전체가 O(n²) 이 된다. `char a[4]` 에 "abcd" 를 `strcpy` 하면 널까지 5바이트가 쓰여 배열 밖 1바이트를 덮는다. 이것이 보안 과목에서 다루는 버퍼 오버플로의 가장 흔한 형태이고, 시스템 프로그래밍에서 `strncpy`·`snprintf` 처럼 크기를 받는 함수를 쓰는 이유다.

## 헷갈리기 쉬운 것

- **`sizeof` vs `strlen`**: `sizeof` 는 배열이 차지한 바이트 수(널 포함, 컴파일 때 결정), `strlen` 은 널 앞까지의 글자 수(실행 때 계산)다. 필요한 버퍼 크기는 항상 `strlen + 1` 이다.
- **`char s[] = "cat"` vs `char *p = "cat"`**: 앞은 배열에 복사본을 만들어 수정할 수 있다. 뒤는 문자열 리터럴을 가리키는 포인터라 `p[0] = 'b'` 는 정의되지 않은 동작이다.
- **`==` vs `strcmp`**: `a == "abcd"` 는 내용이 아니라 **주소**를 비교한다. 내용 비교는 `strcmp(a, b) == 0` 이다. `strcmp` 는 같을 때 0 을 반환하므로 `if (strcmp(a, b))` 는 "다르면" 이라는 뜻이다.
- **`'a'` vs `"a"`**: 작은따옴표는 정수 값 하나(97), 큰따옴표는 'a' 와 널로 이루어진 2바이트 배열이다.
