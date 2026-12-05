import rateLimit from 'express-rate-limit';
import { config } from '../config.mjs';

function jsonLimiter(limit, message) {
  return rateLimit({
    windowMs: config.limits.rateWindowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message,
      },
    },
  });
}

export const runLimiter = jsonLimiter(
  config.limits.rateMax,
  'Too many runs from this address. Wait a minute and try again.',
);

export const aiLimiter = jsonLimiter(
  config.limits.aiRateMax,
  'Too many AI review requests. Wait a minute and try again.',
);

export const contactLimiter = jsonLimiter(
  6,
  'Too many language requests. Wait a minute and try again.',
);
