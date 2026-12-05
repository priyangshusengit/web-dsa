import type { AiErrorSuggestion, AiReview } from './types';

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/\u0000/g, '').slice(0, max).trim() : '';
}

/**
 * Code fields must keep their leading indentation (critical for Python), but
 * leading blank lines and trailing whitespace are safe to remove.
 */
function codeText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\u0000/g, '')
    .replace(/^(?:[ \t]*\r?\n)+/, '')
    .replace(/\s+$/, '')
    .slice(0, max);
}

function positiveInt(value: unknown): number | null {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  const rounded = Math.trunc(number);
  return rounded >= 1 && rounded <= 2_000_000 ? rounded : null;
}

/**
 * Defence in depth: the server validates Gemini's JSON, and the client rejects
 * anything that does not match the expected shape before rendering it.
 */
export function parseAiReview(payload: unknown): AiReview | null {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const value = payload as Record<string, unknown>;
  const summary = text(value.status_summary, 800);
  if (!summary) return null;

  const errors: AiErrorSuggestion[] = [];
  if (Array.isArray(value.errors)) {
    for (const item of value.errors.slice(0, 10)) {
      if (!item || typeof item !== 'object') continue;
      const raw = item as Record<string, unknown>;
      const line = positiveInt(raw.line);
      const whatWentWrong = text(raw.what_went_wrong, 4000);
      if (!line || !whatWentWrong) continue;
      errors.push({
        line,
        column: positiveInt(raw.column),
        error_type: text(raw.error_type, 100) || 'Error',
        what_went_wrong: whatWentWrong,
        why_it_happened: text(raw.why_it_happened, 3000),
        fix_suggestion: text(raw.fix_suggestion, 3000),
        corrected_line: codeText(raw.corrected_line, 5000),
        correct_syntax_example: codeText(raw.correct_syntax_example, 5000),
      });
    }
  }

  const tips = Array.isArray(value.tips)
    ? value.tips.slice(0, 8).map((tip) => text(tip, 500)).filter(Boolean)
    : [];

  return {
    status_summary: summary,
    errors,
    fixed_code: codeText(value.fixed_code, 150_000),
    tips,
  };
}

export function hasAiReviewErrors(review: AiReview | null): boolean {
  return Boolean(review && review.errors.length > 0);
}

/**
 * AI suggestions are single-line patches by contract. Keep only the first
 * non-empty line so a bad response can never insert extra lines and shift the
 * rest of the learner's program.
 */
export function toSingleLine(value: string): string {
  const first = value
    .split(/\r?\n/)
    .find((line) => line.trim().length > 0 && !/^```/.test(line.trim()));
  // Preserve leading indentation: it is significant in Python and useful in
  // every language. Only trailing whitespace is removed.
  return (first ?? '').replace(/\s+$/, '').slice(0, 5000);
}

export function fixKey(line: number, correctedLine: string): string {
  return `${line}::${toSingleLine(correctedLine)}`;
}
