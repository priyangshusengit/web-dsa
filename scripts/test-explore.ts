import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALGORITHMS } from '../src/data/algorithms/index';
import { isCompilerLanguage } from '../src/features/compiler/languages';

interface ExploreExample {
  id: string;
  title: string;
  language: string;
  code: string;
  stdin: string;
  expectedOutput?: string;
}

interface RunOutcome {
  httpStatus: number;
  status: string;
  stdout: string;
  stderr: string;
  compileOutput: string;
  exitCode: number | null;
  timeMs: number;
  error?: string;
}

interface ExampleResult extends ExploreExample {
  outcome: RunOutcome;
  ok: boolean;
  failureReasons: string[];
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.EXPLORE_PORT || 8787);
const BASE_URL = (process.env.EXPLORE_API_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = Number(process.env.EXPLORE_TIMEOUT_MS || 60_000);
const DELAY_MS = Number(process.env.EXPLORE_DELAY_MS || 60);
const MAX_RETRIES = Number(process.env.EXPLORE_RETRIES || 6);
const ONLY = (process.env.EXPLORE_ONLY || '').trim().toLowerCase();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/api/health`, {
      signal: AbortSignal.timeout(3_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function startBackendIfNeeded(): Promise<ChildProcess | null> {
  if (await healthCheck()) return null;

  const child = spawn(process.execPath, ['server/index.mjs'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(PORT),
      // The script exercises the real /api/run route and sandbox provider.
      // Raise only the local per-IP request cap so the full library can be audited
      // in one pass; 429 retries below still protect runs against an existing server.
      RATE_LIMIT_MAX: process.env.EXPLORE_RATE_LIMIT_MAX || '1000',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let output = '';
  child.stdout?.on('data', (chunk) => {
    output += chunk.toString();
  });
  child.stderr?.on('data', (chunk) => {
    output += chunk.toString();
  });

  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Backend exited early (${child.exitCode}):\n${output}`);
    }
    if (await healthCheck()) return child;
    await sleep(250);
  }
  child.kill();
  throw new Error(`Backend did not start on ${BASE_URL} within 20s:\n${output}`);
}

function retryDelayMs(response: Response | null, attempt: number): number {
  if (response) {
    const retryAfter = response.headers.get('retry-after');
    if (retryAfter) {
      const seconds = Number(retryAfter);
      if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, 60_000);
    }
    const resetHeader =
      response.headers.get('ratelimit-reset') || response.headers.get('x-ratelimit-reset');
    const match = resetHeader?.match(/(?:^|[;,]\s*)reset=(\d+)/i) || resetHeader?.match(/^\d+$/);
    if (match) {
      const seconds = Number(match[1]);
      if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000 + 250, 65_000);
    }
  }
  return Math.min(1_000 * 2 ** attempt, 15_000);
}

async function runExample(example: ExploreExample): Promise<RunOutcome> {
  const startedAt = performance.now();
  let lastError = '';

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    let response: Response | null = null;
    try {
      response = await fetch(`${BASE_URL}/api/run`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          language: example.language,
          source: example.code,
          stdin: example.stdin,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      if (name === 'TimeoutError' || name === 'AbortError') {
        return {
          httpStatus: 0,
          status: 'timeout',
          stdout: '',
          stderr: '',
          compileOutput: '',
          exitCode: null,
          timeMs: Math.round(performance.now() - startedAt),
          error: `Request timed out after ${REQUEST_TIMEOUT_MS} ms`,
        };
      }
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt < MAX_RETRIES) {
        await sleep(retryDelayMs(null, attempt));
        continue;
      }
      break;
    }

    const rawText = await response.text();
    let payload: Record<string, unknown> | null = null;
    try {
      payload = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
    } catch {
      payload = null;
    }

    if (response.status === 429 || response.status >= 500) {
      const message =
        (payload?.error as { message?: string } | undefined)?.message || rawText || response.statusText;
      lastError = `HTTP ${response.status}: ${message}`;
      if (attempt < MAX_RETRIES) {
        await sleep(retryDelayMs(response, attempt));
        continue;
      }
      return {
        httpStatus: response.status,
        status: response.status === 429 ? 'rate-limited' : 'error',
        stdout: '',
        stderr: '',
        compileOutput: '',
        exitCode: null,
        timeMs: Math.round(performance.now() - startedAt),
        error: lastError,
      };
    }

    if (!response.ok) {
      const message =
        (payload?.error as { message?: string } | undefined)?.message || rawText || response.statusText;
      return {
        httpStatus: response.status,
        status: 'error',
        stdout: '',
        stderr: '',
        compileOutput: '',
        exitCode: null,
        timeMs: Math.round(performance.now() - startedAt),
        error: `HTTP ${response.status}: ${message}`,
      };
    }

    const status = typeof payload?.status === 'string' ? payload.status : 'error';
    const rawExit = payload?.exit_code;
    return {
      httpStatus: response.status,
      status,
      stdout: typeof payload?.stdout === 'string' ? payload.stdout : '',
      stderr: typeof payload?.stderr === 'string' ? payload.stderr : '',
      compileOutput: typeof payload?.compile_output === 'string' ? payload.compile_output : '',
      exitCode: typeof rawExit === 'number' ? rawExit : null,
      timeMs: Math.round(performance.now() - startedAt),
    };
  }

  return {
    httpStatus: 0,
    status: 'error',
    stdout: '',
    stderr: '',
    compileOutput: '',
    exitCode: null,
    timeMs: Math.round(performance.now() - startedAt),
    error: lastError || 'Request failed',
  };
}

function collectExamples(): ExploreExample[] {
  const examples: ExploreExample[] = [];
  for (const algorithm of ALGORITHMS) {
    if (algorithm.status === 'coming-soon') continue;
    for (const [language, implementation] of Object.entries(algorithm.implementations)) {
      if (!implementation?.code?.trim()) continue;
      if (!isCompilerLanguage(language)) {
        throw new Error(
          `Explore example "${algorithm.id}" uses language "${language}", which is not a Compiler language id.`,
        );
      }
      if (ONLY && !algorithm.id.toLowerCase().includes(ONLY) && !language.includes(ONLY)) continue;
      examples.push({
        id: algorithm.id,
        title: algorithm.title,
        language,
        code: implementation.code,
        stdin: algorithm.sampleInput ?? '',
        expectedOutput: algorithm.expectedOutput,
      });
    }
  }
  return examples;
}

function evaluate(example: ExploreExample, outcome: RunOutcome): string[] {
  const reasons: string[] = [];
  if (outcome.error) reasons.push(outcome.error);
  if (outcome.status !== 'Success') reasons.push(`status=${outcome.status}`);
  if (outcome.exitCode !== 0) reasons.push(`exit_code=${outcome.exitCode ?? 'null'}`);
  if (!outcome.stdout.trim()) reasons.push('stdout is empty');
  if (example.expectedOutput !== undefined) {
    const normalize = (value: string) => value.replace(/\r\n/g, '\n').replace(/\s+$/, '');
    if (normalize(outcome.stdout) !== normalize(example.expectedOutput)) {
      reasons.push('stdout does not match expectedOutput');
    }
  }
  if (outcome.stderr.trim()) reasons.push('stderr is non-empty');
  if (outcome.compileOutput.trim()) reasons.push('compile_output is non-empty');
  return reasons;
}

function summarizeLine(value: string, max = 60): string {
  const firstLine = value.trim().split(/\r?\n/)[0] ?? '';
  return firstLine.length > max ? `${firstLine.slice(0, max - 1)}…` : firstLine;
}

async function main() {
  const examples = collectExamples();
  if (examples.length === 0) {
    console.error('No Explore examples matched.');
    process.exitCode = 1;
    return;
  }

  let backend: ChildProcess | null = null;
  const stopBackend = () => {
    if (backend && backend.exitCode === null) backend.kill();
  };
  process.on('exit', stopBackend);
  process.on('SIGINT', () => {
    stopBackend();
    process.exit(130);
  });
  process.on('SIGTERM', () => {
    stopBackend();
    process.exit(143);
  });

  try {
    backend = await startBackendIfNeeded();
    if (backend) {
      console.log(`Started temporary backend at ${BASE_URL} (provider via .env).`);
    } else {
      console.log(`Using running backend at ${BASE_URL}.`);
    }
    console.log(`Testing ${examples.length} Explore examples...\n`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
    return;
  }

  const results: ExampleResult[] = [];
  for (let index = 0; index < examples.length; index += 1) {
    const example = examples[index];
    const outcome = await runExample(example);
    const failureReasons = evaluate(example, outcome);
    const result: ExampleResult = {
      ...example,
      outcome,
      ok: failureReasons.length === 0,
      failureReasons,
    };
    results.push(result);

    const marker = result.ok ? 'PASS' : 'FAIL';
    const note = result.ok
      ? summarizeLine(outcome.stdout)
      : result.failureReasons.join('; ');
    console.log(
      `[${String(index + 1).padStart(3, '0')}/${examples.length}] ${marker} ${example.id} (${example.language}) exit=${outcome.exitCode ?? 'null'} ${outcome.timeMs}ms${note ? ` — ${note}` : ''}`,
    );
    if (index < examples.length - 1 && DELAY_MS > 0) await sleep(DELAY_MS);
  }

  const failures = results.filter((result) => !result.ok);
  const idWidth = Math.min(36, Math.max(7, ...results.map((result) => result.id.length)));
  console.log('\nSUMMARY TABLE');
  console.log(
    `${'EXAMPLE'.padEnd(idWidth)}  ${'LANG'.padEnd(10)}  ${'STATUS'.padEnd(21)}  ${'EXIT'.padStart(4)}  ${'TIME(ms)'.padStart(8)}  RESULT  STDOUT`,
  );
  console.log('-'.repeat(idWidth + 64));
  for (const result of results) {
    console.log(
      `${result.id.slice(0, idWidth).padEnd(idWidth)}  ${result.language.padEnd(10)}  ${result.outcome.status.padEnd(21)}  ${String(result.outcome.exitCode ?? 'null').padStart(4)}  ${String(result.outcome.timeMs).padStart(8)}  ${result.ok ? 'PASS  ' : 'FAIL  '}  ${summarizeLine(result.outcome.stdout, 40)}`,
    );
  }

  console.log('\nSUMMARY');
  console.log(
    `${results.length - failures.length}/${results.length} passed; ${failures.length} failed.`,
  );

  if (failures.length > 0) {
    console.log('\nFAILURES');
    for (const failure of failures) {
      console.log(`\n--- ${failure.id} [${failure.language}] ---`);
      console.log(`reasons: ${failure.failureReasons.join('; ')}`);
      console.log(`exit_code: ${failure.outcome.exitCode ?? 'null'}`);
      console.log(`status: ${failure.outcome.status}`);
      console.log(`stdout:\n${failure.outcome.stdout.slice(0, 1200)}`);
      console.log(`stderr:\n${failure.outcome.stderr.slice(0, 1200)}`);
      if (failure.outcome.compileOutput) {
        console.log(`compile_output:\n${failure.outcome.compileOutput.slice(0, 1200)}`);
      }
      if (failure.outcome.error) console.log(`error: ${failure.outcome.error}`);
    }
  }

  const reportPath = process.env.EXPLORE_REPORT;
  if (reportPath) {
    const fs = await import('node:fs/promises');
    await fs.writeFile(
      reportPath,
      JSON.stringify(
        results.map((result) => ({
          id: result.id,
          title: result.title,
          language: result.language,
          stdin: result.stdin,
          exitCode: result.outcome.exitCode,
          status: result.outcome.status,
          timeMs: result.outcome.timeMs,
          ok: result.ok,
          failureReasons: result.failureReasons,
          stdout: result.outcome.stdout,
          stderr: result.outcome.stderr,
          compileOutput: result.outcome.compileOutput,
        })),
        null,
        2,
      ),
      'utf8',
    );
    console.log(`\nDetailed report written to ${reportPath}`);
  }

  stopBackend();
  if (failures.length > 0) process.exitCode = 1;
}

void main();
