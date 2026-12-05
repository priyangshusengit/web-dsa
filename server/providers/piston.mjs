import { config } from '../config.mjs';
import { SandboxError } from '../lib/errors.mjs';
import { friendlyProviderMessage, looksLikeTimeout, normalizeResult } from '../lib/normalize.mjs';

function filenameFor(language) {
  // Java and Scala need the file name to match the public type name used in
  // the starter templates (Main / Program), otherwise compilation fails.
  const names = {
    java: 'Main.java',
    scala: 'Main.scala',
    csharp: 'Program.cs',
    kotlin: 'Main.kt',
    haskell: 'Main.hs',
  };
  return names[language.id] || `main${language.extension}`;
}

export async function runWithPiston({ language, source, stdin }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.limits.providerTimeoutMs);
  const startedAt = performance.now();

  try {
    const response = await fetch(`${config.piston.baseUrl}/execute`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(config.piston.apiKey ? { authorization: `Bearer ${config.piston.apiKey}` } : {}),
      },
      body: JSON.stringify({
        language: language.piston,
        version: '*',
        files: [{ name: filenameFor(language), content: source }],
        stdin,
        compile_timeout: config.limits.runTimeoutMs,
        run_timeout: config.limits.runTimeoutMs,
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

    if (!response.ok) {
      throw new SandboxError(
        friendlyProviderMessage(response.status, data?.message || text, 'piston'),
        { details: { provider: 'piston', status: response.status } },
      );
    }

    if (!data || !data.run) {
      throw new SandboxError(
        data?.message || 'The sandbox returned an unexpected response. Please try again.',
        { details: { provider: 'piston' } },
      );
    }

    const compile = data.compile;
    const run = data.run;
    const elapsedMs = Math.round(performance.now() - startedAt);
    const compileFailed = Boolean(compile && compile.code !== 0);
    const timedOut =
      run.signal === 'SIGKILL' ||
      looksLikeTimeout(run.stderr, run.output, compile?.stderr, compile?.output);

    let status = 'Success';
    if (compileFailed) status = 'Compile Error';
    else if (timedOut) status = 'Time Limit Exceeded';
    else if (run.code !== 0 || run.signal) status = 'Runtime Error';

    return normalizeResult({
      status,
      stdout: run.stdout,
      stderr: run.stderr,
      compileOutput: compileFailed ? compile.stderr || compile.output : '',
      exitCode: run.code,
      time: elapsedMs / 1000,
      memory: null,
      provider: 'piston',
    });
  } catch (error) {
    if (error instanceof SandboxError) throw error;
    if (error?.name === 'AbortError') {
      throw new SandboxError(
        'The sandbox took too long to respond. Please try again with a smaller program.',
        { details: { provider: 'piston', reason: 'timeout' } },
      );
    }
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(
      `${config.piston.baseUrl}/`,
    );
    throw new SandboxError(
      isLocal
        ? 'Could not reach the local Piston sandbox. Start it with Docker on port 2000 (see README.md).'
        : 'Could not reach the sandbox service. Check your internet connection and try again.',
      { details: { provider: 'piston', reason: 'network' } },
    );
  } finally {
    clearTimeout(timer);
  }
}
