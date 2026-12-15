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

const C_HEADER =
  /^\s*#\s*include\s*<\s*(?:stdio|stdlib|string|math|ctype|stdbool|limits|time|conio|assert)\.h\s*>/m;
const C_LIBRARY_CALL = /\b(?:scanf|printf|gets|puts|getchar|fgets|fprintf)\s*\(/;
const CPP_MARKER =
  /#\s*include\s*<\s*(?:iostream|vector|string|algorithm|map|set|unordered_map|unordered_set|queue|stack|bits\/stdc\+\+\.h)\s*>|\bstd::|\busing\s+namespace\s+std\b|\b(?:cout|cin|cerr)\s*<</;
const CPP_ONLY_SYNTAX = /\b(?:class|template|namespace|typename)\b|\bnew\s+\w+|\bdelete\b|::/;

const SOURCE_LANGUAGE_MATCHERS: Array<{
  id: CompilerLanguageId;
  test: (source: string) => boolean;
}> = [
  { id: 'php', test: (source) => /<\?php\b/i.test(source) },
  {
    id: 'cpp',
    test: (source) => CPP_MARKER.test(source),
  },
  {
    id: 'java',
    test: (source) =>
      /\bSystem\.out\.print(?:ln|f)?\s*\(/.test(source) ||
      /\bpublic\s+static\s+void\s+main\s*\(\s*String\s*(?:\[\s*\]|\w+\s*\[\s*\])\s*\w+\s*\)/.test(source) ||
      /^\s*import\s+java\./m.test(source),
  },
  {
    id: 'csharp',
    test: (source) =>
      /^\s*using\s+System\s*;/m.test(source) ||
      /\bConsole\.(?:Write|WriteLine|ReadLine)\s*\(/.test(source),
  },
  {
    id: 'go',
    test: (source) =>
      /^\s*package\s+main\s*$/m.test(source) && /\bfunc\s+main\s*\(/.test(source),
  },
  {
    id: 'rust',
    test: (source) =>
      /\bfn\s+main\s*\(/.test(source) &&
      (/\b(?:println|print|eprintln|format)!\s*\(/.test(source) || /\blet\s+mut\b/.test(source)),
  },
  {
    id: 'kotlin',
    test: (source) =>
      /\bfun\s+main\s*\(/.test(source) && /\bprintln\s*\(/.test(source),
  },
  {
    id: 'swift',
    test: (source) => /^\s*import\s+(?:Foundation|SwiftUI|UIKit)\b/m.test(source),
  },
  {
    id: 'dart',
    test: (source) =>
      /\bvoid\s+main\s*\(\s*\)/.test(source) && /\bprint\s*\(/.test(source),
  },
  {
    id: 'scala',
    test: (source) => /\bobject\s+\w+\s+extends\s+App\b/.test(source),
  },
  {
    id: 'haskell',
    test: (source) =>
      /^\s*main\s*::\s*IO\b/m.test(source) || /^\s*main\s*=\s*(?:do\b|putStrLn\b)/m.test(source),
  },
  {
    id: 'ruby',
    test: (source) =>
      /^\s*puts\s+/m.test(source) ||
      (/^\s*def\s+\w+[?!]?\b/m.test(source) && /^\s*end\s*$/m.test(source)),
  },
  {
    id: 'python',
    test: (source) =>
      /^\s*(?:async\s+)?def\s+\w+\s*\([^)]*\)\s*(?:->[^:]+)?:\s*(?:#.*)?$/m.test(source) ||
      /^\s*if\s+__name__\s*==\s*['"]__main__['"]\s*:/.test(source) ||
      /^\s*(?:from\s+[\w.]+\s+)?import\s+[\w.,\s*]+\s*$/m.test(source) ||
      /^\s*print\s*\(/m.test(source),
  },
  {
    id: 'typescript',
    test: (source) =>
      /^\s*(?:interface|type)\s+\w+\b/m.test(source) ||
      /\b(?:const|let|var)\s+\w+\s*:\s*(?:string|number|boolean|unknown|any|void|Record|Array|[A-Z]\w*)/.test(
        source,
      ),
  },
  {
    id: 'javascript',
    test: (source) =>
      /\bconsole\.log\s*\(/.test(source) ||
      /\b(?:const|let|var)\s+\w+\s*=/.test(source),
  },
  {
    id: 'perl',
    test: (source) => /^\s*use\s+(?:strict|warnings)\s*;/m.test(source),
  },
  {
    id: 'r',
    test: (source) => /<-/.test(source) && /^\s*(?:cat|print|library)\s*\(/m.test(source),
  },
  {
    id: 'sql',
    test: (source) =>
      /^\s*(?:SELECT\s+[\s\S]+\bFROM\b|INSERT\s+INTO\b|UPDATE\s+\w+\s+SET\b|DELETE\s+FROM\b|CREATE\s+TABLE\b)/im.test(
        source,
      ),
  },
  {
    id: 'c',
    test: (source) =>
      !CPP_ONLY_SYNTAX.test(source) &&
      (C_HEADER.test(source) || (C_LIBRARY_CALL.test(source) && /\bint\s+main\s*\(/.test(source))),
  },
  {
    id: 'matlab',
    test: (source) => /^\s*(?:disp|fprintf)\s*\(/m.test(source) && /;\s*$/m.test(source),
  },
];

/**
 * Best-effort guess of the language a pasted snippet is written in. It only
 * returns a language when the source contains distinctive syntax for it, so
 * ordinary code that matches the selected language is never overridden.
 */
export function detectSourceLanguage(source: string): CompilerLanguageId | null {
  if (typeof source !== 'string' || !source.trim()) return null;
  for (const matcher of SOURCE_LANGUAGE_MATCHERS) {
    if (matcher.test(source)) return matcher.id;
  }
  return null;
}

/**
 * Return the likely language when the editor content clearly does not match
 * the selected language (for example C code while Java is selected). Returns
 * null when there is no confident mismatch, including compatible supersets
 * such as C source in C++ mode or JavaScript source in TypeScript mode.
 */
export function detectLanguageMismatch(
  selected: CompilerLanguageId,
  source: string,
): CompilerLanguageId | null {
  const detected = detectSourceLanguage(source);
  if (!detected || detected === selected) return null;
  if (selected === 'cpp' && detected === 'c') return null;
  if (selected === 'typescript' && detected === 'javascript') return null;
  return detected;
}

const INPUT_READING_PATTERNS: RegExp[] = [
  /\bscanf\s*\(/,
  /\bgets\s*\(/,
  /\bfgets\s*\(/,
  /\bgetchar\s*\(/,
  /\bcin\s*>>/,
  /\bgetline\s*\(\s*cin\b/,
  /\binput\s*\(/,
  /\bScanner\b/,
  /\bConsole\.Read(?:Line)?\s*\(/,
  /\breadLine\s*\(/,
  /\breadln!\s*\(/,
  /\bSys\.stdin\b/,
];

/**
 * Best-effort check for programs that expect data on STDIN. Used only for a
 * non-blocking hint when STDIN is empty, never to prevent a run.
 */
export function sourceReadsInput(source: string): boolean {
  if (typeof source !== 'string' || !source.trim()) return false;
  return INPUT_READING_PATTERNS.some((pattern) => pattern.test(source));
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
