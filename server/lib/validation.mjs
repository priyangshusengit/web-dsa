import { config, LANGUAGE_MAP } from '../config.mjs';
import { AppError } from './errors.mjs';

const supportedLanguages = Object.keys(LANGUAGE_MAP);

export function byteLength(value) {
  return Buffer.byteLength(value, 'utf8');
}

function requireLanguage(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError('Choose a language before running code.', {
      code: 'LANGUAGE_REQUIRED',
    });
  }
  const id = value.trim().toLowerCase();
  const language = LANGUAGE_MAP[id];
  if (!language) {
    throw new AppError(
      `That language is not available in the compiler yet. Supported languages: ${supportedLanguages.join(', ')}.`,
      { code: 'UNSUPPORTED_LANGUAGE' },
    );
  }
  return { id, ...language };
}

function requireSource(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError('Write some code before pressing Run.', { code: 'SOURCE_REQUIRED' });
  }
  if (value.includes('\u0000')) {
    throw new AppError('The source code contains invalid null characters.', {
      code: 'INVALID_SOURCE',
    });
  }
  const size = byteLength(value);
  if (size > config.limits.maxSourceBytes) {
    throw new AppError(
      `Source code is too large. The limit is ${Math.round(config.limits.maxSourceBytes / 1024)} KB.`,
      { code: 'SOURCE_TOO_LARGE' },
    );
  }
  return value;
}

function optionalText(value, maxBytes, label) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') {
    throw new AppError(`${label} must be text.`, { code: 'INVALID_INPUT' });
  }
  if (byteLength(value) > maxBytes) {
    throw new AppError(
      `${label} is too large. The limit is ${Math.round(maxBytes / 1024)} KB.`,
      { code: 'INPUT_TOO_LARGE' },
    );
  }
  return value;
}

export function validateRunRequest(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('The run request is missing a JSON body.', { code: 'INVALID_BODY' });
  }
  const language = requireLanguage(body.language);
  const source = requireSource(body.source ?? body.code);
  const stdin = optionalText(body.stdin, config.limits.maxStdinBytes, 'Standard input');
  return { language, source, stdin };
}

export function validateAiRequest(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('The AI request is missing a JSON body.', { code: 'INVALID_BODY' });
  }
  const language = requireLanguage(body.language);
  const source = requireSource(body.source ?? body.code);
  const stdin = optionalText(body.stdin, config.limits.maxStdinBytes, 'Standard input');
  const errorText = optionalText(body.error, config.limits.maxErrorBytes, 'Error output');
  const stdout = optionalText(body.stdout, config.limits.maxErrorBytes, 'Program output');
  const expectedOutput = optionalText(
    body.expectedOutput,
    config.limits.maxErrorBytes,
    'Expected output',
  );
  const runStatus = typeof body.runStatus === 'string' ? body.runStatus.slice(0, 80) : 'Runtime Error';
  const mode = body.mode === 'improve' ? 'improve' : body.mode === 'logic' ? 'logic' : 'debug';

  return { language, source, stdin, errorText, stdout, expectedOutput, runStatus, mode };
}

export { supportedLanguages };
