import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/render';

vi.mock('../features/compiler/CompilerEditor', async () => {
  const React = await import('react');
  const CompilerEditor = React.forwardRef<
    {
      focus: () => void;
      jumpToLine: () => void;
      applyLineFix: () => boolean;
      applyFullCode: () => boolean;
      getValue: () => string;
      undo: () => boolean;
      redo: () => boolean;
    },
    {
      value: string;
      languageId: string;
      errorLines: number[];
      onChange: (value: string) => void;
      onRun: () => void;
    }
  >(function MockCompilerEditor({ value, languageId, onChange }, ref) {
    React.useImperativeHandle(ref, () => ({
      focus: () => undefined,
      jumpToLine: () => undefined,
      applyLineFix: () => false,
      applyFullCode: () => false,
      getValue: () => value,
      undo: () => false,
      redo: () => false,
    }));
    return (
      <textarea
        aria-label="Code editor"
        data-language={languageId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  });
  return { CompilerEditor };
});

const cProgram = `#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) {
        printf("No input provided. Enter a number in STDIN.\\n");
        return 0;
    }
    printf("%lld\\n", n);
    return 0;
}`;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem(
    'codelearn.compiler.drafts.v1',
    JSON.stringify({ java: cProgram }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CompilerPage language and STDIN safeguards', () => {
  it('warns about a likely language mismatch and switches with one click', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/api/health')) {
        return new Response(
          JSON.stringify({ ok: true, aiConfigured: false, executionProvider: 'godbolt' }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('/api/run')) {
        expect(JSON.parse(String(init?.body))).toMatchObject({
          language: 'c',
          source: cProgram,
          stdin: '29',
        });
        return new Response(
          JSON.stringify({
            status: 'Success',
            stdout: '29\n',
            stderr: '',
            compile_output: '',
            exit_code: 0,
            time: 0.01,
            memory: null,
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    renderApp('/compiler?language=java');

    const select = (await screen.findByLabelText('Programming language', {}, { timeout: 5000 })) as HTMLSelectElement;
    expect(select.value).toBe('java');
    expect(screen.getByLabelText('Code editor')).toHaveAttribute('data-language', 'java');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This looks like C code, but Java is selected.',
    );
    expect(
      screen.getByText('Your program reads input, but STDIN is empty.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Switch to C' }));
    expect(select.value).toBe('c');
    expect(screen.getByLabelText('Code editor')).toHaveAttribute('data-language', 'c');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Standard input (stdin)'), '29');
    expect(
      screen.queryByText('Your program reads input, but STDIN is empty.'),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Run' }));
    await waitFor(
      () => {
        expect(fetchMock).toHaveBeenCalled();
      },
      { timeout: 5000 },
    );
    const runCall = fetchMock.mock.calls.find(([url]) => String(url).includes('/api/run'));
    expect(runCall).toBeDefined();
  }, 20000);

  it('sends the currently selected language without silently changing it', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/api/health')) {
        return new Response(
          JSON.stringify({ ok: true, aiConfigured: false, executionProvider: 'godbolt' }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('/api/run')) {
        const body = JSON.parse(String(init?.body));
        expect(body.language).toBe('java');
        return new Response(
          JSON.stringify({
            status: 'Compile Error',
            stdout: '',
            stderr: '',
            compile_output: 'illegal character',
            exit_code: 1,
            time: 0.01,
            memory: null,
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    renderApp('/compiler?language=java');
    await screen.findByLabelText('Programming language', {}, { timeout: 5000 });
    await user.click(screen.getByRole('button', { name: 'Run' }));

    await waitFor(
      () => {
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/run'))).toBe(true);
      },
      { timeout: 5000 },
    );
    expect(
      (screen.getByLabelText('Programming language') as HTMLSelectElement).value,
    ).toBe('java');
  }, 20000);

  it('loads an Explore example code, language, and sample stdin together', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/health')) {
        return new Response(
          JSON.stringify({ ok: true, aiConfigured: false, executionProvider: 'godbolt' }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    renderApp('/compiler?algorithm=exp-1-prime-check&language=c');

    const select = (await screen.findByLabelText('Programming language', {}, { timeout: 5000 })) as HTMLSelectElement;
    expect(select.value).toBe('c');
    expect(screen.getByLabelText('Code editor')).toHaveAttribute('data-language', 'c');
    expect((screen.getByLabelText('Code editor') as HTMLTextAreaElement).value).toContain(
      'int main(void)',
    );
    expect((screen.getByLabelText('Standard input (stdin)') as HTMLTextAreaElement).value).toBe(
      '29',
    );
  }, 20000);
});
