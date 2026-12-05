import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { config } from '../config.mjs';
import { SandboxError } from '../lib/errors.mjs';
import { normalizeResult } from '../lib/normalize.mjs';

const GODBOLT_BASE_URL = 'https://godbolt.org/api';
const MAX_LOCAL_OUTPUT_BYTES = 200_000;

const GODBOLT_COMPILERS = {
  python: 'python312',
  java: 'java2102',
  c: 'cg132',
  cpp: 'g132',
  csharp: 'dotnet90csharpmono',
  go: 'gl1238',
  rust: 'r1720',
  ruby: 'ruby347',
  kotlin: 'kotlinc2421',
  swift: 'swift642',
  dart: 'dart394',
  perl: 'perl5440',
  haskell: 'ghc984',
};

function joinStream(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return '';
  return `${lines.map((entry) => (typeof entry?.text === 'string' ? entry.text : '')).join('\n')}\n`;
}

function prepareSource(languageId, source) {
  if (languageId === 'java') {
    // Compiler Explorer saves Java code as example.java, so `public class Main`
    // fails javac's filename check unless `public` is dropped (line numbers stay identical).
    return source.replace(/\bpublic\s+(class\s+[A-Za-z_]\w*)/, '$1');
  }
  return source;
}

async function runIsolatedNode({ language, source, stdin }) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codelearn-node-'));
  const ext = language.id === 'typescript' ? '.ts' : '.js';
  const entryFile = path.join(tempDir, `main${ext}`);
  await fs.writeFile(entryFile, source, 'utf8');

  const startedAt = performance.now();

  try {
    return await new Promise((resolve) => {
      const child = spawn(
        process.execPath,
        ['--permission', `--allow-fs-read=${entryFile}`, '--no-warnings', entryFile],
        {
          cwd: tempDir,
          env: {},
          stdio: ['pipe', 'pipe', 'pipe'],
          windowsHide: true,
        },
      );

      let stdout = '';
      let stderr = '';
      let timedOut = false;
      let settled = false;

      const finish = (exitCode) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const elapsedMs = Math.round(performance.now() - startedAt);

        let status = 'Success';
        if (timedOut) status = 'Time Limit Exceeded';
        else if (exitCode !== 0) status = 'Runtime Error';

        resolve(
          normalizeResult({
            status,
            stdout,
            stderr,
            compileOutput: '',
            exitCode,
            time: elapsedMs / 1000,
            memory: null,
            provider: 'node-sandbox',
          }),
        );
      };

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill('SIGKILL');
      }, config.limits.runTimeoutMs);

      child.stdout.on('data', (chunk) => {
        if (stdout.length < MAX_LOCAL_OUTPUT_BYTES) {
          stdout += chunk.toString('utf8').slice(0, MAX_LOCAL_OUTPUT_BYTES - stdout.length);
        }
      });

      child.stderr.on('data', (chunk) => {
        if (stderr.length < MAX_LOCAL_OUTPUT_BYTES) {
          stderr += chunk.toString('utf8').slice(0, MAX_LOCAL_OUTPUT_BYTES - stderr.length);
        }
      });

      child.on('error', (err) => {
        stderr += err.message || 'Failed to launch Node sandbox.';
        finish(1);
      });

      child.on('close', (code) => {
        finish(code);
      });

      if (stdin) {
        child.stdin.write(stdin);
      }
      child.stdin.end();
    });
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export async function runWithGodbolt({ language, source, stdin }) {
  if (language.id === 'javascript' || language.id === 'typescript') {
    return runIsolatedNode({ language, source, stdin });
  }

  const compilerId = GODBOLT_COMPILERS[language.id];
  if (!compilerId) {
    throw new SandboxError(
      `${language.label} is not supported by the Godbolt sandbox provider yet. Switch EXECUTION_PROVIDER to piston (local Docker) or judge0, or choose Python, JavaScript, TypeScript, Java, C, C++, C#, Go, Rust, Ruby, Kotlin, Swift, Dart, Perl, or Haskell.`,
      { status: 400, code: 'UNSUPPORTED_LANGUAGE' },
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.limits.providerTimeoutMs);
  const startedAt = performance.now();

  try {
    const response = await fetch(`${GODBOLT_BASE_URL}/compiler/${compilerId}/compile`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        source: prepareSource(language.id, source),
        options: {
          userArguments: '',
          compilerOptions: {
            executorRequest: true,
          },
          executeParameters: {
            args: [],
            stdin: stdin || '',
          },
        },
      }),
      signal: controller.signal,
    });

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!response.ok || !data) {
      throw new SandboxError(
        `The sandbox returned an error (${response.status}). Please try again.`,
        { details: { provider: 'godbolt', status: response.status } },
      );
    }

    const build = data.buildResult;
    const compileFailed = Boolean(!data.didExecute && build && build.code !== 0);
    const timedOut = Boolean(data.timedOut || build?.timedOut);
    const stdout = joinStream(data.stdout);
    const stderr = compileFailed ? '' : joinStream(data.stderr);
    const compileOutput = compileFailed ? joinStream(build.stderr) || joinStream(data.stderr) : '';
    const exitCode = typeof data.code === 'number' ? data.code : null;
    const elapsedMs = Math.round(performance.now() - startedAt);

    let status = 'Success';
    if (compileFailed) status = 'Compile Error';
    else if (timedOut) status = 'Time Limit Exceeded';
    else if (exitCode !== 0) status = 'Runtime Error';

    return normalizeResult({
      status,
      stdout,
      stderr,
      compileOutput,
      exitCode,
      time: data.execTime != null ? Number(data.execTime) / 1000 : elapsedMs / 1000,
      memory: null,
      provider: 'godbolt',
    });
  } catch (error) {
    if (error instanceof SandboxError) throw error;
    if (error?.name === 'AbortError') {
      throw new SandboxError(
        'The sandbox took too long to respond. Please try again with a smaller program.',
        { details: { provider: 'godbolt', reason: 'timeout' } },
      );
    }
    throw new SandboxError(
      'Could not reach the sandbox service. Check your internet connection and try again.',
      { details: { provider: 'godbolt', reason: 'network' } },
    );
  } finally {
    clearTimeout(timer);
  }
}
