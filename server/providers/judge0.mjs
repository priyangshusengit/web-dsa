import { config } from '../config.mjs';
import { SandboxError } from '../lib/errors.mjs';
import { friendlyProviderMessage, normalizeResult } from '../lib/normalize.mjs';

function decodeField(value) {
  return typeof value === 'string' ? value : '';
}

function statusFor(id, compileOutput, stderr) {
  if (id === 3) return 'Success';
  if (id === 5) return 'Time Limit Exceeded';
  if (id === 6) return 'Compile Error';
  if (id === 4) return 'Runtime Error';
  if (id >= 7 && id <= 14) return 'Runtime Error';
  if (compileOutput) return 'Compile Error';
  if (stderr) return 'Runtime Error';
  return 'Runtime Error';
}

export async function runWithJudge0({ language, source, stdin }) {
  if (!language.judge0) {
    throw new SandboxError(
      `${language.label} is not available with the Judge0 provider. Switch EXECUTION_PROVIDER to piston or choose another language.`,
      { status: 400, code: 'UNSUPPORTED_LANGUAGE' },
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.limits.providerTimeoutMs);
  const startedAt = performance.now();

  try {
    const headers = {
      'content-type': 'application/json',
    };
    if (config.judge0.apiKey) {
      headers['X-RapidAPI-Key'] = config.judge0.apiKey;
      headers['X-RapidAPI-Host'] = config.judge0.host;
    }

    const response = await fetch(
      `${config.judge0.baseUrl}/submissions?base64_encoded=false&wait=true&fields=*`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: source,
          language_id: language.judge0,
          stdin,
          cpu_time_limit: Math.max(1, Math.ceil(config.limits.runTimeoutMs / 1000)),
          wall_time_limit: Math.max(2, Math.ceil(config.limits.runTimeoutMs / 1000) + 1),
          memory_limit: 256000,
        }),
        signal: controller.signal,
      },
    );

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw new SandboxError(
        friendlyProviderMessage(response.status, data?.error || data?.message || text, 'judge0'),
        { details: { provider: 'judge0', status: response.status } },
      );
    }

    if (!data || !data.status) {
      throw new SandboxError(
        data?.message || 'The sandbox returned an unexpected response. Please try again.',
        { details: { provider: 'judge0' } },
      );
    }

    const stdout = decodeField(data.stdout);
    const stderr = decodeField(data.stderr);
    const compileOutput = decodeField(data.compile_output);
    const message = decodeField(data.message);
    const id = Number(data.status.id);
    const normalizedStatus = statusFor(id, compileOutput, stderr || message);
    const elapsedMs = Math.round(performance.now() - startedAt);

    return normalizeResult({
      status: normalizedStatus,
      stdout,
      stderr: stderr || (normalizedStatus === 'Runtime Error' ? message : ''),
      compileOutput,
      exitCode: data.exit_code ?? null,
      time: data.time != null ? Number(data.time) : elapsedMs / 1000,
      memory: data.memory ?? null,
      provider: 'judge0',
    });
  } catch (error) {
    if (error instanceof SandboxError) throw error;
    if (error?.name === 'AbortError') {
      throw new SandboxError(
        'The sandbox took too long to respond. Please try again with a smaller program.',
        { details: { provider: 'judge0', reason: 'timeout' } },
      );
    }
    throw new SandboxError(
      'Could not reach the sandbox service. Check your internet connection and try again.',
      { details: { provider: 'judge0', reason: 'network' } },
    );
  } finally {
    clearTimeout(timer);
  }
}
