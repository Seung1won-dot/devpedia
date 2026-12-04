---
id: file-io
term: 파일 입출력
aliases:
  - File I/O
  - 파일 I/O
  - 파일 스트림
  - File Stream
  - fopen
category: lang
tags:
  - 프로그래밍기초
  - 파일시스템
  - 시스템프로그래밍
level: 1
kind: concept
related:
  - file-descriptor
  - file-system
  - system-call
  - pipe-redirection
  - c-string
  - serialization
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

프로그램이 **디스크에 저장된 데이터**를 열어 읽고 쓰고 닫는 일.

## 비유

공책을 펴고(열기), 책갈피가 있는 곳부터 읽거나 쓰고(읽기·쓰기), 덮는(닫기) 일이다. 읽거나 쓸 때마다 책갈피(파일 위치)가 그만큼 뒤로 움직인다.

## 예시

```c
#include <stdio.h>

int main(void) {
    FILE *fp = fopen("score.txt", "w");      // 쓰기 모드: 없으면 만들고 있으면 비운다
    if (fp == NULL) { perror("fopen"); return 1; }
    fprintf(fp, "kim 90\nlee 75\npark 82\n");
    fclose(fp);                              // 버퍼에 남은 내용을 디스크에 쓴다

    fp = fopen("score.txt", "r");
    if (fp == NULL) { perror("fopen"); return 1; }
    char name[16];
    int score, sum = 0, n = 0;
    while (fscanf(fp, "%15s %d", name, &score) == 2) {   // 두 항목을 다 읽은 동안
        sum += score;
        n++;
    }
    fclose(fp);
    printf("%d명 평균 %.1f\n", n, (double)sum / n);
    return 0;
}
```

```text
3명 평균 82.3
```

검산: (90 + 75 + 82) ÷ 3 = 247 ÷ 3 = 82.33…

| 모드 | 파일이 없으면 | 파일이 있으면 | 시작 위치 |
| :-- | :-- | :-- | :-- |
| `"r"` | 실패(NULL) | 그대로 읽기 | 처음 |
| `"w"` | 새로 만듦 | **내용을 지움** | 처음 |
| `"a"` | 새로 만듦 | 그대로 유지 | 끝(덧붙이기) |

`fprintf` 가 호출될 때마다 디스크에 쓰는 것은 아니다. `FILE` 구조체 안의 버퍼에 모았다가 버퍼가 차거나 `fclose`·`fflush` 를 할 때 한꺼번에 쓴다. 그래서 `fclose` 없이 프로그램이 비정상 종료하면 파일이 비어 있을 수 있다. 시스템 프로그래밍에서는 `FILE *` 아래에 있는 파일 디스크립터와 `open`·`read`·`write` 시스템 콜을 직접 다루고, 운영체제에서는 그 아래의 파일 시스템과 inode 를 배운다.

## 헷갈리기 쉬운 것

- **`while (!feof(fp))`**: `feof` 는 읽기를 시도해 **실패한 뒤에야** 참이 된다. 이 조건으로 돌리면 마지막 줄이 한 번 더 처리된다. 위 코드처럼 읽기 함수의 반환값으로 끝을 판단한다.
- **텍스트 모드 vs 이진 모드**: `fprintf(fp, "%d", 90)` 은 글자 '9', '0' 2바이트를 쓰고, `fwrite(&x, sizeof x, 1, fp)` 는 `int` 의 메모리 내용 4바이트를 그대로 쓴다. 이진 파일은 바이트 순서와 구조체 패딩이 다른 환경에서 그대로 읽히지 않는다.
- **`FILE *` vs 파일 디스크립터**: `FILE *` 는 C 표준 라이브러리가 버퍼를 붙여 만든 스트림이고, 파일 디스크립터는 운영체제가 주는 정수 번호다. `fopen` 은 내부에서 `open` 을 호출한다.
- **`"w"` 로 열기만 해도 내용이 사라진다**: 기존 파일에 덧붙이려면 `"a"`, 읽으면서 고치려면 `"r+"` 를 쓴다.
