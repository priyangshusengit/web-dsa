import 'dotenv/config';

function numberEnv(name, fallback) {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const judge0ApiKey = process.env.JUDGE0_API_KEY || '';
// With a RapidAPI key, default to the RapidAPI host. Without one, use the free
// Judge0 CE instance (or a self-hosted URL from JUDGE0_BASE_URL).
const judge0BaseUrl =
  process.env.JUDGE0_BASE_URL ||
  (judge0ApiKey ? 'https://judge0-ce.p.rapidapi.com' : 'https://ce.judge0.com');

const defaultExecutionProvider = process.env.PISTON_BASE_URL ? 'piston' : 'godbolt';
const defaultAllowedOrigins = [
  'https://web-dsa-khaki.vercel.app',
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(process.env.VERCEL_BRANCH_URL ? [`https://${process.env.VERCEL_BRANCH_URL}`] : []),
];

export const config = {
  port: numberEnv('PORT', 8787),
  nodeEnv: process.env.NODE_ENV || 'development',

  executionProvider: (process.env.EXECUTION_PROVIDER || defaultExecutionProvider).toLowerCase(),

  piston: {
    // The public Piston API became whitelist-only in Feb 2026, so the default
    // points at a local self-hosted Piston instance. See README.md.
    baseUrl: (process.env.PISTON_BASE_URL || 'http://localhost:2000/api/v2').replace(/\/$/, ''),
    apiKey: process.env.PISTON_API_KEY || '',
  },

  judge0: {
    baseUrl: judge0BaseUrl.replace(/\/$/, ''),
    apiKey: judge0ApiKey,
    host: process.env.JUDGE0_HOST || (judge0ApiKey ? 'judge0-ce.p.rapidapi.com' : ''),
  },

  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  },

  contact: {
    recipient: process.env.CONTACT_TO_EMAIL || 'senupriyangshu@gmail.com',
    from: process.env.CONTACT_FROM_EMAIL || 'CodeLearn <onboarding@resend.dev>',
    resendApiKey: process.env.RESEND_API_KEY || '',
    // Optional legacy fallbacks. Resend is the recommended provider.
    gmailUser: process.env.GMAIL_USER || '',
    gmailAppPassword: process.env.GMAIL_APP_PASSWORD || '',
    web3formsKey: process.env.WEB3FORMS_ACCESS_KEY || '',
    formspreeEndpoint: process.env.FORMSPREE_ENDPOINT || '',
  },

  limits: {
    maxSourceBytes: numberEnv('MAX_SOURCE_BYTES', 200 * 1024),
    maxStdinBytes: numberEnv('MAX_STDIN_BYTES', 10 * 1024),
    maxErrorBytes: numberEnv('MAX_ERROR_BYTES', 20 * 1024),
    runTimeoutMs: numberEnv('RUN_TIMEOUT_MS', 8000),
    providerTimeoutMs: numberEnv('PROVIDER_TIMEOUT_MS', 20000),
    rateWindowMs: numberEnv('RATE_LIMIT_WINDOW_MS', 60 * 1000),
    rateMax: numberEnv('RATE_LIMIT_MAX', 20),
    aiRateMax: numberEnv('AI_RATE_LIMIT_MAX', 10),
  },

  allowedOrigins: Array.from(
    new Set([
      ...defaultAllowedOrigins,
      ...(process.env.ALLOWED_ORIGINS || '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
    ]),
  ),
};

/**
 * Frontend language id -> sandbox provider metadata.
 * Add new languages here (and a starter template on the client).
 */
export const LANGUAGE_MAP = {
  python: {
    label: 'Python',
    piston: 'python',
    judge0: 71,
    extension: '.py',
  },
  javascript: {
    label: 'JavaScript',
    piston: 'javascript',
    judge0: 63,
    extension: '.js',
  },
  typescript: {
    label: 'TypeScript',
    piston: 'typescript',
    judge0: 74,
    extension: '.ts',
  },
  java: {
    label: 'Java',
    piston: 'java',
    judge0: 62,
    extension: '.java',
  },
  c: {
    label: 'C',
    piston: 'c',
    judge0: 50,
    extension: '.c',
  },
  cpp: {
    label: 'C++',
    piston: 'c++',
    judge0: 54,
    extension: '.cpp',
  },
  csharp: {
    label: 'C#',
    piston: 'csharp',
    judge0: 51,
    extension: '.cs',
  },
  go: {
    label: 'Go',
    piston: 'go',
    judge0: 60,
    extension: '.go',
  },
  rust: {
    label: 'Rust',
    piston: 'rust',
    judge0: 73,
    extension: '.rs',
  },
  php: {
    label: 'PHP',
    piston: 'php',
    judge0: 68,
    extension: '.php',
  },
  ruby: {
    label: 'Ruby',
    piston: 'ruby',
    judge0: 72,
    extension: '.rb',
  },
  kotlin: {
    label: 'Kotlin',
    piston: 'kotlin',
    judge0: 78,
    extension: '.kt',
  },
  swift: {
    label: 'Swift',
    piston: 'swift',
    judge0: 83,
    extension: '.swift',
  },
  dart: {
    label: 'Dart',
    piston: 'dart',
    judge0: 84,
    extension: '.dart',
  },
  scala: {
    label: 'Scala',
    piston: 'scala',
    judge0: 81,
    extension: '.scala',
  },
  perl: {
    label: 'Perl',
    piston: 'perl',
    judge0: 85,
    extension: '.pl',
  },
  r: {
    label: 'R',
    piston: 'r',
    judge0: 80,
    extension: '.R',
  },
  matlab: {
    label: 'MATLAB / Octave',
    piston: 'octave',
    judge0: null,
    extension: '.m',
  },
  haskell: {
    label: 'Haskell',
    piston: 'haskell',
    judge0: 61,
    extension: '.hs',
  },
  sql: {
    label: 'SQL (SQLite)',
    piston: 'sqlite3',
    judge0: 82,
    extension: '.sql',
  },
};
