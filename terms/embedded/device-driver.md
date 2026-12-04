---
id: device-driver
term: 디바이스 드라이버
aliases:
  - Device Driver
  - 장치 드라이버
  - 장치 구동기
  - 커널 모듈
category: embedded
tags:
  - 펌웨어
  - 리눅스
  - 시스템프로그래밍
level: 2
kind: concept
related:
  - kernel
  - system-call
  - memory-mapped-io
  - interrupt
  - file-descriptor
  - kernel-user-mode
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

특정 하드웨어의 레지스터 조작을 감추고 **운영체제가 정한 공통 인터페이스**로 내보이는 소프트웨어.

## 비유

각 나라 콘센트에 맞춰 끼우는 여행용 어댑터다. 노트북(응용 프로그램)은 늘 같은 플러그를 쓰고, 벽 쪽 모양이 나라마다 다른 것은 어댑터가 맡는다.

## 예시

리눅스에서 문자 장치 드라이버는 "이 장치에 `read` 가 오면 이 함수를 불러라"라는 함수 포인터 표(`file_operations`)를 커널에 등록하는 것이 뼈대다. `/dev/hello` 를 읽으면 문자열을 돌려주는 최소 모듈이다.

```c
#include <linux/module.h>
#include <linux/miscdevice.h>
#include <linux/fs.h>

static ssize_t hello_read(struct file *f, char __user *buf, size_t len, loff_t *off)
{
    static const char msg[] = "hello\n";
    /* 커널 버퍼 → 사용자 버퍼로 복사하고 읽은 위치(*off)를 옮긴다 */
    return simple_read_from_buffer(buf, len, off, msg, sizeof(msg) - 1);
}

static const struct file_operations hello_fops = {
    .owner = THIS_MODULE,
    .read  = hello_read,
};

static struct miscdevice hello_dev = {
    .minor = MISC_DYNAMIC_MINOR,
    .name  = "hello",              /* /dev/hello 가 생긴다 */
    .fops  = &hello_fops,
};

module_misc_device(hello_dev);     /* 적재 시 등록, 제거 시 해제 */
MODULE_LICENSE("GPL");
```

```text
응용 프로그램   cat /dev/hello          → read(fd, buf, n) 시스템 콜
커널 VFS        fd 가 가리키는 장치의 file_operations 에서 .read 를 찾는다
드라이버        hello_read() 실행       → 실제 장치라면 여기서 레지스터를 읽는다
```

이 모듈은 리눅스 커널 헤더가 있는 환경에서 빌드해야 하며 여기서는 실행해 확인하지 못했다.

응용 프로그램은 장치가 무엇이든 `open`/`read`/`write`/`ioctl` 만 쓴다. UART 칩이 바뀌면 드라이버만 바꾸고 응용 코드는 그대로 둔다. 실제 드라이버는 `hello_read` 자리에서 MMIO 로 레지스터를 읽고, 데이터가 아직 없으면 프로세스를 재운 뒤 인터럽트 핸들러에서 깨운다. 운영체제의 입출력 시스템 단원과 임베디드 리눅스 실습에서 다룬다.

## 헷갈리기 쉬운 것

- **드라이버 vs 펌웨어**: 펌웨어는 장치 **안**의 칩에서 도는 프로그램이고, 드라이버는 **호스트 OS 쪽**에서 그 장치와 대화하는 프로그램이다. 무선랜 카드는 둘 다 필요하다.
- **커널 공간에서 돈다**: 리눅스 드라이버는 커널 모드로 실행된다. 널 포인터 하나가 프로세스 하나가 아니라 시스템 전체를 멈춘다. 사용자 포인터를 직접 역참조하지 않고 `copy_to_user` 계열을 쓰는 것도 그래서다.
- **문자 장치 vs 블록 장치**: 문자 장치는 바이트 흐름으로 순서대로 읽고 쓴다(UART, 센서). 블록 장치는 고정 크기 블록을 임의 위치에서 읽고 쓰며 커널의 버퍼 캐시를 거친다(SSD, SD 카드).
- **OS 없는 MCU 의 드라이버**: 커널이 없으므로 `uart_init()`, `uart_write()` 같은 함수 묶음이 드라이버다. 등록 절차는 없지만 "레지스터를 감추고 일정한 함수로 내보인다"는 역할은 같다.
