import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Undo2,
  Wand2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { combinedErrorText } from './errorParsing';
import { fixKey, toSingleLine } from './aiValidation';
import { buildLocalHints } from './localDiagnosis';
import type {
  AiErrorSuggestion,
  AiReview,
  ErrorLocation,
  RunResult,
  RunStatus,
} from './types';

export type AiPanelState = 'idle' | 'loading' | 'ready' | 'error';
export type ServerState = 'checking' | 'online' | 'offline';
export type ExplainMode = 'normal' | 'eli5' | 'detailed';

interface AiHelpPanelProps {
  state: AiPanelState;
  review: AiReview | null;
  message: string;
  aiConfigured: boolean;
  serverState: ServerState;
  status: RunStatus;
  result: RunResult | null;
  source: string;
  runError: string | null;
  errorLocations: ErrorLocation[];
  expectedOutput: string;
  onExpectedOutputChange: (value: string) => void;
  onAskReview: (mode: 'debug' | 'improve' | 'logic') => void;
  onApplyFix: (error: AiErrorSuggestion) => void;
  onApplyAll: () => void;
  appliedFixes: Set<string>;
  onUndoFix: () => void;
  onJumpToLine: (line: number, column?: number | null) => void;
}

function Disclaimer() {
  return (
    <p className="mt-4 flex items-start gap-1.5 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-[10px] leading-relaxed text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
      <ShieldAlert size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
      AI suggestions may be inaccurate. Always review before applying. AI output is never run
      automatically.
    </p>
  );
}

function LocalHints({
  errorText,
  errorLocations,
}: {
  errorText: string;
  errorLocations: ErrorLocation[];
}) {
  const hints = useMemo(
    () => buildLocalHints(errorText, errorLocations),
    [errorText, errorLocations],
  );
  if (hints.length === 0) return null;

  return (
    <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
        <Lightbulb size={13} aria-hidden="true" /> Quick local hints
      </p>
      <ul className="mt-2.5 space-y-2.5">
        {hints.map((hint) => (
          <li key={`${hint.title}-${hint.fix}`}>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{hint.title}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {hint.explanation}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-700 dark:text-slate-200">Try this: </span>
              {hint.fix}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
        These hints are generated locally from the error text — they are not a substitute for the
        full AI review.
      </p>
    </div>
  );
}

function ErrorCard({
  error,
  sourceLines,
  mode,
  applied,
  onApplyFix,
  onJumpToLine,
}: {
  error: AiErrorSuggestion;
  sourceLines: string[];
  mode: ExplainMode;
  applied: boolean;
  onApplyFix: (error: AiErrorSuggestion) => void;
  onJumpToLine: (line: number, column?: number | null) => void;
}) {
  const corrected = toSingleLine(error.corrected_line);
  const before = sourceLines[error.line - 1] ?? '';
  const key = fixKey(error.line, error.corrected_line);

  return (
    <article
      id={`ai-error-${key.replace(/[^a-z0-9]/gi, '-')}`}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onJumpToLine(error.line, error.column)}
            className="rounded-lg bg-rose-600 px-2 py-1 font-mono text-[10px] font-bold text-white transition hover:bg-rose-500"
            aria-label={`Jump to line ${error.line}`}
          >
            Line {error.line}
            {error.column ? `:${error.column}` : ''}
          </button>
          <span className="rounded-full bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200/70 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20">
            {error.error_type}
          </span>
          {applied && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
              <CheckCircle2 size={10} aria-hidden="true" /> Applied
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onApplyFix(error)}
          disabled={!corrected || applied}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <Wand2 size={11} aria-hidden="true" /> {applied ? 'Applied' : 'Apply fix'}
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        {mode === 'eli5' && (
          <span className="mr-1 font-bold text-indigo-600 dark:text-indigo-300">
            In plain words:
          </span>
        )}
        {error.what_went_wrong}
      </p>

      {mode === 'detailed' && error.why_it_happened && (
        <div className="mt-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Why it happened
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {error.why_it_happened}
          </p>
        </div>
      )}

      {corrected && (
        <div className="mt-3 grid gap-1.5">
          <div className="overflow-hidden rounded-xl border border-rose-200/80 bg-rose-50 dark:border-rose-400/20 dark:bg-rose-400/10">
            <p className="border-b border-rose-200/70 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-rose-600 dark:border-rose-400/20 dark:text-rose-300">
              Before · line {error.line}
            </p>
            <pre className="scrollbar-thin overflow-x-auto whitespace-pre-wrap break-words px-2.5 py-2 font-mono text-[11px] leading-relaxed text-rose-900 dark:text-rose-100">
              {before || '(empty line)'}
            </pre>
          </div>
          <div className="overflow-hidden rounded-xl border border-emerald-200/80 bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-400/10">
            <p className="border-b border-emerald-200/70 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:border-emerald-400/20 dark:text-emerald-300">
              After
            </p>
            <pre className="scrollbar-thin overflow-x-auto whitespace-pre-wrap break-words px-2.5 py-2 font-mono text-[11px] leading-relaxed text-emerald-900 dark:text-emerald-100">
              {corrected}
            </pre>
          </div>
        </div>
      )}

      {error.correct_syntax_example && (
        <div className="mt-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Correct syntax example
          </p>
          <pre className="scrollbar-thin mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-950 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-sky-200 dark:border-white/10">
            {error.correct_syntax_example}
          </pre>
        </div>
      )}

      {(error.why_it_happened || error.fix_suggestion) && (
        <details className="group mt-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
          <summary className="cursor-pointer text-[11px] font-bold text-slate-600 outline-none transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
            Why? {mode === 'detailed' ? '(more detail)' : ''}
          </summary>
          <div className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {error.why_it_happened && <p>{error.why_it_happened}</p>}
            {error.fix_suggestion && (
              <p>
                <span className="font-bold text-slate-700 dark:text-slate-200">Fix: </span>
                {error.fix_suggestion}
              </p>
            )}
          </div>
        </details>
      )}
    </article>
  );
}

export function AiHelpPanel({
  state,
  review,
  message,
  aiConfigured,
  serverState,
  status,
  result,
  source,
  runError,
  errorLocations,
  expectedOutput,
  onExpectedOutputChange,
  onAskReview,
  onApplyFix,
  onApplyAll,
  appliedFixes,
  onUndoFix,
  onJumpToLine,
}: AiHelpPanelProps) {
  const [mode, setMode] = useState<ExplainMode>('normal');
  const sourceLines = useMemo(() => source.split(/\r?\n/), [source]);
  const errorText = result ? combinedErrorText(result) : runError ?? '';
  const hasRun = Boolean(result) || Boolean(runError);
  const loading = state === 'loading';
  const reviewHasErrors = Boolean(review && review.errors.length > 0);
  const reviewFixes = review ? review.errors.filter((error) => toSingleLine(error.corrected_line)) : [];
  const canApplyAll = Boolean(review && (review.fixed_code.trim() || reviewFixes.length > 0));
  const success = Boolean(review && review.errors.length === 0);

  const toggleMode = (next: ExplainMode) => {
    setMode((current) => (current === next ? 'normal' : next));
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
            <Sparkles size={13} aria-hidden="true" /> AI Debug Assistant
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
            Plain-English explanations, line-level fixes and learning tips from Gemini.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAskReview(status === 'Success' ? 'improve' : 'debug')}
            disabled={!aiConfigured || !hasRun || loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-2 text-[11px] font-bold text-white shadow-sm transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <Loader2 size={12} className="animate-spin" aria-hidden="true" />
            ) : (
              <Wand2 size={12} aria-hidden="true" />
            )}
            {status === 'Success' ? 'Ask for improvement tips' : 'Ask AI to review'}
          </button>
        </div>
      </div>

      {!aiConfigured && serverState !== 'checking' && (
        <div className="mt-3 rounded-2xl border border-indigo-200/70 bg-indigo-50/70 p-4 dark:border-indigo-400/20 dark:bg-indigo-400/10">
          <p className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-200">
            <Info size={14} aria-hidden="true" />
            {serverState === 'offline'
              ? 'Start the compiler backend to enable AI review'
              : 'AI review needs a Gemini API key'}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-indigo-900/80 dark:text-indigo-100/80">
            {serverState === 'offline' ? (
              <>
                Run <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[10px] dark:bg-black/20">npm run server:dev</code>{' '}
                in a second terminal, then add <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[10px] dark:bg-black/20">GEMINI_API_KEY</code>{' '}
                to <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[10px] dark:bg-black/20">.env</code>.
              </>
            ) : (
              <>
                Add <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[10px] dark:bg-black/20">GEMINI_API_KEY</code>{' '}
                to your server <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[10px] dark:bg-black/20">.env</code>{' '}
                file and restart the backend. The key never reaches the browser.
              </>
            )}
          </p>
        </div>
      )}

      {!hasRun && state === 'idle' && (
        <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-center dark:border-white/10 dark:bg-white/[0.02]">
          <span className="mx-auto grid h-10 w-10 place-items-center rounded-2xl bg-white text-indigo-500 shadow-sm dark:bg-white/5 dark:text-indigo-300">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <p className="mt-3 text-xs font-bold text-slate-700 dark:text-slate-200">
            Run your code first
          </p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
            When a run fails, the assistant explains each error in beginner-friendly language and
            can patch the line for you. On a successful run it can suggest improvements instead.
          </p>
        </div>
      )}

      {loading && (
        <div className="mt-3 space-y-2 rounded-2xl border border-indigo-200/60 bg-indigo-50/50 p-4 dark:border-indigo-400/20 dark:bg-indigo-400/10">
          <p className="flex items-center gap-2 text-xs font-bold text-indigo-800 dark:text-indigo-200">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            Reviewing your code line by line…
          </p>
          <p className="text-[11px] text-indigo-700/70 dark:text-indigo-200/70">
            This usually takes a few seconds.
          </p>
          <div className="space-y-1.5" aria-hidden="true">
            <div className="h-2 w-3/4 animate-pulse rounded-full bg-indigo-200/70 dark:bg-indigo-300/20" />
            <div className="h-2 w-full animate-pulse rounded-full bg-indigo-200/70 dark:bg-indigo-300/20" />
            <div className="h-2 w-1/2 animate-pulse rounded-full bg-indigo-200/70 dark:bg-indigo-300/20" />
          </div>
        </div>
      )}

      {state === 'error' && (
        <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-400/20 dark:bg-rose-400/10">
          <p className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-200">
            <AlertTriangle size={14} aria-hidden="true" /> AI review could not finish
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-rose-800/80 dark:text-rose-200/80">
            {message || 'The AI reviewer is temporarily unavailable. Please try again.'}
          </p>
          <button
            type="button"
            onClick={() => onAskReview(status === 'Success' ? 'improve' : 'debug')}
            disabled={!aiConfigured || loading}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-2.5 py-1.5 text-[10px] font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-40 dark:border-rose-400/30 dark:bg-transparent dark:text-rose-200"
          >
            <RefreshCw size={11} aria-hidden="true" /> Try again
          </button>
        </div>
      )}

      {state === 'ready' && review && (
        <div className="mt-3 space-y-3">
          <div
            className={`rounded-2xl border p-3.5 ${
              success
                ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-400/10'
                : 'border-slate-200 bg-slate-50/80 dark:border-white/10 dark:bg-white/[0.03]'
            }`}
          >
            <p
              className={`flex items-start gap-1.5 text-xs font-bold ${
                success
                  ? 'text-emerald-800 dark:text-emerald-200'
                  : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              {success ? (
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              ) : (
                <Sparkles size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              )}
              {review.status_summary}
            </p>
          </div>

          {reviewHasErrors && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-white/5">
                  <button
                    type="button"
                    aria-pressed={mode === 'eli5'}
                    onClick={() => toggleMode('eli5')}
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                      mode === 'eli5'
                        ? 'bg-white text-indigo-700 shadow-sm dark:bg-white/10 dark:text-indigo-200'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Explain like I&apos;m 5
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'detailed'}
                    onClick={() => toggleMode('detailed')}
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                      mode === 'detailed'
                        ? 'bg-white text-indigo-700 shadow-sm dark:bg-white/10 dark:text-indigo-200'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Explain in detail
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  {appliedFixes.size > 0 && (
                    <button
                      type="button"
                      onClick={onUndoFix}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white"
                    >
                      <Undo2 size={11} aria-hidden="true" /> Undo fix
                    </button>
                  )}
                  {canApplyAll && (
                    <button
                      type="button"
                      onClick={onApplyAll}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                    >
                      <Wand2 size={11} aria-hidden="true" /> Apply all fixes
                    </button>
                  )}
                </div>
              </div>

              {appliedFixes.size > 0 && (
                <p className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3 py-2 text-[10px] leading-relaxed text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">
                  Fix applied in the editor. Review the change, then press Run — AI output is never
                  executed automatically. Use Undo or Ctrl/Cmd+Z to revert.
                </p>
              )}

              <div className="space-y-2.5">
                {review.errors.map((error, index) => (
                  <ErrorCard
                    key={`${error.line}-${error.error_type}-${index}`}
                    error={error}
                    sourceLines={sourceLines}
                    mode={mode}
                    applied={appliedFixes.has(fixKey(error.line, error.corrected_line))}
                    onApplyFix={onApplyFix}
                    onJumpToLine={onJumpToLine}
                  />
                ))}
              </div>
            </>
          )}

          {review.tips.length > 0 && (
            <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-3.5 dark:border-indigo-400/20 dark:bg-indigo-400/10">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-200">
                <Lightbulb size={12} aria-hidden="true" /> {success ? 'Ideas to level up' : 'Avoid this next time'}
              </p>
              <ul className="mt-2 space-y-1.5">
                {review.tips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-1.5 text-[11px] leading-relaxed text-indigo-900/80 dark:text-indigo-100/80"
                  >
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-indigo-500" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {status === 'Success' && result && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <label
            htmlFor="compiler-expected-output"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
          >
            <Info size={13} className="text-indigo-500" aria-hidden="true" />
            Output looks wrong?
          </label>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
            Describe the output you expected and the assistant will look for likely logic bugs.
          </p>
          <textarea
            id="compiler-expected-output"
            value={expectedOutput}
            onChange={(event) => onExpectedOutputChange(event.target.value)}
            rows={3}
            maxLength={4000}
            placeholder="Example: I expected 120 but the program printed 0 because the loop starts at 1…"
            className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Actual output is included automatically.
            </p>
            <button
              type="button"
              onClick={() => onAskReview('logic')}
              disabled={!aiConfigured || !expectedOutput.trim() || loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[10px] font-bold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-200"
            >
              <Wand2 size={11} aria-hidden="true" /> Compare with AI
            </button>
          </div>
        </div>
      )}

      {(state === 'error' || (!aiConfigured && hasRun)) && errorText && (
        <LocalHints errorText={errorText} errorLocations={errorLocations} />
      )}

      <Disclaimer />
    </div>
  );
}
