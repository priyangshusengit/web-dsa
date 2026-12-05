import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config, LANGUAGE_MAP } from './config.mjs';
import { AppError, SandboxError } from './lib/errors.mjs';
import { aiLimiter, runLimiter } from './lib/rateLimit.mjs';
import { supportedLanguages, validateAiRequest, validateRunRequest } from './lib/validation.mjs';
import { runWithPiston } from './providers/piston.mjs';
import { runWithJudge0 } from './providers/judge0.mjs';
import { runWithGodbolt } from './providers/godbolt.mjs';
import { reviewWithGemini } from './ai/gemini.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.use((req, res, next) => {
  const origin = req.headers.origin;
  let sameOrigin = false;
  if (origin) {
    try {
      sameOrigin = new URL(origin).host === req.headers.host;
    } catch {
      sameOrigin = false;
    }
  }
  const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');
  const allowed =
    !origin || sameOrigin || local || config.allowedOrigins.includes(origin);

  if (allowed && origin && !sameOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    if (!allowed) {
      res.status(403).json({
        error: { code: 'ORIGIN_NOT_ALLOWED', message: 'This origin is not allowed to use the compiler API.' },
      });
      return;
    }
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: '80kb' }));

app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    executionProvider: config.executionProvider,
    aiConfigured: Boolean(config.gemini.apiKey),
    supportedLanguages,
    limits: {
      maxSourceBytes: config.limits.maxSourceBytes,
      maxStdinBytes: config.limits.maxStdinBytes,
      timeoutMs: config.limits.runTimeoutMs,
    },
  });
});

app.get('/api/languages', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.json({
    languages: Object.entries(LANGUAGE_MAP).map(([id, value]) => ({
      id,
      label: value.label,
      extension: value.extension,
    })),
  });
});

app.post('/api/run', runLimiter, async (req, res, next) => {
  try {
    const { language, source, stdin } = validateRunRequest(req.body);
    res.setHeader('Cache-Control', 'no-store');

    let result;
    if (config.executionProvider === 'piston') {
      result = await runWithPiston({ language, source, stdin });
    } else if (config.executionProvider === 'judge0') {
      result = await runWithJudge0({ language, source, stdin });
    } else if (config.executionProvider === 'godbolt') {
      result = await runWithGodbolt({ language, source, stdin });
    } else {
      throw new SandboxError(
        `Unknown EXECUTION_PROVIDER "${config.executionProvider}". Use "godbolt", "piston", or "judge0".`,
        { status: 500, code: 'BAD_PROVIDER_CONFIG' },
      );
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.post('/api/ai-debug', aiLimiter, async (req, res, next) => {
  try {
    const payload = validateAiRequest(req.body);
    res.setHeader('Cache-Control', 'no-store');
    const review = await reviewWithGemini(payload);
    res.json({ review });
  } catch (error) {
    next(error);
  }
});

// Serve the production build from the same server when it exists.
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((req, res) => {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'That API route does not exist.' },
  });
});

app.use((error, _req, res, _next) => {
  if (res.headersSent) return;

  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'The request body must be valid JSON.',
      },
    });
    return;
  }

  if (error?.type === 'entity.too.large') {
    res.status(413).json({
      error: {
        code: 'BODY_TOO_LARGE',
        message: 'The request body is too large. Keep source code under 50 KB.',
      },
    });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  console.error('[compiler] unexpected error:', error);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong on the server. Please try again.',
    },
  });
});

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  app.listen(config.port, () => {
    console.log(`Compiler API listening on http://localhost:${config.port}`);
    console.log(`Sandbox provider: ${config.executionProvider}`);
    console.log(`Gemini AI review: ${config.gemini.apiKey ? 'configured' : 'not configured'}`);
  });
}
