import type { ErrorLocation } from './types';

const FILE_EXTENSIONS = [
  'py', 'js', 'mjs', 'cjs', 'ts', 'tsx', 'java', 'c', 'h', 'cpp', 'cc', 'cxx', 'cs', 'go',
  'rs', 'php', 'rb', 'kt', 'kts', 'swift', 'dart', 'scala', 'pl', 'pm', 'r', 'hs', 'sql', 'm',
].join('|');

const FILE_LINE_PATTERNS = [
  new RegExp(`([A-Za-z0-9_./\\\\-]+\\.(?:${FILE_EXTENSIONS}))\\s*\\((\\d+)\\s*,\\s*(\\d+)\\)`, 'g'),
  new RegExp(`([A-Za-z0-9_./\\\\-]+\\.(?:${FILE_EXTENSIONS})):(\\d+):(\\d+)`, 'g'),
  new RegExp(`([A-Za-z0-9_./\\\\-]+\\.(?:${FILE_EXTENSIONS})):(\\d+)`, 'g'),
];

const LINE_PATTERNS = [
  /File\s+"[^"]+",\s+line\s+(\d+)/gi,
  /on\s+line\s+(\d+)/gi,
  /\bat\s+[^\n]*?\s+line\s+(\d+)/gi,
  /\bline\s+(\d+)/gi,
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function messageForLine(text: string, index: number) {
  const start = text.lastIndexOf('\n', index) + 1;
  const end = text.indexOf('\n', index);
  const line = text.slice(start, end === -1 ? text.length : end).trim();
  if (/^File\s+"/.test(line)) {
    // Python tracebacks point at the source line first, then finish with the
    // actual exception at the end. Use that final exception as the message.
    const lines = text
      .slice(index)
      .split('\n')
      .map((value) => value.trim())
      .filter(Boolean);
    const exception = [...lines]
      .reverse()
      .find((value) => /^[A-Za-z_][\w.]*(?:Error|Exception|Warning)\b[: ]/.test(value));
    if (exception) return exception.slice(0, 500);
  }
  return line.slice(0, 500);
}

/**
 * Best-effort extraction of source positions from compiler/runtime output.
 * This is intentionally conservative: it only returns positions that look
 * plausible for the submitted file and clamps them to the editor's line count.
 */
export function parseErrorLocations(raw: string, source: string): ErrorLocation[] {
  const text = typeof raw === 'string' ? raw : '';
  if (!text.trim()) return [];

  const maxLines = Math.max(1, source.split('\n').length);
  const found = new Map<string, ErrorLocation>();

  for (const pattern of FILE_LINE_PATTERNS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const line = Number(match[2]);
      const column = match[3] ? Number(match[3]) : null;
      if (!Number.isFinite(line) || line < 1) continue;
      const safeLine = clamp(line, 1, maxLines);
      const key = `${safeLine}:${column ?? ''}`;
      if (!found.has(key)) {
        found.set(key, {
          line: safeLine,
          column: column && Number.isFinite(column) && column > 0 ? column : null,
          message: messageForLine(text, match.index ?? 0),
        });
      }
    }
  }

  if (found.size === 0) {
    for (const pattern of LINE_PATTERNS) {
      pattern.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(text)) !== null) {
        const line = Number(match[1]);
        if (!Number.isFinite(line) || line < 1) continue;
        const safeLine = clamp(line, 1, maxLines);
        const key = `${safeLine}:`;
        if (!found.has(key)) {
          found.set(key, {
            line: safeLine,
            column: null,
            message: messageForLine(text, match.index ?? 0),
          });
        }
      }
    }
  }

  return Array.from(found.values())
    .sort(
      (a, b) =>
        a.line - b.line ||
        (a.column ?? Number.MAX_SAFE_INTEGER) - (b.column ?? Number.MAX_SAFE_INTEGER),
    )
    .filter((location, index, list) => index === 0 || list[index - 1].line !== location.line)
    .slice(0, 12);
}

export function combinedErrorText(
  result: { stderr?: string; compile_output?: string } | null,
): string {
  if (!result) return '';
  return [result.compile_output, result.stderr]
    .filter((value): value is string => Boolean(value && value.trim()))
    .join('\n')
    .trim();
}

const CRASH_OUTPUT_PATTERN =
  /\b(?:SIGSEGV|SIGABRT|SIGFPE|SIGILL|SIGBUS|SIGKILL|SIGTRAP|segmentation fault|core dumped|addresssanitizer|stack smashing detected|runtime error:|panic:)\b/i;

/** True when sandbox output looks like a process crash rather than an exit(). */
export function isCrashOutput(text: string | null | undefined): boolean {
  return typeof text === 'string' && CRASH_OUTPUT_PATTERN.test(text);
}

/** POSIX-style shell exit codes (negative or 128+) usually mean a signal. */
export function isSignalExitCode(exitCode: number | null | undefined): boolean {
  return typeof exitCode === 'number' && Number.isFinite(exitCode) && (exitCode < 0 || exitCode >= 128);
}

export function formatSeconds(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  if (value < 1) return `${Math.round(value * 1000)} ms`;
  return `${value.toFixed(2)} s`;
}

export function formatMemory(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  if (value >= 1024) return `${(value / 1024).toFixed(1)} MB`;
  return `${Math.round(value)} KB`;
}
