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
    <p className="mt-4 flex items-start gap-1.5 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-[10px] leading-relaxed text-amber-200">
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
    <div className="mt-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
      <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
        <Lightbulb size={13} className="text-[#D4FF2B]" aria-hidden="true" /> Quick local hints
      </p>
      <ul className="mt-2.5 space-y-2.5">
        {hints.map((hint) => (
          <li key={`${hint.title}-${hint.fix}`}>
            <p className="text-xs font-bold text-[#F5F7F5]">{hint.title}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#9AA39A]">
              {hint.explanation}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#F5F7F5]">
              <span className="font-bold text-[#D4FF2B]">Try this: </span>
              {hint.fix}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-[#687068]">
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
      className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4"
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
          <span className="rounded-full border border-rose-400/25 bg-rose-400/10 px-2 py-1 font-mono text-[10px] font-bold text-rose-300">
            {error.error_type}
          </span>
          {applied && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#65A30D]/40 bg-[#101210]/60 px-2 py-1 font-mono text-[10px] font-bold text-[#D4FF2B]">
              <CheckCircle2 size={10} aria-hidden="true" /> Applied
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onApplyFix(error)}
          disabled={!corrected || applied}
          className="inline-flex items-center gap-1 rounded-lg bg-[#D4FF2B] px-2.5 py-1.5 text-[10px] font-bold text-[#060706] transition hover:bg-[#E2FF66] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Wand2 size={11} aria-hidden="true" /> {applied ? 'Applied' : 'Apply fix'}
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#F5F7F5]">
        {mode === 'eli5' && (
          <span className="mr-1 font-bold text-[#D4FF2B]">
            In plain words:
          </span>
        )}
        {error.what_went_wrong}
      </p>

      {mode === 'detailed' && error.why_it_happened && (
        <div className="mt-2.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
            Why it happened
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
            {error.why_it_happened}
          </p>
        </div>
      )}

      {corrected && (
        <div className="mt-3 grid gap-1.5">
          <div className="overflow-hidden rounded-xl border border-rose-400/25 bg-rose-400/10">
            <p className="border-b border-rose-400/20 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-rose-300">
              Before · line {error.line}
            </p>
            <pre className="scrollbar-thin overflow-x-auto whitespace-pre-wrap break-words px-2.5 py-2 font-mono text-[11px] leading-relaxed text-rose-100">
              {before || '(empty line)'}
            </pre>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#65A30D]/40 bg-[#101210]/45">
            <p className="border-b border-[#65A30D]/30 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#D4FF2B]">
              After
            </p>
            <pre className="scrollbar-thin overflow-x-auto whitespace-pre-wrap break-words px-2.5 py-2 font-mono text-[11px] leading-relaxed text-[#F5F7F5]">
              {corrected}
            </pre>
          </div>
        </div>
      )}

      {error.correct_syntax_example && (
        <div className="mt-2.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
            Correct syntax example
          </p>
          <pre className="scrollbar-thin mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-white/[0.08] bg-[#060706] px-2.5 py-2 font-mono text-[11px] leading-relaxed text-[#D4FF2B]">
            {error.correct_syntax_example}
          </pre>
        </div>
      )}

      {(error.why_it_happened || error.fix_suggestion) && (
        <details className="group mt-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
          <summary className="cursor-pointer text-[11px] font-bold text-[#9AA39A] outline-none transition hover:text-[#F5F7F5]">
            Why? {mode === 'detailed' ? '(more detail)' : ''}
          </summary>
          <div className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[#9AA39A]">
            {error.why_it_happened && <p>{error.why_it_happened}</p>}
            {error.fix_suggestion && (
              <p>
                <span className="font-bold text-[#F5F7F5]">Fix: </span>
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
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4FF2B]">
            <Sparkles size={13} aria-hidden="true" /> AI Debug Assistant
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#687068]">
            Plain-English explanations, line-level fixes and learning tips from Gemini.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAskReview(status === 'Success' ? 'improve' : 'debug')}
            disabled={!aiConfigured || !hasRun || loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4FF2B] px-3 py-2 text-[11px] font-bold text-[#060706] shadow-sm transition hover:bg-[#E2FF66] disabled:cursor-not-allowed disabled:opacity-40"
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
        <div className="mt-3 rounded-2xl border border-[#D4FF2B]/25 bg-[#D4FF2B]/[0.06] p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#D4FF2B]">
            <Info size={14} aria-hidden="true" />
            {serverState === 'offline'
              ? 'Start the compiler backend to enable AI review'
              : 'AI review needs a Gemini API key'}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#9AA39A]">
            {serverState === 'offline' ? (
              <>
                Run <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-[#F5F7F5]">npm run server:dev</code>{' '}
                in a second terminal, then add <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-[#F5F7F5]">GEMINI_API_KEY</code>{' '}
                to <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-[#F5F7F5]">.env</code>.
              </>
            ) : (
              <>
                Add <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-[#F5F7F5]">GEMINI_API_KEY</code>{' '}
                to your server <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-[#F5F7F5]">.env</code>{' '}
                file and restart the backend. The key never reaches the browser.
              </>
            )}
          </p>
        </div>
      )}

      {!hasRun && state === 'idle' && (
        <div className="mt-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5 text-center">
          <span className="mx-auto grid h-10 w-10 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-[#D4FF2B]">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <p className="mt-3 text-xs font-bold text-[#F5F7F5]">
            Run your code first
          </p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-[#687068]">
            When a run fails, the assistant explains each error in beginner-friendly language and
            can patch the line for you. On a successful run it can suggest improvements instead.
          </p>
        </div>
      )}

      {loading && (
        <div className="mt-3 space-y-2 rounded-2xl border border-[#D4FF2B]/25 bg-[#D4FF2B]/[0.06] p-4">
          <p className="flex items-center gap-2 text-xs font-bold text-[#D4FF2B]">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            Reviewing your code line by line…
          </p>
          <p className="text-[11px] text-[#9AA39A]">
            This usually takes a few seconds.
          </p>
          <div className="space-y-1.5" aria-hidden="true">
            <div className="h-2 w-3/4 animate-pulse rounded-full bg-[#D4FF2B]/20" />
            <div className="h-2 w-full animate-pulse rounded-full bg-[#D4FF2B]/20" />
            <div className="h-2 w-1/2 animate-pulse rounded-full bg-[#D4FF2B]/20" />
          </div>
        </div>
      )}

      {state === 'error' && (
        <div className="mt-3 rounded-2xl border border-rose-400/25 bg-rose-400/10 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-rose-200">
            <AlertTriangle size={14} aria-hidden="true" /> AI review could not finish
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-rose-200/80">
            {message || 'The AI reviewer is temporarily unavailable. Please try again.'}
          </p>
          <button
            type="button"
            onClick={() => onAskReview(status === 'Success' ? 'improve' : 'debug')}
            disabled={!aiConfigured || loading}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-transparent px-2.5 py-1.5 text-[10px] font-bold text-rose-200 transition hover:bg-rose-400/15 disabled:opacity-40"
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
                ? 'border-[#65A30D]/40 bg-[#101210]/45'
                : 'border-white/[0.08] bg-white/[0.03]'
            }`}
          >
            <p
              className={`flex items-start gap-1.5 text-xs font-bold ${
                success ? 'text-[#D4FF2B]' : 'text-[#F5F7F5]'
              }`}
            >
              {success ? (
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              ) : (
                <Sparkles size={14} className="mt-0.5 shrink-0 text-[#D4FF2B]" aria-hidden="true" />
              )}
              {review.status_summary}
            </p>
          </div>

          {reviewHasErrors && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#060706]/70 p-1">
                  <button
                    type="button"
                    aria-pressed={mode === 'eli5'}
                    onClick={() => toggleMode('eli5')}
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                      mode === 'eli5'
                        ? 'bg-[#D4FF2B] text-[#060706]'
                        : 'text-[#9AA39A] hover:text-[#F5F7F5]'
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
                        ? 'bg-[#D4FF2B] text-[#060706]'
                        : 'text-[#9AA39A] hover:text-[#F5F7F5]'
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
                      className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5]"
                    >
                      <Undo2 size={11} aria-hidden="true" /> Undo fix
                    </button>
                  )}
                  {canApplyAll && (
                    <button
                      type="button"
                      onClick={onApplyAll}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#D4FF2B] px-2.5 py-1.5 text-[10px] font-bold text-[#060706] transition hover:bg-[#E2FF66]"
                    >
                      <Wand2 size={11} aria-hidden="true" /> Apply all fixes
                    </button>
                  )}
                </div>
              </div>

              {appliedFixes.size > 0 && (
                <p className="rounded-xl border border-[#65A30D]/40 bg-[#101210]/45 px-3 py-2 text-[10px] leading-relaxed text-[#D4FF2B]">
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
            <div className="rounded-2xl border border-[#D4FF2B]/25 bg-[#D4FF2B]/[0.06] p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#D4FF2B]">
                <Lightbulb size={12} aria-hidden="true" /> {success ? 'Ideas to level up' : 'Avoid this next time'}
              </p>
              <ul className="mt-2 space-y-1.5">
                {review.tips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#F5F7F5]"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4FF2B]" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {status === 'Success' && result && (
        <div className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
          <label
            htmlFor="compiler-expected-output"
            className="flex items-center gap-1.5 text-xs font-bold text-[#F5F7F5]"
          >
            <Info size={13} className="text-[#D4FF2B]" aria-hidden="true" />
            Output looks wrong?
          </label>
          <p className="mt-1 text-[11px] leading-relaxed text-[#687068]">
            Describe the output you expected and the assistant will look for likely logic bugs.
          </p>
          <textarea
            id="compiler-expected-output"
            value={expectedOutput}
            onChange={(event) => onExpectedOutputChange(event.target.value)}
            rows={3}
            maxLength={4000}
            placeholder="Example: I expected 120 but the program printed 0 because the loop starts at 1…"
            className="mt-2 w-full resize-y rounded-xl border border-white/[0.08] bg-[#060706]/80 px-3 py-2 text-xs leading-relaxed text-[#F5F7F5] placeholder:text-[#687068] outline-none transition focus:border-[#D4FF2B]/50 focus:ring-2 focus:ring-[#D4FF2B]/20"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] text-[#687068]">
              Actual output is included automatically.
            </p>
            <button
              type="button"
              onClick={() => onAskReview('logic')}
              disabled={!aiConfigured || !expectedOutput.trim() || loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2.5 py-1.5 text-[10px] font-bold text-[#D4FF2B] transition hover:bg-[#D4FF2B]/20 disabled:cursor-not-allowed disabled:opacity-40"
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
