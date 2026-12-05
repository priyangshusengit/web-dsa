export class AppError extends Error {
  constructor(message, { status = 400, code = 'BAD_REQUEST', details } = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class SandboxError extends AppError {
  constructor(message, options = {}) {
    super(message, { status: 502, code: 'SANDBOX_ERROR', ...options });
    this.name = 'SandboxError';
  }
}

export class AiUnavailableError extends AppError {
  constructor(message, options = {}) {
    super(message, { status: 503, code: 'AI_UNAVAILABLE', ...options });
    this.name = 'AiUnavailableError';
  }
}

export class AiParseError extends AppError {
  constructor(message, options = {}) {
    super(message, { status: 502, code: 'AI_PARSE_ERROR', ...options });
    this.name = 'AiParseError';
  }
}
