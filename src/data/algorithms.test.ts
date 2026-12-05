import { describe, expect, it } from 'vitest';
import { ALGORITHMS, READY_ALGORITHMS } from './algorithms';
import { CATEGORIES, LANGUAGES } from './languages';
import type { LanguageId } from './types';

const languageIds = new Set(LANGUAGES.map((language) => language.id));
const categoryIds = new Set(CATEGORIES.map((category) => category.id));
const difficulties = new Set(['Beginner', 'Intermediate', 'Advanced']);
const visualizerKinds = new Set([
  'bars',
  'search',
  'recursion',
  'stack',
  'numbers',
  'graph',
  'linked-list',
  'grid',
  'dp-table',
  'hash-table',
  'bit-rows',
  'memory-boxes',
  'timeline',
  'race',
]);

describe('language catalogue', () => {
  it('contains the twenty mapped languages with unique ids', () => {
    expect(LANGUAGES).toHaveLength(20);
    expect(new Set(LANGUAGES.map((language) => language.id)).size).toBe(20);
    expect(LANGUAGES.filter((language) => language.status === 'core')).toHaveLength(7);
    expect(LANGUAGES.find((language) => language.id === 'c')?.status).toBe('core');
    expect(LANGUAGES.find((language) => language.id === 'cpp')?.status).toBe('core');
  });
});

describe('algorithm library', () => {
  it('contains the full curriculum with unique, well-formed metadata', () => {
    expect(ALGORITHMS.length).toBeGreaterThanOrEqual(150);
    expect(new Set(ALGORITHMS.map((algorithm) => algorithm.id)).size).toBe(ALGORITHMS.length);

    for (const algorithm of ALGORITHMS) {
      expect(algorithm.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(algorithm.title.length).toBeGreaterThan(2);
      expect(algorithm.summary.length).toBeGreaterThan(25);
      expect(algorithm.analogy.length).toBeGreaterThan(25);
      expect(algorithm.howItWorks.length).toBeGreaterThan(30);
      expect(categoryIds.has(algorithm.category)).toBe(true);
      expect(difficulties.has(algorithm.difficulty)).toBe(true);
      expect(visualizerKinds.has(algorithm.visualizer.kind)).toBe(true);
      expect(algorithm.steps.length).toBeGreaterThanOrEqual(4);
      expect(algorithm.walkthrough.length).toBeGreaterThanOrEqual(2);
      expect(algorithm.useCases.length).toBeGreaterThanOrEqual(2);
      expect(algorithm.tags.length).toBeGreaterThanOrEqual(2);
      expect(algorithm.pseudocode.length).toBeGreaterThan(15);

      for (const field of ['best', 'average', 'worst', 'space', 'note'] as const) {
        expect(algorithm.complexity[field].length).toBeGreaterThan(0);
      }
    }
  });

  it('ships runnable code in the core languages with valid line notes for ready lessons', () => {
    expect(READY_ALGORITHMS.length).toBeGreaterThanOrEqual(20);

    for (const algorithm of READY_ALGORITHMS) {
      const implementations = Object.entries(algorithm.implementations);
      expect(implementations.length).toBeGreaterThanOrEqual(5);
      expect(algorithm.implementations.python).toBeDefined();
      expect(algorithm.implementations.javascript).toBeDefined();

      for (const [language, implementation] of implementations) {
        expect(languageIds.has(language as LanguageId)).toBe(true);
        expect(implementation.code.trim().length).toBeGreaterThan(25);

        const lineCount = implementation.code.split('\n').length;
        for (const note of implementation.notes ?? []) {
          expect(note.line).toBeGreaterThanOrEqual(1);
          expect(note.line).toBeLessThanOrEqual(lineCount);
          expect(note.text.length).toBeGreaterThan(5);
        }
      }
    }
  });
});
