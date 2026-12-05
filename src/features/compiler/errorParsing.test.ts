import { describe, expect, it } from 'vitest';
import {
  combinedErrorText,
  formatMemory,
  formatSeconds,
  parseErrorLocations,
} from './errorParsing';

const SOURCE = ['line one', 'line two', 'line three', 'line four'].join('\n');

describe('parseErrorLocations', () => {
  it('reads Python tracebacks with file and line', () => {
    const raw = `Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(missing)
NameError: name 'missing' is not defined`;
    const locations = parseErrorLocations(raw, SOURCE);
    expect(locations[0]).toMatchObject({ line: 3, column: null });
    expect(locations[0].message).toContain('NameError');
  });

  it('reads file:line:column output from compiled languages', () => {
    const raw = "main.cpp:2:7: error: expected ';' before 'return'";
    const locations = parseErrorLocations(raw, SOURCE);
    expect(locations[0]).toMatchObject({ line: 2, column: 7 });
  });

  it('reads file:line output when no column is present', () => {
    const raw = 'Main.java:4: error: cannot find symbol';
    const locations = parseErrorLocations(raw, SOURCE);
    expect(locations[0]).toMatchObject({ line: 4, column: null });
  });

  it('clamps impossible line numbers to the source length', () => {
    const raw = 'main.c:999:3: error: expected expression';
    const locations = parseErrorLocations(raw, SOURCE);
    expect(locations[0].line).toBe(4);
    expect(locations[0].column).toBe(3);
  });

  it('returns nothing for empty error text', () => {
    expect(parseErrorLocations('', SOURCE)).toEqual([]);
    expect(parseErrorLocations('   ', SOURCE)).toEqual([]);
  });
});

describe('error formatting', () => {
  it('combines compile output and stderr without blank entries', () => {
    expect(
      combinedErrorText({ compile_output: 'compile failed', stderr: 'stderr text' }),
    ).toBe('compile failed\nstderr text');
    expect(combinedErrorText(null)).toBe('');
    expect(combinedErrorText({ compile_output: '', stderr: 'only stderr' })).toBe('only stderr');
  });

  it('formats time and memory for the console', () => {
    expect(formatSeconds(0.004)).toBe('4 ms');
    expect(formatSeconds(1.234)).toBe('1.23 s');
    expect(formatSeconds(null)).toBe('—');
    expect(formatMemory(512)).toBe('512 KB');
    expect(formatMemory(2048)).toBe('2.0 MB');
    expect(formatMemory(null)).toBe('—');
  });
});
