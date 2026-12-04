---
id: constructor-destructor
term: 생성자와 소멸자
aliases:
  - Constructor
  - Destructor
  - 생성자
  - 소멸자
  - RAII
category: lang
tags:
  - OOP
  - 메모리관리
  - 면접
level: 2
kind: concept
related:
  - class-instance
  - oop
  - dynamic-memory-allocation
  - garbage-collection
  - inheritance-polymorphism
  - encapsulation
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

객체가 만들어질 때와 사라질 때 **자동으로 호출**되는 특별한 멤버 함수.

## 비유

호텔 체크인과 체크아웃이다. 방에 들어가기 전에 열쇠를 받고 나갈 때 반납하는 절차가 투숙객이 따로 기억하지 않아도 입실·퇴실 시점에 반드시 일어난다.

## 예시

```cpp
#include <iostream>
using namespace std;

class Buffer {
    int *data;
    int id;
public:
    Buffer(int id, int n) : data(new int[n]), id(id) {   // 생성자: 자원 확보
        cout << "생성 " << id << "\n";
    }
    ~Buffer() {                                          // 소멸자: 자원 반납
        delete[] data;
        cout << "소멸 " << id << "\n";
    }
};

int main() {
    Buffer a(1, 10);
    {
        Buffer b(2, 10);
        cout << "블록 끝\n";
    }                        // b 가 범위를 벗어나 소멸
    Buffer *p = new Buffer(3, 10);
    delete p;                // 힙 객체는 delete 할 때 소멸
    cout << "main 끝\n";
}                            // a 소멸
```

```text
생성 1
생성 2
블록 끝
소멸 2
생성 3
소멸 3
main 끝
소멸 1
```

스택에 만든 객체(a, b)는 선언된 블록이 끝날 때 소멸자가 불리고, 같은 블록 안에서는 **만든 순서의 역순**으로 사라진다. 힙에 만든 객체(p)는 `delete` 를 해야만 소멸자가 불린다. `delete p` 를 지우면 "소멸 3" 은 출력되지 않고 배열도 반납되지 않는다. 생성자에서 자원을 얻고 소멸자에서 돌려주게 해 두면 함수가 중간에 `return` 하거나 예외가 나도 반납이 빠지지 않는다. 이 방식을 RAII 라 하고, C++ 의 파일 스트림·스마트 포인터·뮤텍스 잠금 객체가 모두 이 방식으로 만들어져 있다. 상속을 배우면 생성은 부모 → 자식, 소멸은 자식 → 부모 순서라는 규칙이 더해진다.

## 헷갈리기 쉬운 것

- **초기화 vs 대입**: `: data(new int[n]), id(id)` 는 멤버를 그 값으로 **만드는** 것이고, 본문 안의 `id = x;` 는 이미 만들어진 멤버에 대입하는 것이다. `const` 멤버와 참조 멤버는 초기화 리스트로만 값을 줄 수 있다.
- **기본 생성자가 사라지는 경우**: 생성자를 하나도 안 쓰면 컴파일러가 인자 없는 생성자를 만들어 준다. 인자 있는 생성자를 하나라도 쓰면 만들어 주지 않아 `Buffer x;` 는 컴파일 오류가 된다.
- **복사와 소멸자**: 위 `Buffer` 를 `Buffer c = a;` 로 복사하면 기본 복사는 포인터 값만 복사해 두 객체가 같은 배열을 가리키고, 소멸자가 두 번 `delete[]` 한다. 소멸자를 직접 쓰는 클래스는 복사 생성자와 대입 연산자도 직접 정의하거나 금지해야 한다.
- **C++ 소멸자 vs 가비지 컬렉션 언어**: Java·Python 은 객체가 언제 회수될지 정해져 있지 않아 소멸 시점에 맞춘 자원 반납을 믿을 수 없다. 대신 `try-with-resources`, `with` 문으로 닫는다.
