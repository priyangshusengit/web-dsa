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

function stripAnsi(value) {
  return typeof value === 'string' ? value.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '') : '';
}

function joinStream(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return '';
  return `${lines
    .map((entry) => stripAnsi(typeof entry?.text === 'string' ? entry.text : ''))
    .join('\n')}\n`;
}

function prepareSource(languageId, source) {
  if (languageId === 'java') {
    // Compiler Explorer saves Java code as example.java, so `public class Main`
    // fails javac's filename check unless `public` is dropped (line numbers stay identical).
    return source.replace(/\bpublic\s+(class\s+[A-Za-z_]\w*)/, '$1');
  }
  return source;
}

const SQL_RUNNER_TEMPLATE = (sqlSource) => `
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
const sql = ${JSON.stringify(sqlSource)};
const statements = [];
let current = '';
let inSingle = false;
let inDouble = false;
let inLineComment = false;
let inBlockComment = false;
for (let i = 0; i < sql.length; i++) {
  const ch = sql[i];
  const next = sql[i + 1] ?? '';
  if (inLineComment) {
    current += ch;
    if (ch === '\\n') inLineComment = false;
    continue;
  }
  if (inBlockComment) {
    current += ch;
    if (ch === '*' && next === '/') {
      current += '/';
      i++;
      inBlockComment = false;
    }
    continue;
  }
  if (!inSingle && !inDouble) {
    if (ch === '-' && next === '-') { inLineComment = true; current += ch; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; current += ch; continue; }
    if (ch === ';') {
      if (current.trim()) statements.push(current.trim());
      current = '';
      continue;
    }
  }
  if (ch === "'" && !inDouble) {
    if (inSingle && next === "'") { current += "''"; i++; continue; }
    inSingle = !inSingle;
  } else if (ch === '"' && !inSingle) {
    inDouble = !inDouble;
  }
  current += ch;
}
if (current.trim()) statements.push(current.trim());
for (const stmt of statements) {
  const prepared = db.prepare(stmt);
  const rows = prepared.all();
  if (rows.length > 0) {
    const cols = Object.keys(rows[0]);
    console.log(cols.join(' | '));
    console.log(cols.map((c) => '-'.repeat(c.length)).join('-+-'));
    for (const row of rows) {
      console.log(cols.map((c) => String(row[c] ?? 'NULL')).join(' | '));
    }
  }
}
`;

async function runIsolatedNode({ language, source, stdin }) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codelearn-node-'));
  const ext = language.id === 'typescript' ? '.ts' : '.mjs';
  const entryFile = path.join(tempDir, `main${ext}`);
  const scriptContent = language.id === 'sql' ? SQL_RUNNER_TEMPLATE(source) : source;
  await fs.writeFile(entryFile, scriptContent, 'utf8');

  const startedAt = performance.now();

  try {
    return await new Promise((resolve) => {
      const nodeMajor = Number(process.versions.node.split('.')[0] || 0);
      const nodeFlags = [];
      if (process.allowedNodeEnvironmentFlags?.has('--permission')) {
        nodeFlags.push('--permission', `--allow-fs-read=${entryFile}`);
      } else if (process.allowedNodeEnvironmentFlags?.has('--experimental-permission')) {
        nodeFlags.push('--experimental-permission', `--allow-fs-read=${entryFile}`);
      }
      if (
        language.id === 'typescript' &&
        nodeMajor < 24 &&
        process.allowedNodeEnvironmentFlags?.has('--experimental-strip-types')
      ) {
        nodeFlags.push('--experimental-strip-types');
      }
      nodeFlags.push('--no-warnings', entryFile);

      const child = spawn(
        process.execPath,
        nodeFlags,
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
            stderr: stripAnsi(stderr),
            compileOutput: '',
            exitCode,
            time: elapsedMs / 1000,
            memory: null,
            provider: language.id === 'sql' ? 'sqlite-sandbox' : 'node-sandbox',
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

      if (stdin && language.id !== 'sql') {
        child.stdin.write(stdin);
      }
      child.stdin.end();
    });
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export async function runWithGodbolt({ language, source, stdin }) {
  if (language.id === 'javascript' || language.id === 'typescript' || language.id === 'sql') {
    return runIsolatedNode({ language, source, stdin });
  }

  const compilerId = GODBOLT_COMPILERS[language.id];
  if (!compilerId) {
    throw new SandboxError(
      `${language.label} is not supported by the Godbolt sandbox provider yet. Choose Python, JavaScript, TypeScript, Java, C, C++, C#, Go, Rust, Ruby, Kotlin, Swift, Dart, Perl, Haskell, or SQL — or switch EXECUTION_PROVIDER to piston/judge0.`,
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
