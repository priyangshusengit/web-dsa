import type { Algorithm } from '../types';

export const recursionAlgorithms: Algorithm[] = [
  {
    id: 'fibonacci',
    title: 'Fibonacci Sequence',
    category: 'recursion',
    difficulty: 'Beginner',
    summary:
      'Each Fibonacci number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8… The recursive definition mirrors the maths almost word for word.',
    analogy:
      'Think of a family tree. Every new generation is built from the two generations before it. A rabbit pair counts the same way: this month’s total is last month’s total plus the month before.',
    howItWorks:
      'The Fibonacci function has two base cases: fib(0) is 0 and fib(1) is 1. For any larger n it calls itself twice, once with n - 1 and once with n - 2, then adds the results. The calls form a tree. Many subproblems repeat, which is why the naive version is exponential; caching those results brings it down to linear time.',
    steps: [
      'If n is 0 or 1, return n — these are the base cases.',
      'Otherwise call fibonacci(n - 1).',
      'Then call fibonacci(n - 2).',
      'Add the two returned values.',
      'Return the sum to the caller.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(2ⁿ)',
      worst: 'O(2ⁿ)',
      space: 'O(n)',
      note: 'Naive recursion recalculates the same values many times. With memoisation or iteration, time becomes O(n). The recursion depth — and therefore stack space — is O(n).',
    },
    useCases: [
      'Teaching recursion, call stacks, and overlapping subproblems',
      'Introducing dynamic programming and memoisation',
      'Modelling growth patterns in nature and finance',
    ],
    walkthrough: [
      {
        title: 'Base cases stop the descent',
        detail:
          'Without base cases, the function would call itself forever. n <= 1 returns immediately, which makes every branch eventually finish.',
      },
      {
        title: 'Two smaller subproblems',
        detail:
          'fib(n) depends on fib(n - 1) and fib(n - 2). Each call is a smaller version of the same question, which is the heart of recursion.',
      },
      {
        title: 'The call stack adds the results',
        detail:
          'While the left branch is running, its parent frame waits on the stack. When results come back, the frames add them and return upward.',
      },
      {
        title: 'Why it is slow',
        detail:
          'fib(n - 2) is computed again inside the fib(n - 1) branch. That repeated work grows exponentially. A cache or an iterative loop removes it.',
      },
    ],
    pseudocode: `function fibonacci(n)
  if n ≤ 1 then
    return n
  left ← fibonacci(n - 1)
  right ← fibonacci(n - 2)
  return left + right`,
    visualizer: { kind: 'recursion', n: 5 },
    tags: ['recursion', 'memoisation', 'dynamic-programming', 'tree'],
    implementations: {
      python: {
        code: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print(fibonacci(6))`,
        notes: [
          { line: 2, text: 'Base case: fib(0) is 0 and fib(1) is 1.' },
          { line: 4, text: 'Two recursive calls, then add their results.' },
          { line: 6, text: 'This prints 8. Try tracing the call tree by hand.' },
        ],
      },
      c: {
        code: `#include <stdio.h>

int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main(void) {
    printf("%d\\n", fibonacci(6));
    return 0;
}`,
        notes: [
          { line: 4, text: 'Base cases return 0 or 1 directly.' },
          { line: 5, text: 'This simple version recomputes values many times.' },
        ],
      },
      javascript: {
        code: `function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(6));`,
        notes: [
          { line: 2, text: 'Every recursive function needs a base case.' },
          { line: 3, text: 'The two calls branch into a tree of subproblems.' },
        ],
      },
      typescript: {
        code: `function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(6));`,
      },
      java: {
        code: `public class Fibonacci {
    public static long fibonacci(int n) {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(fibonacci(6));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
using namespace std;

long long fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
    cout << fibonacci(6) << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func fibonacci(n int) int {
	if n <= 1 {
		return n
	}
	return fibonacci(n-1) + fibonacci(n-2)
}

func main() {
	fmt.Println(fibonacci(6))
}`,
      },
    },
  },
  {
    id: 'factorial',
    title: 'Factorial',
    category: 'recursion',
    difficulty: 'Beginner',
    summary:
      'The factorial of n is n × (n - 1) × … × 1. Its definition is naturally recursive and is the classic first recursion example.',
    analogy:
      'Imagine arranging books on a shelf. There are n choices for the first slot. After placing it, you have n - 1 books left and need to arrange those. Factorial counts all the possible arrangements.',
    howItWorks:
      'Factorial has one base case: 0! and 1! both equal 1. For n greater than 1, the answer is n multiplied by the factorial of n - 1. The calls descend until they hit 1, then the multiplications happen on the way back up the stack.',
    steps: [
      'Check the base case: if n is 0 or 1, return 1.',
      'Otherwise, calculate factorial(n - 1).',
      'Multiply the result by n.',
      'Return the product to the caller.',
      'The stack unwinds, multiplying as it goes.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      note: 'There are n calls, one per level. The recursion stack therefore uses O(n) space. Very large n overflows fixed-size integers quickly; use a big-integer type if needed.',
    },
    useCases: [
      'Counting permutations and combinations',
      'Probability and statistics calculations',
      'Teaching the call stack and stack unwinding',
    ],
    walkthrough: [
      {
        title: 'Base case',
        detail:
          '0! and 1! are both 1 by definition. Returning 1 stops the recursion at the bottom.',
      },
      {
        title: 'Recursive step',
        detail:
          'n! = n × (n - 1)!. The function asks a smaller question and trusts the answer.',
      },
      {
        title: 'Unwinding',
        detail:
          'Once factorial(1) returns 1, each waiting frame multiplies its own n and passes the product upward: 1 → 2 → 6 → 24 → 120.',
      },
    ],
    pseudocode: `function factorial(n)
  if n ≤ 1 then
    return 1
  return n × factorial(n - 1)`,
    visualizer: { kind: 'recursion', n: 5 },
    tags: ['recursion', 'math', 'call-stack'],
    implementations: {
      python: {
        code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))`,
        notes: [
          { line: 2, text: 'Base case: stop when n reaches 1.' },
          { line: 4, text: 'Multiply n by the result of the smaller subproblem.' },
        ],
      },
      c: {
        code: `#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main(void) {
    printf("%lld\\n", factorial(5));
    return 0;
}`,
        notes: [
          { line: 4, text: 'Base case stops the recursion.' },
          { line: 5, text: 'Each call waits for the result of a smaller call.' },
        ],
      },
      javascript: {
        code: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

console.log(factorial(5));`,
        notes: [
          { line: 2, text: '0! and 1! both equal 1.' },
          { line: 3, text: 'The multiplication happens after the recursive call returns.' },
        ],
      },
      typescript: {
        code: `function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

console.log(factorial(5));`,
      },
      java: {
        code: `public class Factorial {
    public static long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(factorial(5));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
using namespace std;

long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    cout << factorial(5) << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func factorial(n int) int {
	if n <= 1 {
		return 1
	}
	return n * factorial(n-1)
}

func main() {
	fmt.Println(factorial(5))
}`,
      },
    },
  },
];
