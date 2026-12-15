import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiUrl, CompilerApiError, getCompilerHealth, runCode } from './api';

describe('compiler api client', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('builds relative paths by default and strips trailing slashes from base URLs', () => {
    expect(apiUrl('/api/health', '')).toBe('/api/health');
    expect(apiUrl('api/run', '')).toBe('/api/run');
    expect(apiUrl('/api/run', 'https://api.example.com/')).toBe('https://api.example.com/api/run');
    expect(apiUrl('api/health', '  https://api.example.com///  ')).toBe(
      'https://api.example.com/api/health',
    );
  });

  it('returns compiler health when /api/health responds with JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ ok: true, status: 'ok', aiConfigured: true, executionProvider: 'godbolt' }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const health = await getCompilerHealth();
    expect(health).toEqual({ aiConfigured: true, executionProvider: 'godbolt' });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/health',
      expect.objectContaining({ cache: 'no-store' }),
    );
  });

  it('classifies 404 from /api/run as NETWORK_ERROR so offline/retry state triggers', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response('Not Found', { status: 404, headers: { 'content-type': 'text/plain' } }),
    );
    vi.stubGlobal('fetch', fetchMock);

    let caught: unknown;
    try {
      await runCode({ language: 'typescript', source: 'console.log(1)', stdin: '' });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(CompilerApiError);
    expect((caught as CompilerApiError).status).toBe(404);
    expect((caught as CompilerApiError).code).toBe('NETWORK_ERROR');
    expect((caught as CompilerApiError).message).toContain('404');
  });

  it('sends the selected language id to /api/run', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'Success',
          stdout: '29 is a prime number.\n',
          stderr: '',
          compile_output: '',
          exit_code: 0,
          time: 0.02,
          memory: null,
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await runCode({ language: 'c', source: 'int main(void) { return 0; }', stdin: '29' });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/run',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          language: 'c',
          source: 'int main(void) { return 0; }',
          stdin: '29',
        }),
      }),
    );
  });

  it('preserves the exit code for a Runtime Error with empty stderr', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'Runtime Error',
          stdout: 'Invalid input.\n',
          stderr: '',
          compile_output: '',
          exit_code: 1,
          time: 0.02,
          memory: null,
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await runCode({ language: 'c', source: 'int main(void) { return 1; }', stdin: '' });
    expect(result.status).toBe('Runtime Error');
    expect(result.exit_code).toBe(1);
    expect(result.stderr).toBe('');
  });
});
