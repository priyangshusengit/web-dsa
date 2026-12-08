import type { AiDebugRequest, AiReview, FinishedRunStatus, RunResult } from './types';
import { parseAiReview } from './aiValidation';

export interface CompilerHealth {
  aiConfigured: boolean;
  executionProvider: string;
}

export function apiUrl(path: string, baseOverride?: string): string {
  const rawBase =
    baseOverride ??
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_URL ??
    '';
  const base = rawBase.trim().replace(/\/+$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${normalized}` : normalized;
}

const RUN_STATUSES: FinishedRunStatus[] = [
  'Success',
  'Compile Error',
  'Runtime Error',
  'Time Limit Exceeded',
];

export class CompilerApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 0, code = 'NETWORK_ERROR') {
    super(message);
    this.name = 'CompilerApiError';
    this.status = status;
    this.code = code;
  }
}

async function readError(response: Response): Promise<{ message: string; code: string }> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === 'object') {
      const error = (data as { error?: unknown }).error;
      if (error && typeof error === 'object') {
        const message = (error as { message?: unknown }).message;
        const code = (error as { code?: unknown }).code;
        if (typeof message === 'string' && message.trim()) {
          return {
            message,
            code: typeof code === 'string' && code.trim() ? code : 'REQUEST_FAILED',
          };
        }
      }
      const message = (data as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim()) {
        return { message, code: 'REQUEST_FAILED' };
      }
    }
  } catch {
    // Fall through to the status-based message.
  }
  if (response.status === 404) {
    return {
      message:
        'The compiler backend API was not found (404). Make sure the Vercel /api functions or backend server are running, then press Retry.',
      code: 'NETWORK_ERROR',
    };
  }
  if (response.status === 413) {
    return {
      message: 'That program is too large to run. Keep source under 200 KB.',
      code: 'REQUEST_FAILED',
    };
  }
  if (response.status === 429) {
    return {
      message: 'Too many runs right now. Wait a moment and try again.',
      code: 'REQUEST_FAILED',
    };
  }
  if (response.status === 502 || response.status === 503 || response.status === 504) {
    return {
      message: 'Could not reach the compiler backend. Make sure the backend is online and try again.',
      code: 'NETWORK_ERROR',
    };
  }
  if (response.status >= 500) {
    return {
      message: 'The compiler service is having trouble. Make sure the backend is running and try again.',
      code: 'NETWORK_ERROR',
    };
  }
  return {
    message: `The compiler request failed (${response.status}).`,
    code: 'REQUEST_FAILED',
  };
}

function parseRunResult(payload: unknown): RunResult {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new CompilerApiError('The compiler returned an unexpected response.', 502, 'BAD_RESPONSE');
  }
  const value = payload as Record<string, unknown>;
  const status = RUN_STATUSES.includes(value.status as FinishedRunStatus)
    ? (value.status as FinishedRunStatus)
    : null;
  if (!status) {
    throw new CompilerApiError('The compiler returned an unknown status.', 502, 'BAD_RESPONSE');
  }
  return {
    status,
    stdout: typeof value.stdout === 'string' ? value.stdout : '',
    stderr: typeof value.stderr === 'string' ? value.stderr : '',
    compile_output: typeof value.compile_output === 'string' ? value.compile_output : '',
    exit_code: typeof value.exit_code === 'number' ? value.exit_code : null,
    time: typeof value.time === 'number' ? value.time : null,
    memory: typeof value.memory === 'number' ? value.memory : null,
    provider: typeof value.provider === 'string' ? value.provider : undefined,
  };
}

async function postJson(url: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new CompilerApiError(
      'Could not reach the compiler service. Start the backend with "npm run dev" (or "npm run server:dev") and try again.',
      0,
      'NETWORK_ERROR',
    );
  }
  if (!response.ok) {
    const parsed = await readError(response);
    throw new CompilerApiError(
      parsed.message,
      response.status,
      parsed.code === 'BACKEND_OFFLINE' ? 'NETWORK_ERROR' : parsed.code,
    );
  }
  return response;
}

export async function getCompilerHealth(signal?: AbortSignal): Promise<CompilerHealth> {
  let response: Response;
  try {
    response = await fetch(apiUrl('/api/health'), { signal, cache: 'no-store' });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new CompilerApiError(
      'Could not reach the compiler backend. Make sure the backend is running and click Retry.',
      0,
      'NETWORK_ERROR',
    );
  }
  if (!response.ok) {
    throw new CompilerApiError(
      `The compiler backend health check failed (${response.status}).`,
      response.status,
      'HEALTH_FAILED',
    );
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new CompilerApiError('The compiler backend returned invalid JSON.', 502, 'BAD_RESPONSE');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new CompilerApiError('The compiler backend returned an unexpected response.', 502, 'BAD_RESPONSE');
  }
  const value = data as Record<string, unknown>;
  if (value.ok === false) {
    throw new CompilerApiError('The compiler backend reported an unhealthy status.', 503, 'HEALTH_FAILED');
  }
  return {
    aiConfigured: Boolean(value.aiConfigured),
    executionProvider:
      typeof value.executionProvider === 'string' ? value.executionProvider : 'unknown',
  };
}

export async function runCode(
  payload: { language: string; source: string; stdin: string },
  signal?: AbortSignal,
): Promise<RunResult> {
  const response = await postJson(apiUrl('/api/run'), payload, signal);
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new CompilerApiError('The compiler returned invalid JSON.', 502, 'BAD_RESPONSE');
  }
  return parseRunResult(data);
}

export async function requestAiReview(
  payload: AiDebugRequest,
  signal?: AbortSignal,
): Promise<AiReview> {
  const response = await postJson(apiUrl('/api/ai-debug'), payload, signal);
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new CompilerApiError('The AI reviewer returned invalid JSON.', 502, 'BAD_RESPONSE');
  }
  const reviewValue =
    data && typeof data === 'object' ? (data as { review?: unknown }).review : undefined;
  const review = parseAiReview(reviewValue);
  if (!review) {
    throw new CompilerApiError(
      'The AI reviewer returned an unexpected response. Please try again.',
      502,
      'BAD_AI_RESPONSE',
    );
  }
  return review;
}
