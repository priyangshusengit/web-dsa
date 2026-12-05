import { describe, expect, it } from 'vitest';
import { buildLocalHints } from './localDiagnosis';

describe('buildLocalHints', () => {
  it('returns no hints when there is no error text', () => {
    expect(buildLocalHints('')).toEqual([]);
  });

  it('recognises common beginner errors', () => {
    const hints = buildLocalHints('IndentationError: expected an indented block');
    expect(hints[0].title).toMatch(/indentation/i);

    const timeout = buildLocalHints('Time limit exceeded: program did not finish within 8s');
    expect(timeout[0].title).toMatch(/too long/i);

    const name = buildLocalHints("NameError: name 'total' is not defined");
    expect(name[0].title).toMatch(/unknown name/i);
  });

  it('puts the detected line first', () => {
    const hints = buildLocalHints('Some unusual compiler failure', [
      { line: 7, column: null, message: 'unusual failure' },
    ]);
    expect(hints[0].title).toContain('line 7');
  });

  it('always returns a useful fallback', () => {
    const hints = buildLocalHints('weird internal compiler message');
    expect(hints.length).toBeGreaterThan(0);
    expect(hints[0].fix.length).toBeGreaterThan(0);
  });
});
