import type { LanguageId } from '../data/types';

export type TokenType =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'number'
  | 'comment'
  | 'function'
  | 'operator'
  | 'meta';

export interface Token {
  text: string;
  type: TokenType;
}

const KEYWORDS = new Set([
  'if', 'else', 'elif', 'then', 'end', 'for', 'while', 'do', 'switch', 'case', 'default',
  'break', 'continue', 'return', 'function', 'def', 'fn', 'func', 'lambda', 'class', 'struct',
  'interface', 'extends', 'implements', 'public', 'private', 'protected', 'static', 'final',
  'void', 'int', 'long', 'short', 'double', 'float', 'char', 'bool', 'boolean', 'string',
  'number', 'true', 'false', 'null', 'nil', 'None', 'True', 'False', 'nullptr', 'this', 'super',
  'new', 'delete', 'const', 'let', 'var', 'import', 'from', 'export', 'package', 'using',
  'namespace', 'include', 'in', 'of', 'is', 'not', 'and', 'or', 'as', 'try', 'catch', 'finally',
  'throw', 'async', 'await', 'yield', 'match', 'when', 'foreach', 'each', 'range', 'len', 'print',
  'console', 'log', 'System', 'out', 'println', 'printf', 'cout', 'endl', 'vector', 'map', 'set',
  'stack', 'queue', 'deque', 'list', 'array', 'record', 'type', 'procedure', 'begin', 'repeat',
  'until', 'module', 'where', 'letrec', 'int64', 'uint', 'rune', 'byte', 'error', 'interface{}',
  'make', 'append', 'cap', 'copy', 'panic', 'defer', 'go', 'select', 'chan', 'fallthrough',
  'unsigned', 'signed', 'size_t', 'auto', 'template', 'typename', 'operator', 'virtual', 'override',
  'readonly', 'namespace', 'get', 'set', 'value', 'key', 'id', 'done', 'next', 'head', 'tail',
]);

const HASH_COMMENT_LANGUAGES = new Set<LanguageId>([
  'python', 'ruby', 'r', 'perl', 'php', 'haskell',
]);

const DASH_COMMENT_LANGUAGES = new Set<LanguageId>(['sql', 'haskell']);

function commentMarkers(language: LanguageId): string[] {
  if (language === 'matlab') return ['%'];
  const markers: string[] = [];
  if (HASH_COMMENT_LANGUAGES.has(language)) markers.push('#');
  if (DASH_COMMENT_LANGUAGES.has(language)) markers.push('--');
  if (!['python', 'ruby', 'r', 'perl', 'matlab', 'sql', 'haskell'].includes(language)) {
    markers.push('//');
  }
  return markers;
}

/** Finds the first comment marker that is not inside a quoted string. */
function findCommentIndex(line: string, markers: string[]): number {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quote) {
      if (char === '\\') {
        i++;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      continue;
    }
    for (const marker of markers) {
      if (line.startsWith(marker, i)) return i;
    }
  }
  return -1;
}

const TOKEN_PATTERN =
  /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)|(\s+)|([{}()[\];,.<>+\-*/%=&|!?:~^]+)|([\s\S])/g;

export function tokenizeLine(line: string, language: LanguageId): Token[] {
  const trimmed = line.trimStart();

  if ((language === 'c' || language === 'cpp') && trimmed.startsWith('#')) {
    return [{ text: line, type: 'meta' }];
  }

  const commentIndex = findCommentIndex(line, commentMarkers(language));
  const codePart = commentIndex >= 0 ? line.slice(0, commentIndex) : line;
  const commentPart = commentIndex >= 0 ? line.slice(commentIndex) : '';
  const tokens: Token[] = [];
  let match: RegExpExecArray | null;

  TOKEN_PATTERN.lastIndex = 0;
  while ((match = TOKEN_PATTERN.exec(codePart)) !== null) {
    const [text, stringToken, numberToken, identifier, space, operator] = match;

    if (stringToken) {
      tokens.push({ text, type: 'string' });
    } else if (numberToken) {
      tokens.push({ text, type: 'number' });
    } else if (identifier) {
      const rest = codePart.slice((match.index ?? 0) + identifier.length);
      if (KEYWORDS.has(identifier)) {
        tokens.push({ text, type: 'keyword' });
      } else if (/^\s*\(/.test(rest)) {
        tokens.push({ text, type: 'function' });
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(identifier)) {
        tokens.push({ text, type: 'keyword' });
      } else {
        tokens.push({ text, type: 'plain' });
      }
    } else if (space) {
      tokens.push({ text, type: 'plain' });
    } else if (operator) {
      tokens.push({ text, type: 'operator' });
    } else {
      tokens.push({ text, type: 'plain' });
    }
  }

  if (commentPart) tokens.push({ text: commentPart, type: 'comment' });
  return tokens;
}

export function highlightCode(code: string, language: LanguageId): Token[][] {
  return code.split('\n').map((line) => tokenizeLine(line, language));
}
