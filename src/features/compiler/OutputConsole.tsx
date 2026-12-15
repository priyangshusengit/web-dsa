import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  HardDrive,
  Loader2,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  combinedErrorText,
  formatMemory,
  formatSeconds,
  isCrashOutput,
  isSignalExitCode,
} from './errorParsing';
import type { ConsoleTab, ErrorLocation, RunResult, RunStatus } from './types';

interface OutputConsoleProps {
  tab: ConsoleTab;
  onTabChange: (tab: ConsoleTab) => void;
  status: RunStatus;
  result: RunResult | null;
  runError: string | null;
  errorLocations: ErrorLocation[];
  aiReady: boolean;
  onJumpToLine: (line: number, column?: number | null) => void;
  aiPanel: ReactNode;
}

const STATUS_STYLES: Record<RunStatus, string> = {
  Idle: 'border-white/[0.08] bg-white/[0.04] text-[#9AA39A]',
  'Running...': 'border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]',
  Success: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
  'Compile Error': 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  'Runtime Error': 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  'Time Limit Exceeded': 'border-amber-400/30 bg-amber-400/10 text-amber-300',
};

function StatusBadge({
  status,
  exitedWithCode,
}: {
  status: RunStatus;
  exitedWithCode?: number | null;
}) {
  const plainExit = exitedWithCode != null;
  const label = plainExit ? `Exited with code ${exitedWithCode}` : status;
  const style = plainExit
    ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
    : STATUS_STYLES[status];
  const icon =
    status === 'Running...' ? (
      <Loader2 size={12} className="animate-spin" aria-hidden="true" />
    ) : status === 'Success' ? (
      <CheckCircle2 size={12} aria-hidden="true" />
    ) : status === 'Idle' ? (
      <CheckCircle2 size={12} aria-hidden="true" />
    ) : status === 'Time Limit Exceeded' ? (
      <Clock size={12} aria-hidden="true" />
    ) : (
      <XCircle size={12} aria-hidden="true" />
    );

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold ${style}`}
    >
      {icon}
      {label}
    </span>
  );
}

const TABS: Array<{ id: ConsoleTab; label: string; icon: typeof Terminal }> = [
  { id: 'output', label: 'Output', icon: Terminal },
  { id: 'errors', label: 'Errors', icon: AlertCircle },
  { id: 'ai', label: 'AI Help', icon: Sparkles },
];

export function OutputConsole({
  tab,
  onTabChange,
  status,
  result,
  runError,
  errorLocations,
  aiReady,
  onJumpToLine,
  aiPanel,
}: OutputConsoleProps) {
  const [copied, setCopied] = useState(false);
  const rawError = combinedErrorText(result);
  const errorCount = errorLocations.length;
  const exitCode = result?.exit_code ?? null;
  const isPlainNonZeroExit =
    status === 'Runtime Error' &&
    exitCode !== null &&
    exitCode !== 0 &&
    !isSignalExitCode(exitCode) &&
    !rawError &&
    !isCrashOutput(result?.stderr) &&
    !isCrashOutput(result?.stdout);

  const copyOutput = async () => {
    if (!result?.stdout) return;
    try {
      await navigator.clipboard.writeText(result.stdout);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be denied; the output is still selectable.
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = TABS[(index + direction + TABS.length) % TABS.length];
    onTabChange(next.id);
    document.getElementById(`compiler-tab-${next.id}`)?.focus();
  };

  return (
    <section className="obsidian-glass flex min-h-[480px] flex-col overflow-hidden rounded-3xl shadow-2xl shadow-black/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3">
        <div
          role="tablist"
          aria-label="Compiler results"
          className="inline-flex rounded-xl border border-white/[0.08] bg-[#060706]/70 p-1"
        >
          {TABS.map((item, index) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                id={`compiler-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="compiler-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => onTabChange(item.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? 'bg-[#D4FF2B] text-[#060706] shadow-sm'
                    : 'text-[#9AA39A] hover:text-[#F5F7F5]'
                }`}
              >
                <Icon size={13} aria-hidden="true" />
                {item.label}
                {item.id === 'errors' && errorCount > 0 && (
                  <span className={`grid h-4 min-w-4 place-items-center rounded-full px-1 font-mono text-[9px] font-extrabold ${active ? 'bg-[#060706] text-[#D4FF2B]' : 'bg-rose-400/15 text-rose-300'}`}>
                    {errorCount}
                  </span>
                )}
                {item.id === 'ai' && aiReady && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#060706]' : 'bg-[#D4FF2B]'}`}
                    aria-label="AI review ready"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={status} exitedWithCode={isPlainNonZeroExit ? exitCode : null} />
          <span
            title="Execution time reported by the sandbox"
            className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-1 font-mono text-[10px] font-semibold text-[#9AA39A]"
          >
            <Clock size={11} className="text-[#D4FF2B]" aria-hidden="true" />
            {result ? formatSeconds(result.time) : '—'}
          </span>
          <span
            title="Peak memory reported by the sandbox"
            className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-1 font-mono text-[10px] font-semibold text-[#9AA39A]"
          >
            <HardDrive size={11} className="text-[#65A30D]" aria-hidden="true" />
            {result ? formatMemory(result.memory) : '—'}
          </span>
        </div>
      </div>

      <div
        id="compiler-panel"
        role="tabpanel"
        aria-labelledby={`compiler-tab-${tab}`}
        className="scrollbar-thin min-h-0 flex-1 overflow-y-auto"
      >
        {tab === 'output' && (
          <div className="flex h-full flex-col p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
                Standard output
              </p>
              <button
                type="button"
                onClick={copyOutput}
                disabled={!result?.stdout}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[10px] font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Copy size={11} aria-hidden="true" /> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            {result?.stdout ? (
              <pre className="scrollbar-thin min-h-[220px] flex-1 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/[0.08] bg-[#060706] p-4 font-mono text-xs leading-relaxed text-[#F5F7F5]">
                {result.stdout}
              </pre>
            ) : (
              <div className="flex min-h-[220px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 text-center">
                <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-[#D4FF2B]">
                  <Terminal size={18} aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs font-bold text-[#F5F7F5]">
                  {status === 'Success'
                    ? 'The program finished with no output'
                    : status === 'Running...'
                      ? 'Running your program”¦'
                      : 'Run your code to see output here'}
                </p>
                <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-[#687068]">
                  Press Run or Ctrl/Cmd+Enter. Anything your program prints appears in this
                  console.
                </p>
                {status === 'Success' && (
                  <p className="mt-2 text-[11px] text-[#687068]">
                    Tip: add a print statement if you expected to see something.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'errors' && (
          <div className="space-y-4 p-4 sm:p-5">
            {runError && (
              <div className="rounded-xl border border-rose-400/25 bg-rose-400/10 p-3.5 text-xs leading-relaxed text-rose-200">
                <p className="flex items-center gap-1.5 font-bold">
                  <AlertCircle size={13} aria-hidden="true" /> Compiler service message
                </p>
                <p className="mt-1.5">{runError}</p>
              </div>
            )}

            {status === 'Success' && !runError && (
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-300">
                <p className="flex items-center gap-2 font-bold">
                  <CheckCircle2 size={16} aria-hidden="true" /> No compile or runtime errors
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
                  The program exited successfully. If the output looks wrong, describe the output
                  you expected in the AI Help tab.
                </p>
              </div>
            )}

            {result?.stdout && (
              <div>
                <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
                  Standard output
                </p>
                <pre className="scrollbar-thin max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/[0.08] bg-[#060706] p-3 font-mono text-[11px] leading-relaxed text-[#F5F7F5]">
                  {result.stdout}
                </pre>
              </div>
            )}

            {errorLocations.length > 0 && (
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
                  Detected locations
                </p>
                <ul className="space-y-1.5">
                  {errorLocations.map((location) => (
                    <li key={`${location.line}:${location.column ?? ''}`}>
                      <button
                        type="button"
                        onClick={() => onJumpToLine(location.line, location.column)}
                        className="flex w-full items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-left transition hover:border-rose-400/45 hover:bg-rose-400/15"
                      >
                        <span className="mt-0.5 shrink-0 rounded-md bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          {location.column ? `${location.line}:${location.column}` : `L${location.line}`}
                        </span>
                        <span className="min-w-0 break-words font-mono text-[11px] leading-relaxed text-rose-100">
                          {location.message}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[10px] text-[#687068]">
                  Click a location to jump to that line in the editor.
                </p>
              </div>
            )}

            {(result?.compile_output || result?.stderr) && (
              <div className="space-y-3">
                {result.compile_output && (
                  <div>
                    <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
                      Compiler output
                    </p>
                    <pre className="scrollbar-thin max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/[0.08] bg-[#060706] p-3 font-mono text-[11px] leading-relaxed text-rose-200">
                      {result.compile_output}
                    </pre>
                  </div>
                )}
                {result.stderr && (
                  <div>
                    <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
                      Runtime output (stderr)
                    </p>
                    <pre className="scrollbar-thin max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/[0.08] bg-[#060706] p-3 font-mono text-[11px] leading-relaxed text-rose-200">
                      {result.stderr}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {status !== 'Idle' &&
              status !== 'Running...' &&
              status !== 'Success' &&
              !runError &&
              !rawError &&
              (isPlainNonZeroExit ? (
                <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-200">
                  <p className="font-bold">Program exited with code {exitCode}</p>
                  <p className="mt-1">
                    The program finished with a non-zero exit code but did not write anything to
                    stderr. Check that the <strong>STDIN</strong> box contains the input your
                    program expects, and make sure the selected language matches the code you
                    wrote.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-200">
                  <p>
                    The sandbox reported <strong>{status}</strong> but returned no error text.
                  </p>
                  {status === 'Time Limit Exceeded' ? (
                    <p className="mt-1">
                      The program ran longer than the sandbox time limit and was stopped. Check
                      for infinite loops or missing input handling.
                    </p>
                  ) : status === 'Compile Error' ? (
                    <p className="mt-1">
                      Compilation failed without diagnostics. Check that the selected language
                      matches the code you wrote.
                    </p>
                  ) : (
                    <p className="mt-1">
                      Exit code: <strong>{exitCode ?? 'unknown'}</strong>. The program may have
                      crashed with a signal or failed to start.
                    </p>
                  )}
                </div>
              ))}

            {(status === 'Idle' || status === 'Running...') && !runError && errorLocations.length === 0 && (
              <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 text-center">
                <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-[#9AA39A]">
                  <AlertCircle size={18} aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs font-bold text-[#F5F7F5]">
                  {status === 'Running...' ? 'Checking your program”¦' : 'No errors to show yet'}
                </p>
                <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-[#687068]">
                  Run your code and any compiler or runtime error will appear here with a link to
                  the line.
                </p>
              </div>
            )}
          </div>
        )}

        {tab === 'ai' && <div className="p-4 sm:p-5">{aiPanel}</div>}
      </div>
    </section>
  );
}
