import type { ErrorLocation } from './types';

export interface LocalHint {
  title: string;
  explanation: string;
  fix: string;
}

interface Rule {
  test: RegExp;
  hint: LocalHint;
}

const RULES: Rule[] = [
  {
    test: /indentationerror|unexpected indent|unindent does not match|expected an indented block/i,
    hint: {
      title: 'Indentation problem',
      explanation:
        'In Python, indentation is part of the syntax. A line inside a block needs exactly one more level of spaces than the line that opens it.',
      fix: 'Line up every statement in the same block and use four spaces per level consistently. Never mix tabs and spaces.',
    },
  },
  {
    test: /syntaxerror|invalid syntax|unexpected token|expected ['";)]|';' expected|missing semicolon|unexpected end of file|unclosed/i,
    hint: {
      title: 'Syntax or punctuation error',
      explanation:
        'The compiler found code it cannot parse. Something is usually missing or extra: a bracket, a quote, a colon, a semicolon, or a keyword.',
      fix: 'Look at the reported line and the line just before it. Balance every bracket and quote, then check the language needs a colon or semicolon there.',
    },
  },
  {
    test: /nameerror|is not defined|cannot find symbol|undeclared identifier|undefined reference|unknown identifier|not declared|does not name a type/i,
    hint: {
      title: 'Unknown name',
      explanation:
        'A name is used before the compiler knows about it. This is often a typo, a missing import, a variable declared in another scope, or an assignment that never ran.',
      fix: 'Check the spelling and capitalisation, declare the variable before using it, and make sure its scope covers this line. For C/C++ also check the header is included.',
    },
  },
  {
    test: /typeerror|unsupported operand|cannot concatenate|incompatible types|invalid conversion|type mismatch|cannot convert|no implicit conversion/i,
    hint: {
      title: 'Type mismatch',
      explanation:
        'You are combining values of different types, such as a number and a piece of text, or passing the wrong type to a function.',
      fix: 'Convert one side explicitly (for example str(number), parseInt(text), or Integer.parseInt(text)) and check the function signature.',
    },
  },
  {
    test: /indexerror|out of range|arrayindexoutofbounds|index out of bounds|bounds|segmentation fault|index .* out of/i,
    hint: {
      title: 'Index out of range',
      explanation:
        'The program asked for an array/list position that does not exist. Valid indexes start at 0 and stop at length - 1.',
      fix: 'Check the loop condition (often it should be i < length, not i <= length) and make sure the collection is not empty first.',
    },
  },
  {
    test: /zerodivision|division by zero|divide by zero/i,
    hint: {
      title: 'Division by zero',
      explanation: 'A division used a value that became zero at runtime, which is undefined in most languages.',
      fix: 'Check the divisor before dividing, or add a guard such as if (divisor !== 0) before the operation.',
    },
  },
  {
    test: /recursionerror|stack overflow|maximum call stack|stack smashing/i,
    hint: {
      title: 'Recursion never stopped',
      explanation:
        'Each call keeps calling itself without reaching a base case, so the call stack fills up and the runtime stops it.',
      fix: 'Add or fix the base case and make sure each recursive call moves closer to it (for example n - 1 instead of n).',
    },
  },
  {
    test: /time limit exceeded|timed out|timeout|killed|did not finish within/i,
    hint: {
      title: 'The program ran too long',
      explanation:
        'The sandbox stopped the program because it was still running after the time limit. An infinite loop or an extremely slow algorithm is the usual cause.',
      fix: 'Check that every loop changes its condition, avoid unnecessary nested loops, and remember that reading input that never arrives can also block forever.',
    },
  },
  {
    test: /modulenotfound|no module named|importerror|cannot find package|package .* does not exist|could not find/i,
    hint: {
      title: 'Import or module problem',
      explanation:
        'The runtime cannot find a library your code imported. The sandbox only provides its standard library.',
      fix: 'Prefer built-in modules, or remove the third-party import. Check the spelling and the language’s standard-library name.',
    },
  },
  {
    test: /keyerror|missing key|dictionary key/i,
    hint: {
      title: 'Missing key',
      explanation: 'The program looked up a key that does not exist in the map/dictionary.',
      fix: 'Check the spelling of the key, or use a safe lookup such as get() in Python or containsKey() before indexing.',
    },
  },
  {
    test: /unterminated string|unclosed string|missing quote|eof in string/i,
    hint: {
      title: 'Unclosed string or character',
      explanation: 'A string or character literal was opened but never closed, so the rest of the file is treated as part of it.',
      fix: 'Add the matching quote before the end of the line, and escape any quote character inside the string.',
    },
  },
];

const GENERIC: LocalHint = {
  title: 'Read the first error line',
  explanation:
    'The raw compiler output is shown in the Errors tab. Compilers often report one real problem followed by a chain of follow-on messages.',
  fix: 'Start with the first error and the line just before it. Fix one thing, then run again — that keeps the feedback easy to follow.',
};

/**
 * A small, deterministic set of beginner hints used when Gemini is not
 * configured or temporarily unavailable. These are pattern-based, never
 * executed, and always shown as suggestions.
 */
export function buildLocalHints(
  errorText: string,
  locations: ErrorLocation[] = [],
): LocalHint[] {
  const text = typeof errorText === 'string' ? errorText : '';
  if (!text.trim()) return [];

  const hints: LocalHint[] = [];
  for (const rule of RULES) {
    if (rule.test.test(text)) hints.push(rule.hint);
    if (hints.length >= 4) break;
  }

  if (hints.length === 0) hints.push(GENERIC);

  if (locations.length > 0) {
    const first = locations[0];
    hints.unshift({
      title: `Start at line ${first.line}`,
      explanation:
        'The compiler output points at this line. Errors near the top of a file can make later lines look broken even when they are fine.',
      fix: 'Open that line in the editor and compare it with the lines directly above it. Then fix one issue and run again.',
    });
  }

  return hints.slice(0, 4);
}
