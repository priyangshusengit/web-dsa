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
  Idle: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10',
  'Running...':
    'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-400/10 dark:text-indigo-300 dark:ring-indigo-400/20',
  Success:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  'Compile Error':
    'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20',
  'Runtime Error':
    'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20',
  'Time Limit Exceeded':
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
};

function StatusBadge({ status }: { status: RunStatus }) {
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
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {icon}
      {status}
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
    <section className="flex min-h-[480px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
        <div
          role="tablist"
          aria-label="Compiler results"
          className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-white/5"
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
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={13} aria-hidden="true" />
                {item.label}
                {item.id === 'errors' && errorCount > 0 && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-rose-100 px-1 text-[9px] font-extrabold text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                    {errorCount}
                  </span>
                )}
                {item.id === 'ai' && aiReady && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    aria-label="AI review ready"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={status} />
          <span
            title="Execution time reported by the sandbox"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400"
          >
            <Clock size={11} aria-hidden="true" />
            {result ? formatSeconds(result.time) : '—'}
          </span>
          <span
            title="Peak memory reported by the sandbox"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400"
          >
            <HardDrive size={11} aria-hidden="true" />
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
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                Standard output
              </p>
              <button
                type="button"
                onClick={copyOutput}
                disabled={!result?.stdout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-500 transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white"
              >
                <Copy size={11} aria-hidden="true" /> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            {result?.stdout ? (
              <pre className="scrollbar-thin min-h-[220px] flex-1 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-white/10">
                {result.stdout}
              </pre>
            ) : (
              <div className="flex min-h-[220px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center dark:border-white/10 dark:bg-white/[0.02]">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm dark:bg-white/5 dark:text-slate-500">
                  <Terminal size={18} aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {status === 'Success'
                    ? 'The program finished with no output'
                    : status === 'Running...'
                      ? 'Running your program…'
                      : 'Run your code to see output here'}
                </p>
                <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                  Press Run or Ctrl/Cmd+Enter. Anything your program prints appears in this
                  console.
                </p>
                {status === 'Success' && (
                  <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">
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
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200">
                <p className="flex items-center gap-1.5 font-bold">
                  <AlertCircle size={13} aria-hidden="true" /> Compiler service message
                </p>
                <p className="mt-1.5">{runError}</p>
              </div>
            )}

            {status === 'Success' && !runError && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">
                <p className="flex items-center gap-2 font-bold">
                  <CheckCircle2 size={16} aria-hidden="true" /> No compile or runtime errors
                </p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-700/80 dark:text-emerald-200/80">
                  The program exited successfully. If the output looks wrong, describe the output
                  you expected in the AI Help tab.
                </p>
              </div>
            )}

            {errorLocations.length > 0 && (
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                  Detected locations
                </p>
                <ul className="space-y-1.5">
                  {errorLocations.map((location) => (
                    <li key={`${location.line}:${location.column ?? ''}`}>
                      <button
                        type="button"
                        onClick={() => onJumpToLine(location.line, location.column)}
                        className="flex w-full items-start gap-2 rounded-xl border border-rose-200/70 bg-rose-50/60 px-3 py-2 text-left transition hover:border-rose-300 hover:bg-rose-50 dark:border-rose-400/20 dark:bg-rose-400/10 dark:hover:bg-rose-400/15"
                      >
                        <span className="mt-0.5 shrink-0 rounded-md bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          {location.column ? `${location.line}:${location.column}` : `L${location.line}`}
                        </span>
                        <span className="min-w-0 break-words font-mono text-[11px] leading-relaxed text-rose-900 dark:text-rose-100">
                          {location.message}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
                  Click a location to jump to that line in the editor.
                </p>
              </div>
            )}

            {(result?.compile_output || result?.stderr) && (
              <div className="space-y-3">
                {result.compile_output && (
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                      Compiler output
                    </p>
                    <pre className="scrollbar-thin max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-rose-200 dark:border-white/10">
                      {result.compile_output}
                    </pre>
                  </div>
                )}
                {result.stderr && (
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                      Runtime output (stderr)
                    </p>
                    <pre className="scrollbar-thin max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-rose-200 dark:border-white/10">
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
              !rawError && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                  The sandbox reported <strong>{status}</strong> but returned no error text. Try
                  running again, or simplify the program to isolate the problem.
                </div>
              )}

            {(status === 'Idle' || status === 'Running...') && !runError && errorLocations.length === 0 && (
              <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center dark:border-white/10 dark:bg-white/[0.02]">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm dark:bg-white/5 dark:text-slate-500">
                  <AlertCircle size={18} aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {status === 'Running...' ? 'Checking your program…' : 'No errors to show yet'}
                </p>
                <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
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
