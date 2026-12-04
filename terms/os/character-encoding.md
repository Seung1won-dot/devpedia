---
id: character-encoding
term: 문자 인코딩
aliases:
  - Character Encoding
  - 문자 부호화
  - ASCII
  - 유니코드
  - UTF-8
category: os
tags:
  - 프로그래밍기초
  - 표준
  - 데이터
level: 1
kind: concept
related:
  - number-system
  - c-string
  - endianness
  - serialization
  - variable-type
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

글자마다 번호를 붙이고 그 번호를 **바이트열**로 바꾸는 규칙.

## 비유

도서관이 책마다 청구기호를 붙이고(번호 매기기), 그 기호를 라벨에 어떤 칸 수로 인쇄할지 따로 정하는 것(바이트로 적기)과 같다. 번호표가 같아도 인쇄 규칙이 다르면 다른 도서관에서는 읽지 못한다.

## 예시

유니코드는 글자에 번호(코드 포인트)를 붙이고, UTF-8 은 그 번호를 1~4바이트로 적는 방법이다.

```text
코드 포인트 범위         UTF-8 바이트 형태                       x 의 개수
U+0000  ~ U+007F      0xxxxxxx                                7
U+0080  ~ U+07FF      110xxxxx 10xxxxxx                       11
U+0800  ~ U+FFFF      1110xxxx 10xxxxxx 10xxxxxx              16
U+10000 ~ U+10FFFF    11110xxx 10xxxxxx 10xxxxxx 10xxxxxx     21

'A'  = U+0041 = 100 0001                → 01000001                      = 41
'가' = U+AC00 = 1010 1100 0000 0000     (3바이트 구간, 16비트를 4+6+6 으로 나눈다)
               1010 | 110000 | 000000  → 11101010 10110000 10000000    = EA B0 80
```

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *s = "A가";                    // 소스 파일은 UTF-8 로 저장
    printf("strlen = %zu\n", strlen(s));
    for (size_t i = 0; i < strlen(s); i++)
        printf("%02X ", (unsigned char)s[i]);
    printf("\n%d %c %c\n", 'A', 'A' + 1, 'a' - 32);
    return 0;
}
```

```text
strlen = 4
41 EA B0 80
65 B A
```

글자는 2개인데 `strlen` 은 4다. C 의 `char` 는 글자가 아니라 바이트이기 때문이다. ASCII 범위(0~127)는 UTF-8 에서도 1바이트로 같은 값이라 영어 텍스트는 두 인코딩에서 똑같이 읽힌다. 같은 '가' 가 EUC-KR 에서는 `B0 A1` 2바이트이므로, 저장한 인코딩과 다른 인코딩으로 읽으면 글자가 깨진다. 네트워크 과목의 HTTP `charset`, 데이터베이스의 문자 집합 설정이 모두 이 약속을 맞추는 자리다.

## 헷갈리기 쉬운 것

- **유니코드 vs UTF-8**: 유니코드는 글자와 번호의 대응표(문자 집합)이고, UTF-8·UTF-16·UTF-32 는 그 번호를 바이트로 적는 방식이다. "유니코드로 저장한다" 는 말은 인코딩을 특정하지 못한다.
- **바이트 수 vs 글자 수**: UTF-8 에서 한글 한 글자는 3바이트다. 바이트 단위로 문자열을 자르면 글자 중간이 잘릴 수 있다.
- **대소문자 변환**: ASCII 에서 'A'(65)와 'a'(97)는 32 차이, 즉 비트 하나 차이다. `'a' - 32` 가 'A' 가 되는 것은 ASCII 배치 덕분이지 C 문법이 아니다.
- **UTF-8 과 바이트 순서**: UTF-8 은 바이트 단위라 엔디언 문제가 없다. 2바이트 이상 단위를 쓰는 UTF-16·UTF-32 에서만 바이트 순서가 문제가 된다.
