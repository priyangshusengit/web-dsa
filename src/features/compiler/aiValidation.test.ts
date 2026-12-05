import { describe, expect, it } from 'vitest';
import {
  fixKey,
  hasAiReviewErrors,
  parseAiReview,
  toSingleLine,
} from './aiValidation';

const VALID = {
  status_summary: 'There is one missing colon.',
  errors: [
    {
      line: 2,
      column: null,
      error_type: 'SyntaxError',
      what_went_wrong: 'The if statement is missing a colon.',
      why_it_happened: 'Python needs a colon before an indented block.',
      fix_suggestion: 'Add : at the end of the line.',
      corrected_line: '    if total > 10:',
      correct_syntax_example: 'if total > 10:\n    print(total)',
    },
  ],
  fixed_code: 'total = 12\nif total > 10:\n    print(total)\n',
  tips: ['A colon opens every Python block.'],
};

describe('parseAiReview', () => {
  it('accepts the strict shape and keeps indentation in code fields', () => {
    const review = parseAiReview(VALID);
    expect(review).not.toBeNull();
    expect(review?.errors[0].line).toBe(2);
    expect(review?.errors[0].corrected_line).toBe('    if total > 10:');
    expect(review?.fixed_code.startsWith('total = 12')).toBe(true);
    expect(hasAiReviewErrors(review)).toBe(true);
  });

  it('rejects an object without a summary', () => {
    expect(parseAiReview({ errors: [], tips: [] })).toBeNull();
  });

  it('drops invalid errors instead of crashing', () => {
    const review = parseAiReview({
      status_summary: 'Review complete',
      errors: [{ line: 0, what_went_wrong: 'bad' }, { line: 1, what_went_wrong: '' }],
      fixed_code: '',
      tips: [1, 'valid tip'],
    });
    expect(review?.errors).toEqual([]);
    expect(review?.tips).toEqual(['valid tip']);
  });

  it('rejects arrays and primitives', () => {
    expect(parseAiReview(null)).toBeNull();
    expect(parseAiReview([])).toBeNull();
    expect(parseAiReview('json')).toBeNull();
  });
});

describe('toSingleLine', () => {
  it('keeps leading indentation but removes extra lines', () => {
    expect(toSingleLine('    if x:\n        print(x)')).toBe('    if x:');
  });

  it('ignores markdown fences and empty lines', () => {
    expect(toSingleLine('```python\n    print("hi")\n```')).toBe('    print("hi")');
  });

  it('builds a stable key for applied fixes', () => {
    expect(fixKey(4, '    print(x)')).toBe('4::    print(x)');
  });
});
