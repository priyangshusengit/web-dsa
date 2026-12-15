import { describe, expect, it } from 'vitest';
import {
  COMPILER_LANGUAGES,
  DEFAULT_COMPILER_LANGUAGE,
  detectAlgorithmId,
  detectLanguageMismatch,
  detectSourceLanguage,
  getCompilerLanguage,
  isCompilerLanguage,
  sourceReadsInput,
} from './languages';

describe('compiler languages', () => {
  it('exposes 20 unique languages with starter code', () => {
    expect(COMPILER_LANGUAGES).toHaveLength(20);
    const ids = new Set(COMPILER_LANGUAGES.map((language) => language.id));
    expect(ids.size).toBe(COMPILER_LANGUAGES.length);
    for (const language of COMPILER_LANGUAGES) {
      expect(language.name.length).toBeGreaterThan(0);
      expect(language.extension.startsWith('.')).toBe(true);
      expect(language.starter.trim().length).toBeGreaterThan(0);
    }
  });

  it('falls back to Python for unknown languages', () => {
    expect(getCompilerLanguage('not-a-language').id).toBe(DEFAULT_COMPILER_LANGUAGE);
    expect(isCompilerLanguage('python')).toBe(true);
    expect(isCompilerLanguage('brainfuck')).toBe(false);
  });

  it('detects algorithms mentioned in source code', () => {
    expect(detectAlgorithmId('function bubbleSort(values) {}')).toBe('bubble-sort');
    expect(detectAlgorithmId('def binary_search(items, target):')).toBe('binary-search');
    expect(detectAlgorithmId('bfs(graph, start)')).toBe('breadth-first-search');
    expect(detectAlgorithmId('print("hello")')).toBeNull();
  });

  it('detects common languages from distinctive source syntax', () => {
    expect(detectSourceLanguage('#include <stdio.h>\nint main(void) { return 0; }')).toBe('c');
    expect(detectSourceLanguage('#include <iostream>\nint main() { std::cout << "hi"; }')).toBe('cpp');
    expect(
      detectSourceLanguage(
        'public class Main { public static void main(String[] args) { System.out.println("hi"); } }',
      ),
    ).toBe('java');
    expect(detectSourceLanguage('def greet(name):\n    print(name)\n')).toBe('python');
    expect(detectSourceLanguage('using System;\nclass Program { static void Main() {} }')).toBe('csharp');
    expect(detectSourceLanguage('package main\nfunc main() {}')).toBe('go');
    expect(detectSourceLanguage('fn main() { println!("hi"); }')).toBe('rust');
    expect(detectSourceLanguage('console.log("hi");')).toBe('javascript');
    expect(detectSourceLanguage('SELECT * FROM users;')).toBe('sql');
    expect(detectSourceLanguage('')).toBeNull();
  });

  it('suggests switching to C when C code is in the editor while Java is selected', () => {
    const cProgram = `#include <stdio.h>
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\\n", n);
    return 0;
}`;
    expect(detectLanguageMismatch('java', cProgram)).toBe('c');
    expect(detectLanguageMismatch('c', cProgram)).toBeNull();
  });

  it('does not misclassify Java System.out.printf as C', () => {
    const javaProgram = `public class Main {
    public static void main(String[] args) {
        System.out.printf("%d%n", 42);
    }
}`;
    expect(detectSourceLanguage(javaProgram)).toBe('java');
    expect(detectLanguageMismatch('java', javaProgram)).toBeNull();
  });

  it('does not flag compatible supersets (C in C++, JavaScript in TypeScript)', () => {
    expect(detectLanguageMismatch('cpp', '#include <stdio.h>\nint main(void) { return 0; }')).toBeNull();
    expect(detectLanguageMismatch('typescript', 'console.log("hi");')).toBeNull();
  });

  it('detects programs that read from STDIN', () => {
    expect(sourceReadsInput('scanf("%d", &n);')).toBe(true);
    expect(sourceReadsInput('#include <iostream>\nint main() { int n; std::cin >> n; }')).toBe(true);
    expect(sourceReadsInput('name = input()')).toBe(true);
    expect(sourceReadsInput('Scanner sc = new Scanner(System.in);')).toBe(true);
    expect(sourceReadsInput('printf("Hello\\n");')).toBe(false);
    expect(sourceReadsInput('')).toBe(false);
  });
});
