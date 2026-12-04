---
id: tree-traversal
term: 트리 순회
aliases:
  - Tree Traversal
  - 전위 순회
  - 중위 순회
  - 후위 순회
  - 레벨 순회
category: algo
tags:
  - 트리
  - 탐색
  - 면접
  - 코딩테스트
level: 2
kind: concept
related:
  - tree
  - binary-search-tree
  - bfs-dfs
  - recursion
  - stack-queue
  - ast
status: review
created: 2026-12-04
updated: 2026-12-04
---

## 한 줄 정의

나무 모양 자료구조의 모든 노드를 **정해진 순서로 한 번씩** 방문하는 방법.

## 비유

조직도를 보고 전 직원에게 한 번씩 인사하는 순서를 정하는 일이다. 팀장에게 먼저 인사하고 팀원에게 갈지, 팀원을 다 돌고 팀장에게 갈지, 직급이 높은 층부터 가로로 돌지에 따라 순서가 달라진다.

## 예시

```text
        A
       / \
      B   C
     / \   \
    D   E   F
       /
      G

전위 (루트 → 왼쪽 → 오른쪽)    A B D E G C F
중위 (왼쪽 → 루트 → 오른쪽)    D B G E A C F
후위 (왼쪽 → 오른쪽 → 루트)    D G E B F C A
레벨 (위에서 아래, 왼쪽부터)    A B C D E F G
```

```c
#include <stdio.h>

typedef struct Node { char key; struct Node *left, *right; } Node;

void inorder(Node *n) {
    if (!n) return;
    inorder(n->left);                // 왼쪽 서브트리를 전부 끝낸 뒤
    printf("%c ", n->key);           // 자기 자신 (이 줄의 위치만 옮기면 전위·후위)
    inorder(n->right);
}

void levelorder(Node *root) {        // 재귀 대신 큐를 쓴다
    Node *queue[16]; int head = 0, tail = 0;
    queue[tail++] = root;
    while (head < tail) {
        Node *n = queue[head++];
        printf("%c ", n->key);
        if (n->left)  queue[tail++] = n->left;
        if (n->right) queue[tail++] = n->right;
    }
}

int main(void) {
    Node g = {'G'}, d = {'D'}, e = {'E', &g}, f = {'F'};
    Node b = {'B', &d, &e}, c = {'C', NULL, &f}, a = {'A', &b, &c};
    inorder(&a);    printf("\n");    // D B G E A C F
    levelorder(&a); printf("\n");    // A B C D E F G
    return 0;
}
```

중위 순회를 손으로 따라가면: A 의 왼쪽 서브트리(B)로 내려가고, B 의 왼쪽 D 를 출력, B 출력, B 의 오른쪽 E 로 가서 E 의 왼쪽 G 출력, E 출력, 그다음에야 A 를 출력한다. 전위·중위·후위는 깊이 우선 탐색(스택 또는 재귀), 레벨 순회는 너비 우선 탐색(큐)이다. 모두 노드를 한 번씩 방문하므로 O(n) 이다. 이진 탐색 트리를 중위 순회하면 키가 오름차순으로 나오고, 후위 순회는 자식을 먼저 처리해야 하는 일(수식 트리 계산, 트리 메모리 해제)에 쓴다. 컴파일러는 구문 트리를 순회하며 코드를 생성한다.

## 헷갈리기 쉬운 것

- **전·중·후의 기준은 루트의 위치**: 세 방법 모두 왼쪽 서브트리가 오른쪽보다 먼저다. 달라지는 것은 루트를 언제 방문하느냐뿐이다.
- **순회 결과로 트리 복원하기**: 전위 + 중위, 또는 후위 + 중위가 있으면 이진 트리가 하나로 정해진다(키가 모두 다를 때). 전위 + 후위만으로는 정해지지 않는다. 자식이 하나인 노드가 왼쪽 자식인지 오른쪽 자식인지 구별할 수 없기 때문이다.
- **중위 순회는 이진 트리에서만**: 자식이 셋 이상인 일반 트리에서는 "가운데" 가 정해지지 않아 전위·후위·레벨 순회만 쓴다.
- **재귀 깊이**: 재귀 순회는 트리 높이만큼 호출 스택을 쓴다. 한쪽으로 치우친 트리는 높이가 n 이라 노드가 많으면 스택 오버플로가 날 수 있다.
