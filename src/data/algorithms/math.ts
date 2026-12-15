import type { Algorithm } from '../types';

export const mathAlgorithms: Algorithm[] = [
  {
    id: 'euclidean-gcd',
    title: 'Euclidean GCD',
    category: 'math',
    difficulty: 'Intermediate',
    summary:
      'Find the greatest common divisor of two numbers by repeatedly replacing the pair with (smaller, remainder) until the remainder is zero.',
    analogy:
      'You have a 48 cm and an 18 cm strip of paper and want the largest tile that fits both exactly. Cut the longer strip into 18 cm pieces, keep the leftover, then repeat with 18 and the leftover. The last non-zero remainder is the tile size.',
    howItWorks:
      'The greatest common divisor of a and b is the same as the GCD of b and a mod b. Euclid’s algorithm applies that rule again and again. Each step makes the numbers smaller, so the process finishes quickly. When b becomes 0, the remaining value a is the answer.',
    steps: [
      'Take two non-negative integers, a and b.',
      'If b is 0, the answer is a.',
      'Otherwise compute the remainder of a divided by b.',
      'Replace a with b and b with the remainder.',
      'Repeat until b becomes 0.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(log min(a, b))',
      worst: 'O(log min(a, b))',
      space: 'O(1)',
      note: 'The number of steps grows logarithmically. Consecutive Fibonacci numbers are the worst case and still finish in about log₁.₆₁₈(min(a, b)) steps.',
    },
    useCases: [
      'Simplifying fractions',
      'Cryptography and modular arithmetic',
      'Computing least common multiples and rhythm alignment',
    ],
    walkthrough: [
      {
        title: 'The key identity',
        detail:
          'Any common divisor of a and b also divides a - b, and therefore divides a mod b. So gcd(a, b) = gcd(b, a mod b).',
      },
      {
        title: 'Shrink the problem',
        detail:
          'Each iteration replaces the pair with a strictly smaller pair. The remainder is always less than b, which guarantees progress.',
      },
      {
        title: 'The base case',
        detail:
          'When b reaches 0, every divisor of a divides a itself. The largest such divisor is a, so the loop returns it.',
      },
    ],
    pseudocode: `procedure gcd(a, b)
  while b ≠ 0 do
    remainder ← a mod b
    a ← b
    b ← remainder
  return a`,
    visualizer: { kind: 'numbers', a: 48, b: 18 },
    tags: ['math', 'number-theory', 'euclid', 'gcd'],
    implementations: {
      python: {
        code: `def gcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a

print(gcd(48, 18))`,
        notes: [
          { line: 2, text: 'Keep going until the second number becomes zero.' },
          { line: 3, text: 'The pair becomes (b, remainder) in one assignment.' },
          { line: 4, text: 'When b is 0, a holds the greatest common divisor.' },
        ],
      },
      c: {
        code: `#include <stdio.h>

int gcd(int a, int b) {
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main(void) {
    printf("%d\\n", gcd(48, 18));
    return 0;
}`,
        notes: [
          { line: 4, text: 'Keep going until the remainder becomes zero.' },
          { line: 5, text: 'The remainder is what is left after division.' },
          { line: 6, text: 'Shift values: old b becomes a, remainder becomes b.' },
        ],
      },
      javascript: {
        code: `function gcd(a, b) {
  while (b !== 0) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return a;
}

console.log(gcd(48, 18));`,
        notes: [
          { line: 2, text: 'Stop when there is no remainder left.' },
          { line: 3, text: 'The modulo operator gives what is left after division.' },
          { line: 4, text: 'Shift the pair: b becomes the new a.' },
          { line: 5, text: 'and the remainder becomes the new b.' },
        ],
      },
      typescript: {
        code: `function gcd(a: number, b: number): number {
  while (b !== 0) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return a;
}

console.log(gcd(48, 18));`,
      },
      java: {
        code: `public class EuclideanGcd {
    public static int gcd(int a, int b) {
        while (b != 0) {
            int remainder = a % b;
            a = b;
            b = remainder;
        }
        return a;
    }

    public static void main(String[] args) {
        System.out.println(gcd(48, 18)); // 6
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
using namespace std;

int gcd(int a, int b) {
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main() {
    cout << gcd(48, 18) << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func gcd(a, b int) int {
	for b != 0 {
		remainder := a % b
		a = b
		b = remainder
	}
	return a
}

func main() {
	fmt.Println(gcd(48, 18))
}`,
      },
    },
  },
];
