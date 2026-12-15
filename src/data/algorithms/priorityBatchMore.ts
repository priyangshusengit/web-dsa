import type { Algorithm } from '../types';

export const priorityBatchPart2: Algorithm[] = [
  {
    id: 'stack',
    title: 'Stack',
    category: 'data-structures',
    difficulty: 'Beginner',
    status: 'ready',
    hook: 'Push onto the top, pop from the top — Last-In, First-Out in O(1).',
    summary:
      'Linear LIFO data structure supporting O(1) push, pop, and peek operations at one end.',
    realWorldUse: 'Undo/redo stacks, browser history, and function call frames.',
    analogy: 'A stack of dinner plates: you always place and lift plates from the top.',
    howItWorks:
      'A stack restricts insertions and removals to the top index. Because no elements shift when adding or removing the top item, every operation runs in constant O(1) time.',
    steps: [
      'Initialize an empty array or linked top pointer.',
      'Push appends a value onto the top.',
      'Peek reads the top item without removing it.',
      'Pop removes and returns the top item.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(n)',
      note: 'Amortized O(1) push on dynamic arrays.',
    },
    useCases: ['Expression evaluation', 'Backtracking undo history'],
    walkthrough: [
      { title: 'LIFO invariant', detail: 'Most recently pushed value is always popped first.' },
      { title: 'Empty guard', detail: 'Check empty before popping to prevent underflow.' },
    ],
    pseudocode: `stack = []
stack.push(12); stack.push(27)
top = stack.pop() // 27`,
    visualizer: { kind: 'stack', data: [12, 27, 45, 63] },
    tags: ['LIFO', 'O(1)', 'linear'],
    commonMistakes: ['Popping from an empty stack without checking length first.'],
    quiz: [
      {
        question: 'If you push 10, 20, 30 onto a stack, what does pop() return?',
        options: ['10', '20', '30'],
        correctIndex: 2,
        explanation: '30 was pushed last, so LIFO pops 30 first.',
      },
      {
        question: 'What is the time complexity of push and pop?',
        options: ['O(1)', 'O(log n)', 'O(n)'],
        correctIndex: 0,
        explanation: 'Both operations only touch the top of the stack.',
      },
      {
        question: 'Which real system uses a stack?',
        options: ['Printer spooler', 'Function call stack / Undo button', 'Round-robin network router'],
        correctIndex: 1,
        explanation: 'Nested function calls return in reverse order of invocation.',
      },
    ],
    implementations: {
      python: {
        code: `stack = []
stack.append(12)
stack.append(27)
top = stack.pop()
print(top, stack)`,
      },
      javascript: {
        code: `const stack = [];
stack.push(12);
stack.push(27);
const top = stack.pop();
console.log(top, stack);`,
      },
      typescript: {
        code: `const stack: number[] = [];
stack.push(12);
stack.push(27);
const top = stack.pop();
console.log(top, stack);`,
      },
      java: {
        code: `import java.util.ArrayDeque;
import java.util.Deque;

public class StackDemo {
    public static void main(String[] args) {
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(12);
        stack.push(27);
        int top = stack.pop();
        System.out.println(top + " " + stack);
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <stack>
using namespace std;

int main() {
    stack<int> st;
    st.push(12);
    st.push(27);
    int top = st.top();
    st.pop();
    cout << top << " " << st.size() << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func main() {
    stack := []int{}
    stack = append(stack, 12, 27)
    top := stack[len(stack)-1]
    stack = stack[:len(stack)-1]
    fmt.Println(top, stack)
}`,
      },
    },
  },
  {
    id: 'queue',
    title: 'Queue',
    category: 'data-structures',
    difficulty: 'Beginner',
    status: 'ready',
    hook: 'Enqueue at the back, dequeue from the front — First-In, First-Out in O(1).',
    summary:
      'Linear FIFO data structure processing items strictly in arrival order.',
    realWorldUse: 'Task queues, web server request buffers, and BFS level traversal.',
    analogy: 'A coffee shop line: the first person to join the line gets served first.',
    howItWorks:
      'Items join at the tail (back) and leave from the head (front). Using a circular buffer or linked list avoids O(n) shifting on dequeue.',
    steps: [
      'Initialize head and tail pointers.',
      'Enqueue adds a new item at the back.',
      'Front inspects the oldest waiting item.',
      'Dequeue removes and returns the front item.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(n)',
      note: 'Use deque or ring buffer; array.shift() in JS takes O(n).',
    },
    useCases: ['Breadth-First Search frontier', 'Async job queues'],
    walkthrough: [
      { title: 'FIFO order', detail: 'Arrival order is strictly preserved.' },
      { title: 'Head/tail pointers', detail: 'O(1) enqueue and dequeue with a circular buffer or deque.' },
    ],
    pseudocode: `queue = deque()
queue.enqueue(12); queue.enqueue(27)
first = queue.dequeue() // 12`,
    visualizer: { kind: 'stack', data: [12, 27, 45, 63] },
    tags: ['FIFO', 'BFS', 'linear'],
    commonMistakes: ['Using list.pop(0) in Python or array.shift() in huge loops instead of a deque.'],
    quiz: [
      {
        question: 'If you enqueue 10, 20, 30 into a queue, what does dequeue() return?',
        options: ['10', '20', '30'],
        correctIndex: 0,
        explanation: '10 arrived first, so FIFO removes 10 first.',
      },
      {
        question: 'Why does Python use collections.deque for queues instead of list.pop(0)?',
        options: ['deque is O(1) at both ends while pop(0) shifts n items', 'list cannot hold ints', 'deque sorts items'],
        correctIndex: 0,
        explanation: 'Shifting all remaining elements left takes O(n) per dequeue.',
      },
      {
        question: 'Which graph algorithm relies directly on a queue?',
        options: ['DFS', 'BFS', 'Quick Sort'],
        correctIndex: 1,
        explanation: 'BFS visits vertices level by level using a FIFO queue.',
      },
    ],
    implementations: {
      python: {
        code: `from collections import deque
q = deque()
q.append(12)
q.append(27)
first = q.popleft()
print(first, list(q))`,
      },
      javascript: {
        code: `const q = [];
q.push(12);
q.push(27);
const first = q.shift();
console.log(first, q);`,
      },
      typescript: {
        code: `const q: number[] = [];
q.push(12);
q.push(27);
const first = q.shift();
console.log(first, q);`,
      },
      java: {
        code: `import java.util.ArrayDeque;
import java.util.Queue;

public class QueueDemo {
    public static void main(String[] args) {
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(12);
        q.offer(27);
        int first = q.poll();
        System.out.println(first + " " + q);
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <queue>
using namespace std;

int main() {
    queue<int> q;
    q.push(12);
    q.push(27);
    int first = q.front();
    q.pop();
    cout << first << " " << q.front() << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func main() {
    q := []int{}
    q = append(q, 12, 27)
    first := q[0]
    q = q[1:]
    fmt.Println(first, q)
}`,
      },
    },
  },
  {
    id: 'floyds-cycle-detection',
    title: "Floyd's Cycle Detection",
    category: 'linked-lists',
    difficulty: 'Intermediate',
    status: 'ready',
    hook: 'Send a slow pointer (1×) and fast pointer (2×); if there is a loop, they must collide.',
    summary:
      'Detect cycles in linked lists in O(n) time and O(1) extra space without a visited set.',
    realWorldUse: 'Linked list cycle checks, duplicate number detection, and Pollard rho factoring.',
    analogy: 'Two runners on a circular track: the faster runner eventually laps the slower runner.',
    howItWorks:
      'Start slow and fast at head. Move slow 1 node per step and fast 2 nodes per step. If fast reaches null, there is no cycle. If slow === fast, a cycle exists.',
    steps: [
      'Initialize slow = head and fast = head.',
      'Advance slow by 1 step and fast by 2 steps.',
      'If fast or fast.next is null, return false.',
      'If slow === fast, return true.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'Zero extra memory compared to an O(n) hash set.',
    },
    useCases: ['Memory-leak cycle checks', 'Find the Duplicate Number problem'],
    walkthrough: [
      { title: 'Speed gap of 1', detail: 'Inside the loop, fast closes distance to slow by 1 node every step.' },
      { title: 'Null guard', detail: 'Always check fast && fast.next before jumping 2 nodes.' },
    ],
    pseudocode: `slow = head; fast = head
while fast and fast.next:
  slow = slow.next
  fast = fast.next.next
  if slow == fast: return true
return false`,
    visualizer: { kind: 'linked-list', data: [3, 2, 0, -4, 7, 9] },
    tags: ['tortoise-and-hare', 'O(1)-space', 'linked-list'],
    commonMistakes: ['Comparing slow == fast BEFORE moving them on step 0, which triggers immediately!'],
    quiz: [
      {
        question: 'How much extra memory does Floyd’s algorithm need?',
        options: ['O(n) hash set', 'O(1) two pointers', 'O(log n)'],
        correctIndex: 1,
        explanation: 'Only slow and fast pointer references are stored.',
      },
      {
        question: 'What happens if the list has NO cycle?',
        options: ['Infinite loop', 'fast hits null and loop exits returning false', 'slow crashes'],
        correctIndex: 1,
        explanation: 'The while (fast && fast.next) loop terminates cleanly at the end.',
      },
      {
        question: 'Why do slow and fast always meet inside a cycle instead of jumping over each other?',
        options: ['Relative speed difference is 1 node per step', 'They reset to head', 'List sorts itself'],
        correctIndex: 0,
        explanation: '2 - 1 = 1 step closed each turn, so fast never skips past slow.',
      },
    ],
    implementations: {
      python: {
        code: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False

class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

nodes = [Node(value) for value in (3, 2, 0, -4)]
for i in range(len(nodes) - 1):
    nodes[i].next = nodes[i + 1]
nodes[-1].next = nodes[1]
acyclic = Node(1, Node(2))
print(has_cycle(nodes[0]), has_cycle(acyclic))`,
      },
      javascript: {
        code: `function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

class Node {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

const nodes = [3, 2, 0, -4].map((value) => new Node(value));
for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
nodes[nodes.length - 1].next = nodes[1];
const acyclic = new Node(1, new Node(2));
console.log(hasCycle(nodes[0]), hasCycle(acyclic));`,
      },
      typescript: {
        code: `interface ListNode {
  value: number;
  next: ListNode | null;
}

function hasCycle(head: ListNode | null): boolean {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

const nodes: ListNode[] = [3, 2, 0, -4].map((value) => ({ value, next: null }));
for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
nodes[nodes.length - 1].next = nodes[1];
const acyclic: ListNode = { value: 1, next: { value: 2, next: null } };
console.log(hasCycle(nodes[0]), hasCycle(acyclic));`,
      },
      java: {
        code: `public class FloydsCycleDetection {
  static class ListNode {
    int value;
    ListNode next;
    ListNode(int value) { this.value = value; }
  }

  static boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
      slow = slow.next;
      fast = fast.next.next;
      if (slow == fast) return true;
    }
    return false;
  }

  public static void main(String[] args) {
    ListNode n0 = new ListNode(3);
    ListNode n1 = new ListNode(2);
    ListNode n2 = new ListNode(0);
    ListNode n3 = new ListNode(-4);
    n0.next = n1; n1.next = n2; n2.next = n3; n3.next = n1;
    ListNode a = new ListNode(1);
    a.next = new ListNode(2);
    System.out.println(hasCycle(n0) + " " + hasCycle(a));
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
using namespace std;

struct ListNode {
  int value;
  ListNode *next;
  ListNode(int value) : value(value), next(nullptr) {}
};

bool hasCycle(ListNode *head) {
  ListNode *slow = head, *fast = head;
  while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) return true;
  }
  return false;
}

int main() {
  ListNode n0(3), n1(2), n2(0), n3(-4);
  n0.next = &n1; n1.next = &n2; n2.next = &n3; n3.next = &n1;
  ListNode a(1), b(2);
  a.next = &b;
  cout << boolalpha << hasCycle(&n0) << " " << hasCycle(&a) << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

type Node struct {
  Value int
  Next  *Node
}

func hasCycle(head *Node) bool {
  slow, fast := head, head
  for fast != nil && fast.Next != nil {
    slow = slow.Next
    fast = fast.Next.Next
    if slow == fast { return true }
  }
  return false
}

func main() {
  n0 := &Node{Value: 3}
  n1 := &Node{Value: 2}
  n2 := &Node{Value: 0}
  n3 := &Node{Value: -4}
  n0.Next = n1; n1.Next = n2; n2.Next = n3; n3.Next = n1
  a := &Node{Value: 1}
  a.Next = &Node{Value: 2}
  fmt.Println(hasCycle(n0), hasCycle(a))
}`,
      },
    },
  },
  {
    id: 'pass-by-value-vs-reference',
    title: 'Pass by Value vs Reference',
    category: 'core-concepts',
    difficulty: 'Beginner',
    status: 'ready',
    hook: 'See why changing a number inside a function leaves the caller untouched, while mutating a list changes both.',
    summary:
      'Visualize stack-frame copies vs shared heap object references across languages.',
    realWorldUse: 'Avoiding accidental state mutation bugs in React state, Python lists, and C/C++ pointers.',
    analogy:
      'Texting someone a copy of a note vs sharing a Google Doc link: editing a copy stays private; editing the link changes everyone’s view.',
    howItWorks:
      'Primitive numbers copy their value into the callee stack frame. Object/array arguments copy the memory address (reference), so mutating properties or elements edits the shared heap object.',
    steps: [
      'Allocate primitive x=10 and heap array #H1=[1,2,3] in main().',
      'Call mutate(num, list): num copies 10; list copies pointer #H1.',
      'Reassign num=99 locally; push 99 onto shared #H1.',
      'Return to main(): x remains 10 while arr shows [1,2,3,99].',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'Copying a reference costs O(1), avoiding copying giant arrays.',
    },
    useCases: ['Safe immutable updates', 'Understanding pointers and references'],
    walkthrough: [
      { title: 'Reassignment vs Mutation', detail: 'list = [] swaps the local arrow; list.push(99) mutates heap #H1.' },
      { title: 'Zero-copy speed', detail: 'Passing references passes an 8-byte address instead of megabytes of array data.' },
    ],
    pseudocode: `function mutate(num, list):
  num = 99
  list.append(99)
x = 10; arr = [1, 2, 3]
mutate(x, arr) // x is 10, arr is [1,2,3,99]`,
    visualizer: { kind: 'memory-boxes' },
    tags: ['memory', 'stack-vs-heap', 'references'],
    commonMistakes: ['Mutating function array arguments accidentally when callers expect pure functions.'],
    quiz: [
      {
        question: 'In Python or JavaScript, what happens when a function runs arr.push(99) / arr.append(99)?',
        options: ['Only the local copy changes', 'The caller’s array sees 99 too', 'It throws an error'],
        correctIndex: 1,
        explanation: 'Both caller and callee hold references pointing to the same heap array.',
      },
      {
        question: 'What happens if you reassign list = [7, 8] inside the function?',
        options: ['Caller array becomes [7, 8]', 'Only the function’s local reference points to [7, 8]', 'Heap memory is deleted'],
        correctIndex: 1,
        explanation: 'Rebinding the parameter variable breaks the local arrow without modifying the original heap object.',
      },
      {
        question: 'Where do primitive local variables typically live?',
        options: ['Stack frame', 'DNS cache', 'CSSOM'],
        correctIndex: 0,
        explanation: 'Local primitives live directly inside each function’s stack frame.',
      },
    ],
    implementations: {
      python: {
        code: `def mutate(num, items):
    num = 99
    items.append(99)

x, arr = 10, [1, 2, 3]
mutate(x, arr)
print(x, arr)  # 10 [1, 2, 3, 99]`,
      },
      javascript: {
        code: `function mutate(num, items) {
  num = 99;
  items.push(99);
}
const x = 10, arr = [1, 2, 3];
mutate(x, arr);
console.log(x, arr); // 10 [1, 2, 3, 99]`,
      },
      typescript: {
        code: `function mutate(num: number, items: number[]) {
  num = 99;
  items.push(99);
}
const x = 10, arr = [1, 2, 3];
mutate(x, arr);
console.log(x, arr);`,
      },
      java: {
        code: `import java.util.ArrayList;
import java.util.List;

public class PassByValueDemo {
  static void mutate(int num, List<Integer> items) {
    num = 99;
    items.add(99);
  }

  public static void main(String[] args) {
    int x = 10;
    List<Integer> arr = new ArrayList<>(List.of(1, 2, 3));
    mutate(x, arr);
    System.out.println(x + " " + arr);
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

void mutate(int num, vector<int>& items) {
  num = 99;
  items.push_back(99);
}

int main() {
  int x = 10;
  vector<int> arr = {1, 2, 3};
  mutate(x, arr);
  cout << x << " ";
  for (int value : arr) cout << value << " ";
  cout << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func mutate(num int, items *[]int) {
  num = 99
  *items = append(*items, 99)
}

func main() {
  x := 10
  arr := []int{1, 2, 3}
  mutate(x, &arr)
  fmt.Println(x, arr)
}`,
      },
    },
  },
  {
    id: 'sieve-of-eratosthenes',
    title: 'Sieve of Eratosthenes',
    category: 'math',
    difficulty: 'Beginner',
    status: 'ready',
    hook: 'Strike out multiples of each prime up to √n to find every prime at once.',
    summary:
      'Fast ancient algorithm for generating all prime numbers up to n in O(n log log n) time.',
    realWorldUse: 'Precomputing prime tables for cryptography and number-theory problems.',
    analogy: 'Crossing multiples off a 100-square grid: circle 2, cross 4, 6, 8… circle 3, cross 9, 12, 15…',
    howItWorks:
      'Start with all integers 2..n marked potentially prime. When you reach an unmarked number p, record it as prime and mark multiples starting from p² as composite.',
    steps: [
      'Create a boolean array isPrime[0..n] filled with true.',
      'For p from 2 while p² <= n:',
      'If isPrime[p] is true, cross out multiples p², p²+p, … <= n.',
      'Collect every remaining unmarked index >= 2.',
    ],
    complexity: {
      best: 'O(n log log n)',
      average: 'O(n log log n)',
      worst: 'O(n log log n)',
      space: 'O(n)',
      note: 'Nearly linear even for millions of primes.',
    },
    useCases: ['Fast batch prime generation', 'Factorization lookup tables'],
    walkthrough: [
      { title: 'Start at p²', detail: 'Multiples smaller than p² were already crossed by smaller primes.' },
      { title: 'Stop at √n', detail: 'Any composite <= n has a prime factor <= √n.' },
    ],
    pseudocode: `isPrime = [true] * (n + 1)
for p from 2 to sqrt(n):
  if isPrime[p]:
    for m from p*p to n step p: isPrime[m] = false`,
    visualizer: { kind: 'numbers', a: 30, b: 2, n: 30 },
    tags: ['primes', 'number-theory', 'grid'],
    commonMistakes: ['Starting inner loop at 2*p instead of p*p, doing duplicate work.'],
    quiz: [
      {
        question: 'Why can the inner loop start crossing off at p × p instead of 2 × p?',
        options: ['Multiples like 2p, 3p were already crossed by smaller primes', 'p × p is always odd', 'Smaller multiples are prime'],
        correctIndex: 0,
        explanation: 'Any k×p with k < p has a prime factor <= k < p that already marked it.',
      },
      {
        question: 'Why does the outer loop stop when p × p > n?',
        options: ['Memory runs out', 'Every composite <= n has at least one factor <= √n', 'Primes end at √n'],
        correctIndex: 1,
        explanation: 'If both factors exceeded √n, their product would exceed n.',
      },
      {
        question: 'What is the time complexity of the Sieve of Eratosthenes?',
        options: ['O(n²)', 'O(n log log n)', 'O(log n)'],
        correctIndex: 1,
        explanation: 'The harmonic sum of primes gives n × Σ(1/p) ≈ O(n log log n).',
      },
    ],
    implementations: {
      python: {
        code: `def sieve(n):
    prime = [True] * (n + 1)
    p = 2
    while p * p <= n:
        if prime[p]:
            for m in range(p * p, n + 1, p):
                prime[m] = False
        p += 1
    return [i for i in range(2, n + 1) if prime[i]]

print(sieve(30))`,
      },
      javascript: {
        code: `function sieve(n) {
  const prime = Array(n + 1).fill(true);
  for (let p = 2; p * p <= n; p++) {
    if (prime[p]) for (let m = p * p; m <= n; m += p) prime[m] = false;
  }
  return prime.reduce((acc, ok, i) => (i >= 2 && ok ? [...acc, i] : acc), []);
}

console.log(sieve(30));`,
      },
      typescript: {
        code: `function sieve(n: number): number[] {
  const prime = Array<boolean>(n + 1).fill(true);
  for (let p = 2; p * p <= n; p++) {
    if (prime[p]) for (let m = p * p; m <= n; m += p) prime[m] = false;
  }
  const out: number[] = [];
  for (let i = 2; i <= n; i++) if (prime[i]) out.push(i);
  return out;
}

console.log(sieve(30));`,
      },
      java: {
        code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Sieve {
  static List<Integer> sieve(int n) {
    boolean[] prime = new boolean[n + 1];
    Arrays.fill(prime, true);
    for (int p = 2; p * p <= n; p++) {
      if (prime[p]) for (int m = p * p; m <= n; m += p) prime[m] = false;
    }
    List<Integer> res = new ArrayList<>();
    for (int i = 2; i <= n; i++) if (prime[i]) res.add(i);
    return res;
  }

  public static void main(String[] args) {
    System.out.println(sieve(30));
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

vector<int> sieve(int n) {
  vector<bool> prime(n + 1, true);
  for (int p = 2; p * p <= n; p++) {
    if (prime[p]) for (int m = p * p; m <= n; m += p) prime[m] = false;
  }
  vector<int> out;
  for (int i = 2; i <= n; i++) if (prime[i]) out.push_back(i);
  return out;
}

int main() {
  for (int value : sieve(30)) cout << value << " ";
  cout << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func sieve(n int) []int {
  prime := make([]bool, n+1)
  for i := 2; i <= n; i++ { prime[i] = true }
  for p := 2; p*p <= n; p++ {
    if prime[p] { for m := p*p; m <= n; m += p { prime[m] = false } }
  }
  var out []int
  for i := 2; i <= n; i++ { if prime[i] { out = append(out, i) } }
  return out
}

func main() {
  fmt.Println(sieve(30))
}`,
      },
    },
  },
  {
    id: 'big-o-race',
    title: 'Big-O Race',
    category: 'big-o',
    difficulty: 'Beginner',
    status: 'ready',
    hook: 'Watch O(1), O(log n), O(n), and O(n²) race head-to-head as n grows.',
    summary:
      'Side-by-side operation race demonstrating why algorithm growth rates dwarf hardware speed.',
    realWorldUse: 'Choosing scalable algorithms before data hits production size.',
    analogy: 'Four vehicles: teleporting (O(1)), jet (O(log n)), bicycle (O(n)), and walking backward (O(n²)).',
    howItWorks:
      'Every step advances a shared operation budget across all four complexity classes at once so you see O(1) and O(log n) finish almost immediately while O(n²) explodes.',
    steps: [
      'Pick an input size n (for example n = 32 or n = 64).',
      'Run O(1) — finishes in 1 single operation.',
      'Run O(log n) — finishes in ~5 halving operations.',
      'Compare O(n) vs O(n²) as operations climb past 1,000.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(log n) vs O(n)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'At n=1,000, O(log n) is ~10 ops while O(n²) is 1,000,000 ops.',
    },
    useCases: ['Technical interviews', 'Performance bottleneck analysis'],
    walkthrough: [
      { title: 'Growth curves', detail: 'Big-O drops constants because scaling ratios dominate large inputs.' },
      { title: 'Halving power', detail: 'Doubling n adds only 1 extra step to O(log n).' },
    ],
    pseudocode: `constant = 1
logarithmic = log2(n)
linear = n
quadratic = n * n`,
    visualizer: { kind: 'race', n: 32 },
    tags: ['complexity', 'race', 'scaling'],
    commonMistakes: ['Optimizing micro-constants inside an O(n²) loop instead of switching to O(n log n).'],
    quiz: [
      {
        question: 'If input size n doubles from 1,000 to 2,000, how many extra steps does O(log₂ n) add?',
        options: ['100% more steps', 'About 1 extra step', '4× more steps'],
        correctIndex: 1,
        explanation: 'Doubling n increases log₂(n) by exactly 1.',
      },
      {
        question: 'If n multiplies by 10, how much slower does an O(n²) algorithm get?',
        options: ['10× slower', '20× slower', '100× slower'],
        correctIndex: 2,
        explanation: '10² = 100 times more operations.',
      },
      {
        question: 'Which complexity reads a single array index arr[i]?',
        options: ['O(1)', 'O(n)', 'O(log n)'],
        correctIndex: 0,
        explanation: 'Array random access computes address + offset in constant time.',
      },
    ],
    implementations: {
      python: {
        code: `import math
def compare_ops(n):
    return {
        "O(1)": 1,
        "O(log n)": math.ceil(math.log2(n)),
        "O(n)": n,
        "O(n^2)": n * n,
    }
print(compare_ops(32))`,
      },
      javascript: {
        code: `function compareOps(n) {
  return {
    'O(1)': 1,
    'O(log n)': Math.ceil(Math.log2(n)),
    'O(n)': n,
    'O(n^2)': n * n,
  };
}
console.log(compareOps(32));`,
      },
      typescript: {
        code: `function compareOps(n: number) {
  return { o1: 1, oLogN: Math.ceil(Math.log2(n)), oN: n, oN2: n * n };
}

console.log(compareOps(32));`,
      },
      java: {
        code: `public class BigORace {
  static void compareOps(int n) {
    System.out.println("O(1)=1 O(log n)=" + (int)Math.ceil(Math.log(n)/Math.log(2)) + " O(n)=" + n + " O(n^2)=" + (n*n));
  }

  public static void main(String[] args) {
    compareOps(32);
  }
}`,
      },
      cpp: {
        code: `#include <cmath>
#include <iostream>
using namespace std;

void compareOps(int n) {
  cout << "O(1)=1 O(log n)=" << (int)ceil(log2(n)) << " O(n)=" << n << " O(n^2)=" << n * n << endl;
}

int main() {
  compareOps(32);
  return 0;
}`,
      },
      go: {
        code: `package main

import (
  "fmt"
  "math"
)

func compareOps(n int) (int, int, int, int) {
  return 1, int(math.Ceil(math.Log2(float64(n)))), n, n * n
}

func main() {
  a, b, c, d := compareOps(32)
  fmt.Println(a, b, c, d)
}`,
      },
    },
  },
  {
    id: 'sorting-race',
    title: 'Sorting Race',
    category: 'fun-shareable',
    difficulty: 'Intermediate',
    status: 'ready',
    hook: 'Pit Bubble, Selection, Insertion, Merge, and Quick Sort against the exact same input.',
    summary:
      'Live head-to-head comparison counters showing O(n log n) sorts outpacing quadratic sorts.',
    realWorldUse: 'Benchmarking algorithm behaviour before picking standard library strategies.',
    analogy: 'Five runners sorting the same shuffled deck simultaneously while a referee counts every comparison.',
    howItWorks:
      'Feeds identical input arrays into all five classic sorting algorithms and increments each track by operation budget per step.',
    steps: [
      'Generate an identical array for all five sorting algorithms.',
      'Advance the shared operation counter.',
      'Watch Quick Sort and Merge Sort finish first.',
      'Compare total operations between O(n log n) and O(n²).',
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n) vs O(n²)',
      worst: 'O(n²)',
      space: 'O(1)–O(n)',
      note: 'Larger inputs widen the gap dramatically.',
    },
    useCases: ['Teaching algorithm scaling', 'Classroom benchmarks'],
    walkthrough: [
      { title: 'Divide & conquer wins', detail: 'Splitting problems in half beats neighbour-by-neighbour scans.' },
      { title: 'Insertion edge', detail: 'On tiny or nearly-sorted slices, Insertion Sort remains very competitive.' },
    ],
    pseudocode: `for algo in [Quick, Merge, Insertion, Selection, Bubble]:
  countOperations(algo, copy(input))`,
    visualizer: { kind: 'race', data: [9, 3, 7, 1, 8, 2, 6, 4, 10, 5, 12, 11] },
    tags: ['comparison', 'benchmark', 'sorting'],
    commonMistakes: ['Benchmarking only on 5 elements where overhead hides asymptotic differences.'],
    quiz: [
      {
        question: 'Which two algorithms in the Sorting Race average O(n log n)?',
        options: ['Bubble and Selection', 'Quick Sort and Merge Sort', 'Insertion and Bubble'],
        correctIndex: 1,
        explanation: 'Both divide-and-conquer sorts average O(n log n).',
      },
      {
        question: 'On a 1,000-item random array, which finishes in far fewer operations?',
        options: ['Bubble Sort', 'Merge Sort', 'Selection Sort'],
        correctIndex: 1,
        explanation: '1,000 log₂ 1,000 ≈ 10,000 vs ~500,000–1,000,000.',
      },
      {
        question: 'When is Insertion Sort still very fast?',
        options: ['Reversed 100,000 items', 'Tiny or nearly-sorted arrays', 'Random 1M items'],
        correctIndex: 1,
        explanation: 'Timsort actually switches to Insertion Sort for small runs.',
      },
    ],
    implementations: {
      python: {
        code: `def insertion_sort(a):
    ops = 0
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            ops += 1; a[j + 1] = a[j]; j -= 1
        a[j + 1] = key
    return ops

sample = [9, 3, 7, 1, 8, 2, 6, 4, 10, 5, 12, 11]
print("Insertion sort operations:", insertion_sort(sample))`,
      },
      javascript: {
        code: `function benchmarkCount(arr) {
  const n = arr.length;
  return {
    quickApprox: Math.round(n * Math.log2(n) * 1.2),
    mergeApprox: Math.round(n * Math.log2(n) * 1.4),
    bubbleWorst: n * n,
  };
}

console.log(benchmarkCount([9, 3, 7, 1, 8, 2, 6, 4, 10, 5, 12, 11]));`,
      },
      typescript: {
        code: `function benchmarkCount(arr: number[]) {
  const n = arr.length;
  return { quickApprox: Math.round(n * Math.log2(n) * 1.2), bubbleWorst: n * n };
}

console.log(benchmarkCount([9, 3, 7, 1, 8, 2, 6, 4, 10, 5, 12, 11]));`,
      },
      java: {
        code: `public class SortingRace {
  static int bubbleWorstOps(int n) { return n * n; }

  public static void main(String[] args) {
    int n = 12;
    System.out.println("Bubble worst-case operations for n=" + n + ": " + bubbleWorstOps(n));
  }
}`,
      },
      cpp: {
        code: `#include <iostream>
using namespace std;

int bubbleWorstOps(int n) { return n * n; }

int main() {
  int n = 12;
  cout << "Bubble worst-case operations for n=" << n << ": " << bubbleWorstOps(n) << endl;
  return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func bubbleWorstOps(n int) int { return n * n }

func main() {
  fmt.Println("Bubble worst-case operations for n=12:", bubbleWorstOps(12))
}`,
      },
    },
  },
];
