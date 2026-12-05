import { describe, expect, it } from 'vitest';
import {
  COMPILER_LANGUAGES,
  DEFAULT_COMPILER_LANGUAGE,
  detectAlgorithmId,
  getCompilerLanguage,
  isCompilerLanguage,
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
});
