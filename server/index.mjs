import express from 'express';
import nodemailer from 'nodemailer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config, LANGUAGE_MAP } from './config.mjs';
import { AppError, SandboxError } from './lib/errors.mjs';
import { aiLimiter, contactLimiter, runLimiter } from './lib/rateLimit.mjs';
import { supportedLanguages, validateAiRequest, validateRunRequest } from './lib/validation.mjs';
import { runWithPiston } from './providers/piston.mjs';
import { runWithJudge0 } from './providers/judge0.mjs';
import { runWithGodbolt } from './providers/godbolt.mjs';
import { reviewWithGemini } from './ai/gemini.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === '1' || Boolean(process.env.VERCEL) ? 1 : false);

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

app.use((req, _res, next) => {
  // Vercel's Node runtime may pre-parse JSON before handing off to Express.
  if (req.readableEnded && req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    req._body = true;
  }
  next();
});
app.use(express.json({ limit: '80kb' }));

app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    status: 'ok',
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

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

app.post('/api/contact', contactLimiter, async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      throw new AppError('Invalid submission.', { status: 400, code: 'SPAM_DETECTED' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : 'General question';
    const language = typeof body.language === 'string' ? body.language.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || name.length > 120) {
      throw new AppError('Please tell us your name (max 120 characters).', {
        status: 400,
        code: 'INVALID_NAME',
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new AppError('Please enter a valid email address.', {
        status: 400,
        code: 'INVALID_EMAIL',
      });
    }
    if (topic.length > 120) {
      throw new AppError('Please choose a shorter topic.', {
        status: 400,
        code: 'INVALID_TOPIC',
      });
    }
    if (language.length > 60) {
      throw new AppError('Please choose a shorter language name.', {
        status: 400,
        code: 'INVALID_LANGUAGE',
      });
    }
    if (message.length < 10 || message.length > 5000) {
      throw new AppError('Message must be between 10 and 5000 characters.', {
        status: 400,
        code: 'INVALID_MESSAGE',
      });
    }

    const {
      recipient,
      from: fromAddress,
      resendApiKey,
      gmailUser,
      gmailAppPassword,
      web3formsKey,
      formspreeEndpoint,
    } = config.contact;
    const subject = 'New message from CodeLearn Contact Form';
    const plainText = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Topic: ${topic || 'General question'}`,
      `Language: ${language || '(not specified)'}`,
      '',
      'Message:',
      message,
    ].join('\n');
    const html = `
      <div style="font-family:sans-serif;line-height:1.6;color:#111">
        <h2>${subject}</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Topic:</strong> ${escapeHtml(topic || 'General question')}</p>
        <p><strong>Language:</strong> ${escapeHtml(language || '(not specified)')}</p>
        <hr />
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      </div>
    `;

    res.setHeader('Cache-Control', 'no-store');

    if (resendApiKey) {
      let upstream;
      try {
        upstream = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [recipient],
            reply_to: email,
            subject,
            text: plainText,
            html,
          }),
          signal: AbortSignal.timeout(15000),
        });
      } catch (error) {
        console.error('[contact] Resend request failed:', error?.message || error);
        throw new AppError(
          'We could not send your message right now. Please use the email link below or try again in a moment.',
          { status: 502, code: 'DELIVERY_FAILED' },
        );
      }

      const data = await upstream.json().catch(() => null);
      if (!upstream.ok) {
        console.error(
          '[contact] Resend rejected the message:',
          upstream.status,
          data?.message || data?.error?.message || 'unknown error',
        );
        throw new AppError(
          'We could not send your message right now. Please use the email link below or try again in a moment.',
          { status: 502, code: 'DELIVERY_FAILED' },
        );
      }

      res.json({ ok: true, delivered: true, provider: 'resend', id: data?.id });
      return;
    }

    if (gmailUser && gmailAppPassword) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: gmailUser, pass: gmailAppPassword },
      });
      await transporter.sendMail({
        from: `"CodeLearn Contact" <${gmailUser}>`,
        to: recipient,
        replyTo: email,
        subject,
        text: plainText,
        html,
      });
      res.json({ ok: true, delivered: true, provider: 'gmail' });
      return;
    }

    if (formspreeEndpoint) {
      const upstream = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name,
          email,
          topic,
          language,
          message,
          _replyto: email,
          _subject: subject,
        }),
      });
      if (!upstream.ok) {
        throw new AppError('Could not deliver your message. Please try again.', {
          status: 502,
          code: 'DELIVERY_FAILED',
        });
      }
      res.json({ ok: true, delivered: true });
      return;
    }

    if (web3formsKey) {
      const upstream = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3formsKey,
          to: recipient,
          subject,
          from_name: name,
          replyto: email,
          email,
          message: plainText,
        }),
      });
      const data = await upstream.json().catch(() => null);
      if (!upstream.ok || !data?.success) {
        throw new AppError('Could not deliver your message. Please try again.', {
          status: 502,
          code: 'DELIVERY_FAILED',
        });
      }
      res.json({ ok: true, delivered: true });
      return;
    }

    throw new AppError(
      `Email delivery is not configured yet. Add RESEND_API_KEY to the server environment, or email ${recipient} directly.`,
      { status: 503, code: 'EMAIL_NOT_CONFIGURED' },
    );
  } catch (error) {
    next(error);
  }
});

app.post('/api/language-request', contactLimiter, async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      throw new AppError('Invalid submission.', { status: 400, code: 'SPAM_DETECTED' });
    }

    const language = typeof body.language === 'string' ? body.language.trim() : '';
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';

    if (language.length < 2 || language.length > 40) {
      throw new AppError('Language name must be between 2 and 40 characters.', {
        status: 400,
        code: 'INVALID_LANGUAGE_REQUEST',
      });
    }
    if (reason.length > 240) {
      throw new AppError('Reason must be 240 characters or fewer.', {
        status: 400,
        code: 'INVALID_REASON_LENGTH',
      });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new AppError('Please enter a valid email address.', {
        status: 400,
        code: 'INVALID_EMAIL',
      });
    }

    const { recipient, web3formsKey, formspreeEndpoint } = config.contact;
    res.setHeader('Cache-Control', 'no-store');

    if (formspreeEndpoint) {
      const upstream = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          language,
          reason: reason || '(none provided)',
          email: email || '(not provided)',
          _replyto: email || undefined,
          _subject: `CodeLearn language request: ${language}`,
          recipient,
        }),
      });
      if (!upstream.ok) {
        throw new AppError('Could not deliver the language request. Please try again.', {
          status: 502,
          code: 'DELIVERY_FAILED',
        });
      }
      res.json({ ok: true, delivered: true });
      return;
    }

    if (web3formsKey) {
      const upstream = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3formsKey,
          to: recipient,
          subject: `CodeLearn language request: ${language}`,
          from_name: 'CodeLearn Language Request',
          ...(email ? { replyto: email, email } : {}),
          message: [
            `Requested language: ${language}`,
            `Why: ${reason || '(none provided)'}`,
            `Reply email: ${email || '(not provided)'}`,
          ].join('\n'),
        }),
      });
      const data = await upstream.json().catch(() => null);
      if (!upstream.ok || !data?.success) {
        throw new AppError('Could not deliver the language request. Please try again.', {
          status: 502,
          code: 'DELIVERY_FAILED',
        });
      }
      res.json({ ok: true, delivered: true });
      return;
    }

    throw new AppError(
      'Language request email delivery is not configured yet. Use the pre-filled email fallback or try again.',
      { status: 503, code: 'DELIVERY_NOT_CONFIGURED' },
    );
  } catch (error) {
    next(error);
  }
});

// Serve the production build from the same server when it exists outside Vercel.
if (!process.env.VERCEL && fs.existsSync(distDir)) {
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
