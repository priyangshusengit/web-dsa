import { describe, expect, it } from 'vitest';
import type { LanguageId } from '../data/types';
import { highlightCode, tokenizeLine } from './highlight';

describe('syntax highlighter', () => {
  it('highlights Python keywords, functions and comments', () => {
    const line = 'def bubble_sort(arr):  # sort the array';
    const tokens = tokenizeLine(line, 'python');

    expect(tokens.map((token) => token.text).join('')).toBe(line);
    expect(tokens.find((token) => token.text === 'def')?.type).toBe('keyword');
    expect(tokens.find((token) => token.text === 'bubble_sort')?.type).toBe('function');
    expect(tokens.find((token) => token.type === 'comment')?.text).toContain('# sort');
  });

  it('does not treat // inside a string as a comment', () => {
    const line = 'const url = "https://example.com"; // real comment';
    const tokens = tokenizeLine(line, 'javascript');

    expect(tokens.filter((token) => token.type === 'comment')).toHaveLength(1);
    expect(tokens.find((token) => token.type === 'comment')?.text).toBe('// real comment');
    expect(tokens.find((token) => token.type === 'string')?.text).toBe('"https://example.com"');
  });

  it('marks C preprocessor lines as metadata', () => {
    const tokens = tokenizeLine('#include <iostream>', 'cpp');
    expect(tokens).toHaveLength(1);
    expect(tokens[0].type).toBe('meta');
  });

  it('round-trips every line without losing characters', () => {
    const samples: Array<[LanguageId, string]> = [
      ['python', 'def add(a, b):\n    return a + b  # sum'],
      ['javascript', 'function add(a, b) {\n  return a + b; // sum\n}'],
      ['typescript', 'const add = (a: number, b: number): number => a + b;'],
      ['java', 'int total = 0;\nfor (int i = 0; i < 5; i++) total += i;'],
      ['cpp', '#include <vector>\nint main() { return 0; }'],
      ['go', 'func main() {\n\tfmt.Println("hello")\n}'],
    ];

    for (const [language, code] of samples) {
      const highlighted = highlightCode(code, language);
      const rebuilt = highlighted.map((line) => line.map((token) => token.text).join('')).join('\n');
      expect(rebuilt).toBe(code);
      expect(highlighted).toHaveLength(code.split('\n').length);
    }
  });
});
