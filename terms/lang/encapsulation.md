---
id: encapsulation
term: 캡슐화
aliases:
  - Encapsulation
  - 정보 은닉
  - Information Hiding
  - 은닉화
category: lang
tags:
  - OOP
  - 설계원칙
  - 면접
level: 1
kind: concept
related:
  - oop
  - abstraction
  - class-instance
  - interface-abstract-class
  - coupling-cohesion
  - abstract-data-type
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

데이터와 그것을 다루는 함수를 묶고 **내부를 밖에서 직접 못 건드리게** 가리는 것.

## 비유

은행 창구와 같다. 고객은 금고에 직접 손을 넣지 못하고 창구 직원에게 입금·출금을 요청하며, 직원이 잔액과 규정을 확인한 뒤에만 금고가 바뀐다.

## 예시

```cpp
#include <iostream>
using namespace std;

class Account {
private:
    int balance = 0;                     // 밖에서 직접 못 건드린다
public:
    bool deposit(int amount) {
        if (amount <= 0) return false;   // 규칙 검사는 클래스 안 한 곳에서
        balance += amount;
        return true;
    }
    bool withdraw(int amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }
    int getBalance() const { return balance; }
};

int main() {
    Account acc;
    acc.deposit(1000);
    cout << acc.withdraw(3000) << " " << acc.withdraw(400) << "\n";
    cout << acc.getBalance() << "\n";
    // acc.balance = -500;               // 컴파일 오류: 'balance' is a private member
}
```

```text
0 1
600
```

잔액 1000 에서 3000 출금은 거절(0)되고 400 출금은 성공(1)해 600 이 남는다. `balance` 를 바꾸는 길이 `deposit`·`withdraw` 둘뿐이므로 "잔액은 음수가 될 수 없다" 는 규칙(불변식)이 프로그램 어디에서도 깨지지 않는다. `balance` 가 `public` 이었다면 이 규칙을 지키는 책임이 `Account` 를 쓰는 모든 코드에 흩어진다. 나중에 `int balance` 를 거래 내역 목록으로 바꿔도 공개 함수의 모양이 같으면 바깥 코드는 고칠 필요가 없다. 자료구조의 추상 자료형이 같은 원리이고, 소프트웨어 공학에서는 결합도를 낮추는 수단으로 다시 나온다.

## 헷갈리기 쉬운 것

- **캡슐화 vs 추상화**: 추상화는 "무엇을 보여 줄지" 를 골라 단순한 모델을 만드는 일, 캡슐화는 그 모델 뒤의 구현을 "못 건드리게 막는" 장치다. 추상화가 설계라면 캡슐화는 그것을 강제하는 수단이다.
- **getter/setter 만 붙이면 캡슐화인가**: 모든 필드에 검사 없는 `setBalance(int)` 를 열어 두면 `public` 필드와 다를 바 없다. 필드 단위가 아니라 `withdraw` 처럼 **의미 있는 동작** 단위로 여는 것이 핵심이다.
- **`private` vs `protected`**: `private` 은 그 클래스 안에서만, `protected` 는 자식 클래스까지 접근할 수 있다. C++ 에서 `class` 의 기본은 `private`, `struct` 의 기본은 `public` 이다.
- **접근 제한은 보안 기능이 아니다**: `private` 은 컴파일러가 실수를 막아 주는 장치다. 메모리에는 그대로 있어 포인터나 리플렉션으로 읽을 수 있다.
