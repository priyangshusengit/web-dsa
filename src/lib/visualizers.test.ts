import { describe, expect, it } from 'vitest';
import {
  bfsSteps,
  binarySearchSteps,
  bubbleSortSteps,
  factorialSteps,
  fibonacciSteps,
  gcdSteps,
  insertionSortSteps,
  linearSearchSteps,
  parenthesesSteps,
  selectionSortSteps,
} from './visualizers';

const sortedCopy = (values: number[]) => [...values].sort((a, b) => a - b);

describe('sorting step generators', () => {
  it('bubble sort ends with a fully sorted array and records swaps', () => {
    const input = [5, 1, 4, 2, 8];
    const steps = bubbleSortSteps(input);
    const last = steps.at(-1)!;

    expect(last.array).toEqual(sortedCopy(input));
    expect(last.sorted).toEqual([0, 1, 2, 3, 4]);
    expect(steps.some((step) => step.swap)).toBe(true);
    expect(steps[0].array).toEqual(input);
    expect(steps[0].description).toContain('Start with');
  });

  it('selection sort ends sorted and never mutates the input', () => {
    const input = [29, 10, 14, 37, 13];
    const steps = selectionSortSteps(input);

    expect(steps.at(-1)!.array).toEqual(sortedCopy(input));
    expect(steps.at(-1)!.sorted).toHaveLength(input.length);
    expect(input).toEqual([29, 10, 14, 37, 13]);
    expect(steps.some((step) => step.swap)).toBe(true);
  });

  it('insertion sort ends sorted and marks a growing prefix', () => {
    const input = [8, 3, 5, 1, 9, 2];
    const steps = insertionSortSteps(input);

    expect(steps.at(-1)!.array).toEqual(sortedCopy(input));
    expect(steps.at(-1)!.sorted).toHaveLength(input.length);
    expect(steps.some((step) => step.description.includes('Insert'))).toBe(true);
  });
});

describe('searching step generators', () => {
  it('linear search finds an existing target', () => {
    const steps = linearSearchSteps([4, 8, 15, 16, 23, 42], 15);
    const found = steps.find((step) => step.found !== undefined);

    expect(found?.found).toBe(2);
    expect(found?.checked).toBe(2);
    expect(found?.description).toContain('Found');
  });

  it('linear search reports a missing target', () => {
    const steps = linearSearchSteps([4, 8, 15], 99);
    const last = steps.at(-1)!;

    expect(last.found).toBeUndefined();
    expect(last.description).toContain('Reached the end');
    expect(last.eliminated).toEqual([0, 1, 2]);
  });

  it('binary search finds a value and halves the window', () => {
    const steps = binarySearchSteps([2, 5, 8, 12, 16, 23, 38, 56, 72], 23);
    const found = steps.find((step) => step.found !== undefined);

    expect(found?.found).toBe(5);
    expect(steps.some((step) => step.eliminated.length > 0)).toBe(true);
  });

  it('binary search reports a missing value', () => {
    const steps = binarySearchSteps([2, 5, 8, 12], 99);
    const last = steps.at(-1)!;

    expect(last.found).toBeUndefined();
    expect(last.description).toContain('not in the array');
  });
});

describe('recursion step generators', () => {
  it('factorial unwinds to the correct result', () => {
    const steps = factorialSteps(5);
    const last = steps.at(-1)!;

    expect(last.result).toBe(120);
    expect(last.stack).toEqual([]);
    expect(Math.max(...steps.map((step) => step.stack.length))).toBe(5);
  });

  it('fibonacci unwinds to the correct result', () => {
    const steps = fibonacciSteps(5);
    const last = steps.at(-1)!;

    expect(last.result).toBe(5);
    expect(last.stack).toEqual([]);
    expect(steps.some((step) => step.stack.some((frame) => frame.label === 'fib(1)'))).toBe(true);
  });
});

describe('stack, number and graph step generators', () => {
  it('accepts balanced brackets', () => {
    const steps = parenthesesSteps('{[()]}');
    const last = steps.at(-1)!;

    expect(last.valid).toBe(true);
    expect(last.stack).toEqual([]);
    expect(steps.some((step) => step.action === 'push')).toBe(true);
    expect(steps.some((step) => step.action === 'pop')).toBe(true);
  });

  it('rejects crossed brackets', () => {
    const steps = parenthesesSteps('([)]');
    const last = steps.at(-1)!;

    expect(last.valid).toBe(false);
    expect(steps.some((step) => step.action === 'error')).toBe(true);
  });

  it('computes the greatest common divisor with Euclid', () => {
    const steps = gcdSteps(48, 18);
    const last = steps.at(-1)!;

    expect(last.done).toBe(true);
    expect(last.a).toBe(6);
    expect(last.description).toContain('greatest common divisor');
    expect(steps.some((step) => step.quotient === 2 && step.remainder === 12)).toBe(true);
  });

  it('breadth-first search visits nodes level by level', () => {
    const steps = bfsSteps('A');
    const last = steps.at(-1)!;

    expect(last.order).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(last.visited).toHaveLength(6);
    expect(last.queue).toEqual([]);
    expect(steps[0].queue).toEqual(['A']);
    expect(steps.some((step) => step.discovered.includes('B') && step.discovered.includes('C'))).toBe(
      true,
    );
  });
});
