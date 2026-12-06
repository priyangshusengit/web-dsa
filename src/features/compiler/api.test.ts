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
});
