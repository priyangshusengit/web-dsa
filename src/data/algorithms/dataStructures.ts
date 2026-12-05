import type { Algorithm } from '../types';

export const dataStructureAlgorithms: Algorithm[] = [
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    category: 'data-structures',
    difficulty: 'Beginner',
    summary:
      'Check whether every opening bracket is closed by the correct type of bracket, in the right order, using a stack.',
    analogy:
      'Imagine stacking plates. You can only take the top plate off — the last one you put on. Brackets work the same way: the most recently opened bracket must be the first one closed.',
    howItWorks:
      'Scan the string from left to right. Push every opening bracket onto a stack. When a closing bracket appears, the top of the stack must be its matching opening bracket; if it is not, the string is invalid. Pop the match and continue. At the end, the stack must be empty — otherwise some brackets were never closed.',
    steps: [
      'Create an empty stack.',
      'Read each character from left to right.',
      'If it is an opening bracket, push it.',
      'If it is a closing bracket, check the top of the stack.',
      'If the top does not match, return false.',
      'Pop the matching opener and continue.',
      'Return true only if the stack is empty at the end.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      note: 'Every character is pushed or popped at most once. In the worst case — a string of all opening brackets — the stack holds every character.',
    },
    useCases: [
      'Validating code syntax in compilers and editors',
      'Checking HTML or XML tag nesting',
      'Parsing expressions and configuration files',
    ],
    walkthrough: [
      {
        title: 'A stack is last-in, first-out',
        detail:
          'The most recently opened bracket is always on top. That is exactly the bracket that must close next.',
      },
      {
        title: 'Opening brackets are promises',
        detail:
          'Pushing an opener remembers that it still needs a matching closer. The stack is the list of open promises.',
      },
      {
        title: 'Closing brackets keep the promise',
        detail:
          'A closer must match the top opener. If the stack is empty or the top is a different type, the brackets are unbalanced.',
      },
      {
        title: 'Empty stack means balanced',
        detail:
          'If the scan finishes and the stack is empty, every promise was kept. Any leftover opener means the string is invalid.',
      },
    ],
    pseudocode: `procedure isValid(s)
  stack ← empty
  pairs ← { ')':'(', ']':'[', '}':'{' }
  for each char in s do
    if char is '(', '[' or '{' then
      push char onto stack
    else
      if stack is empty or top(stack) ≠ pairs[char] then
        return false
      pop stack
  return stack is empty`,
    visualizer: { kind: 'stack', text: '{[()]}' },
    tags: ['stack', 'strings', 'validation', 'brackets'],
    implementations: {
      python: {
        code: `def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for char in s:
        if char in '([{':
            stack.append(char)
        elif not stack or stack.pop() != pairs[char]:
            return False
    return not stack

print(is_valid("{[()]}"))`,
        notes: [
          { line: 2, text: 'Map each closing bracket to the opening bracket it needs.' },
          { line: 5, text: 'An opener is a promise: remember it on the stack.' },
          { line: 6, text: 'A closer must match the most recent opener; pop it if it does.' },
          { line: 8, text: 'The stack must be empty, otherwise a bracket was never closed.' },
        ],
      },
      c: {
        code: `#include <stdbool.h>
#include <stdio.h>
#include <string.h>

bool is_valid(const char *s) {
    char stack[256];
    int top = -1;
    for (int i = 0; s[i] != '\0'; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            stack[++top] = c;
        } else {
            if (top < 0) return false;
            char open = stack[top--];
            if ((c == ')' && open != '(') ||
                (c == ']' && open != '[') ||
                (c == '}' && open != '{')) return false;
        }
    }
    return top == -1;
}

int main(void) {
    printf("%s\n", is_valid("{[()]}") ? "true" : "false");
    return 0;
}`,
        notes: [
          { line: 6, text: 'Use a simple array as a stack.' },
          { line: 10, text: 'Push opening brackets onto the stack.' },
          { line: 13, text: 'A closing bracket must match the latest opening bracket.' },
          { line: 20, text: 'Valid only when no opening brackets remain.' },
        ],
      },
      javascript: {
        code: `function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const char of s) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char);
    } else if (stack.pop() !== pairs[char]) {
      return false;
    }
  }
  return stack.length === 0;
}

console.log(isValid('{[()]}'));`,
        notes: [
          { line: 2, text: 'The lookup table tells us which opener a closer needs.' },
          { line: 6, text: 'Push every opening bracket.' },
          { line: 7, text: 'pop() removes the newest opener and compares it with the expected one.' },
          { line: 9, text: 'Every opener must have been closed.' },
        ],
      },
      typescript: {
        code: `function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  for (const char of s) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char);
    } else if (stack.pop() !== pairs[char]) {
      return false;
    }
  }
  return stack.length === 0;
}

console.log(isValid('{[()]}'));`,
      },
      java: {
        code: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;

public class ValidParentheses {
    public static boolean isValid(String s) {
        Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                stack.push(c);
            } else if (stack.isEmpty() || stack.pop() != pairs.get(c)) {
                return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(isValid("{[()]}")); // true
        System.out.println(isValid("([)]"));   // false
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <stack>
#include <string>
#include <unordered_map>
using namespace std;

bool isValid(const string& s) {
    unordered_map<char, char> pairs = {{')', '('}, {']', '['}, {'}', '{'}};
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else {
            if (st.empty() || st.top() != pairs[c]) return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    cout << boolalpha << isValid("{[()]}") << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func isValid(s string) bool {
	pairs := map[rune]rune{')': '(', ']': '[', '}': '{'}
	stack := []rune{}
	for _, char := range s {
		if char == '(' || char == '[' || char == '{' {
			stack = append(stack, char)
		} else {
			if len(stack) == 0 || stack[len(stack)-1] != pairs[char] {
				return false
			}
			stack = stack[:len(stack)-1]
		}
	}
	return len(stack) == 0
}

func main() {
	fmt.Println(isValid("{[()]}"))
}`,
      },
    },
  },
];
