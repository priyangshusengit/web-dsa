import type { CompilerLanguage, CompilerLanguageId } from './types';

export const COMPILER_LANGUAGES: CompilerLanguage[] = [
  {
    id: 'python',
    name: 'Python',
    extension: '.py',
    starter: `print("Hello, World!")\n`,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    extension: '.js',
    starter: `console.log("Hello, World!");\n`,
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    extension: '.ts',
    starter: `const greeting: string = "Hello, World!";\nconsole.log(greeting);\n`,
  },
  {
    id: 'java',
    name: 'Java',
    extension: '.java',
    starter: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n`,
  },
  {
    id: 'c',
    name: 'C',
    extension: '.c',
    starter: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello, World!\\n");\n    return 0;\n}\n`,
  },
  {
    id: 'cpp',
    name: 'C++',
    extension: '.cpp',
    starter: `#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}\n`,
  },
  {
    id: 'csharp',
    name: 'C#',
    extension: '.cs',
    starter: `using System;\n\nclass Program\n{\n    static void Main()\n    {\n        Console.WriteLine("Hello, World!");\n    }\n}\n`,
  },
  {
    id: 'go',
    name: 'Go',
    extension: '.go',
    starter: `package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}\n`,
  },
  {
    id: 'rust',
    name: 'Rust',
    extension: '.rs',
    starter: `fn main() {\n    println!("Hello, World!");\n}\n`,
  },
  {
    id: 'php',
    name: 'PHP',
    extension: '.php',
    starter: `<?php\necho "Hello, World!\\n";\n`,
  },
  {
    id: 'ruby',
    name: 'Ruby',
    extension: '.rb',
    starter: `puts "Hello, World!"\n`,
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    extension: '.kt',
    starter: `fun main() {\n    println("Hello, World!")\n}\n`,
  },
  {
    id: 'swift',
    name: 'Swift',
    extension: '.swift',
    starter: `print("Hello, World!")\n`,
  },
  {
    id: 'dart',
    name: 'Dart',
    extension: '.dart',
    starter: `void main() {\n  print('Hello, World!');\n}\n`,
  },
  {
    id: 'scala',
    name: 'Scala',
    extension: '.scala',
    starter: `object Main extends App {\n    println("Hello, World!")\n}\n`,
  },
  {
    id: 'perl',
    name: 'Perl',
    extension: '.pl',
    starter: `use strict;\nuse warnings;\n\nprint "Hello, World!\\n";\n`,
  },
  {
    id: 'r',
    name: 'R',
    extension: '.R',
    starter: `cat("Hello, World!\\n")\n`,
  },
  {
    id: 'matlab',
    name: 'MATLAB / Octave',
    extension: '.m',
    starter: `disp("Hello, World!");\n`,
  },
  {
    id: 'haskell',
    name: 'Haskell',
    extension: '.hs',
    starter: `main :: IO ()\nmain = putStrLn "Hello, World!"\n`,
  },
  {
    id: 'sql',
    name: 'SQL (SQLite)',
    extension: '.sql',
    starter: `SELECT 'Hello, World!' AS greeting;\n`,
  },
];

const BY_ID = new Map(COMPILER_LANGUAGES.map((language) => [language.id, language]));

export const DEFAULT_COMPILER_LANGUAGE: CompilerLanguageId = 'python';

export function getCompilerLanguage(id: string | undefined): CompilerLanguage {
  return BY_ID.get(id as CompilerLanguageId) ?? BY_ID.get(DEFAULT_COMPILER_LANGUAGE)!;
}

export function isCompilerLanguage(id: string): id is CompilerLanguageId {
  return BY_ID.has(id as CompilerLanguageId);
}

const ALGORITHM_HINTS: Array<{ id: string; pattern: RegExp }> = [
  { id: 'bubble-sort', pattern: /\bbubble[\s_-]*sort\b|\bbubbleSort\b/i },
  { id: 'selection-sort', pattern: /\bselection[\s_-]*sort\b|\bselectionSort\b/i },
  { id: 'insertion-sort', pattern: /\binsertion[\s_-]*sort\b|\binsertionSort\b/i },
  { id: 'binary-search', pattern: /\bbinary[\s_-]*search\b|\bbinarySearch\b/i },
  { id: 'linear-search', pattern: /\blinear[\s_-]*search\b|\blinearSearch\b/i },
  { id: 'fibonacci', pattern: /\bfib(?:onacci)?\b/i },
  { id: 'factorial', pattern: /\bfactorial\b/i },
  { id: 'valid-parentheses', pattern: /\bparenthes|isValid|balanced brackets/i },
  { id: 'euclidean-gcd', pattern: /\bgcd\b|\bgreatest common divisor\b|\beuclid/i },
  { id: 'breadth-first-search', pattern: /\bbfs\b|\bbreadth[\s_-]*first\b/i },
];

export function detectAlgorithmId(source: string): string | null {
  for (const hint of ALGORITHM_HINTS) {
    if (hint.pattern.test(source)) return hint.id;
  }
  return null;
}
