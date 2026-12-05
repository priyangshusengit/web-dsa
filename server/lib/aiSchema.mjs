import { AiParseError } from './errors.mjs';

function cleanText(value, max, { preserveIndent = false } = {}) {
  if (typeof value !== 'string') return '';
  const cleaned = value.replace(/\u0000/g, '');
  if (preserveIndent) {
    return cleaned
      .replace(/^(?:[ \t]*\r?\n)+/, '')
      .replace(/\s+$/, '')
      .slice(0, max);
  }
  return cleaned.slice(0, max).trim();
}

function finiteInt(value, { min = 1, max = 2_000_000, fallback = null } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  const rounded = Math.trunc(number);
  if (rounded < min || rounded > max) return fallback;
  return rounded;
}

export function extractJsonObject(text) {
  if (typeof text !== 'string') throw new AiParseError('The AI returned an empty response.');
  let value = text.trim();
  value = value.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const start = value.indexOf('{');
  const end = value.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new AiParseError('The AI response did not contain a JSON object.');
  }
  try {
    return JSON.parse(value.slice(start, end + 1));
  } catch {
    throw new AiParseError('The AI response was not valid JSON.');
  }
}

export function normalizeAiReview(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new AiParseError('The AI response had an unexpected shape.');
  }

  const statusSummary = cleanText(raw.status_summary, 700);
  if (!statusSummary) {
    throw new AiParseError('The AI response was missing a summary.');
  }

  const errors = Array.isArray(raw.errors)
    ? raw.errors
        .slice(0, 10)
        .map((item) => {
          if (!item || typeof item !== 'object') return null;
          const line = finiteInt(item.line, { fallback: null });
          const whatWentWrong = cleanText(item.what_went_wrong, 3000);
          if (!line || !whatWentWrong) return null;
          const column = finiteInt(item.column, { fallback: null });
          return {
            line,
            column: column && column > 0 ? column : null,
            error_type: cleanText(item.error_type, 80) || 'Error',
            what_went_wrong: whatWentWrong,
            why_it_happened: cleanText(item.why_it_happened, 2500),
            fix_suggestion: cleanText(item.fix_suggestion, 2500),
            corrected_line: cleanText(item.corrected_line, 4000, { preserveIndent: true }),
            correct_syntax_example: cleanText(item.correct_syntax_example, 4000, {
              preserveIndent: true,
            }),
          };
        })
        .filter(Boolean)
    : [];

  const tips = Array.isArray(raw.tips)
    ? raw.tips
        .slice(0, 8)
        .map((tip) => cleanText(tip, 400))
        .filter(Boolean)
    : [];

  const fixedCode = cleanText(raw.fixed_code, 120_000, { preserveIndent: true });
  return {
    status_summary: statusSummary,
    errors,
    fixed_code: fixedCode,
    tips,
  };
}
