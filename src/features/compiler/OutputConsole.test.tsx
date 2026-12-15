import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OutputConsole } from './OutputConsole';

const baseProps = {
  onTabChange: vi.fn(),
  runError: null,
  errorLocations: [],
  aiReady: false,
  onJumpToLine: vi.fn(),
  aiPanel: null,
};

describe('OutputConsole', () => {
  it('shows "Program exited with code N" and stdout for a non-zero exit with empty stderr', () => {
    render(
      <OutputConsole
        {...baseProps}
        tab="errors"
        status="Runtime Error"
        result={{
          status: 'Runtime Error',
          stdout: 'Invalid input.\n',
          stderr: '',
          compile_output: '',
          exit_code: 1,
          time: 0.02,
          memory: null,
        }}
      />,
    );

    expect(screen.getAllByText('Program exited with code 1').length).toBeGreaterThan(0);
    expect(screen.getByText('Invalid input.')).toBeInTheDocument();
    expect(screen.queryByText(/returned no error text/i)).not.toBeInTheDocument();
  });

  it('always shows stdout on the output tab even when the exit code is non-zero', () => {
    render(
      <OutputConsole
        {...baseProps}
        tab="output"
        status="Runtime Error"
        result={{
          status: 'Runtime Error',
          stdout: 'Partial output before exit\n',
          stderr: '',
          compile_output: '',
          exit_code: 2,
          time: 0.02,
          memory: null,
        }}
      />,
    );

    expect(screen.getByText('Partial output before exit')).toBeInTheDocument();
    expect(screen.getByText('Exited with code 2')).toBeInTheDocument();
  });

  it('does not treat a signal crash as a clean non-zero exit', () => {
    render(
      <OutputConsole
        {...baseProps}
        tab="errors"
        status="Runtime Error"
        result={{
          status: 'Runtime Error',
          stdout: '',
          stderr: 'Segmentation fault (core dumped)\n',
          compile_output: '',
          exit_code: 139,
          time: 0.02,
          memory: null,
        }}
      />,
    );

    expect(screen.getByText(/Segmentation fault/)).toBeInTheDocument();
    expect(screen.queryByText(/Program exited with code/)).not.toBeInTheDocument();
    expect(screen.getAllByText('Runtime Error').length).toBeGreaterThan(0);
  });

  it('keeps timeout and compile errors distinct from plain non-zero exits', () => {
    const { rerender } = render(
      <OutputConsole
        {...baseProps}
        tab="errors"
        status="Time Limit Exceeded"
        result={{
          status: 'Time Limit Exceeded',
          stdout: '',
          stderr: '',
          compile_output: '',
          exit_code: null,
          time: 8,
          memory: null,
        }}
      />,
    );

    expect(screen.getByText(/sandbox time limit/i)).toBeInTheDocument();
    expect(screen.queryByText(/Program exited with code/)).not.toBeInTheDocument();

    rerender(
      <OutputConsole
        {...baseProps}
        tab="errors"
        status="Compile Error"
        result={{
          status: 'Compile Error',
          stdout: '',
          stderr: '',
          compile_output: '',
          exit_code: 1,
          time: 0.02,
          memory: null,
        }}
      />,
    );

    expect(screen.getByText(/Compilation failed without diagnostics/i)).toBeInTheDocument();
    expect(screen.queryByText(/Program exited with code/)).not.toBeInTheDocument();
  });
});
