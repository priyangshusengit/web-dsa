import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  History,
  Keyboard,
  Loader2,
  Play,
  Redo2,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldCheck,
  Sparkles,
  Square,
  Terminal,
  Trash2,
  Undo2,
  Wand2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getAlgorithm } from '../lib/algorithms';
import { requestAiReview, runCode, getCompilerHealth, CompilerApiError } from '../features/compiler/api';
import { combinedErrorText, formatMemory, formatSeconds, parseErrorLocations } from '../features/compiler/errorParsing';
import { fixKey, toSingleLine } from '../features/compiler/aiValidation';
import { addHistoryEntry, clearHistory, loadHistory } from '../features/compiler/history';
import { AiHelpPanel, type AiPanelState, type ServerState } from '../features/compiler/AiHelpPanel';
import {
  CompilerEditor,
  type CompilerEditorHandle,
} from '../features/compiler/CompilerEditor';
import {
  COMPILER_LANGUAGES,
  DEFAULT_COMPILER_LANGUAGE,
  detectAlgorithmId,
  getCompilerLanguage,
  isCompilerLanguage,
} from '../features/compiler/languages';
import { OutputConsole } from '../features/compiler/OutputConsole';
import type {
  AiErrorSuggestion,
  AiReview,
  CompilerLanguageId,
  ConsoleTab,
  RunHistoryEntry,
  RunResult,
  RunStatus,
} from '../features/compiler/types';

const DRAFTS_KEY = 'codelearn.compiler.drafts.v1';

function loadDrafts(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DRAFTS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const drafts: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (isCompilerLanguage(key) && typeof value === 'string') {
        drafts[key] = value.slice(0, 60_000);
      }
    }
    return drafts;
  } catch {
    return {};
  }
}

function saveDrafts(drafts: Record<string, string>) {
  try {
    window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // Drafts are a convenience; the editor still works without storage.
  }
}

function timeAgo(at: number): string {
  const seconds = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (seconds < 45) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(at).toLocaleDateString();
}

const HISTORY_DOT: Record<RunHistoryEntry['status'], string> = {
  Success: 'bg-emerald-500',
  'Compile Error': 'bg-rose-500',
  'Runtime Error': 'bg-rose-500',
  'Time Limit Exceeded': 'bg-amber-500',
};

export function CompilerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { language: preferredLanguage } = useLanguage();
  const requestedLanguage = searchParams.get('language');
  const requestedAlgorithm = searchParams.get('algorithm');
  const algorithmForQuery = requestedAlgorithm ? getAlgorithm(requestedAlgorithm) : undefined;
  const incomingState = location.state as { code?: unknown; language?: unknown } | null;
  const incomingCode =
    typeof incomingState?.code === 'string' ? incomingState.code.slice(0, 60_000) : undefined;
  const incomingLanguage =
    typeof incomingState?.language === 'string' && isCompilerLanguage(incomingState.language)
      ? incomingState.language
      : undefined;

  const initialLanguage: CompilerLanguageId = useMemo(() => {
    if (incomingLanguage) return incomingLanguage;
    if (requestedLanguage && isCompilerLanguage(requestedLanguage)) return requestedLanguage;
    if (algorithmForQuery) {
      const supported = Object.keys(algorithmForQuery.implementations) as CompilerLanguageId[];
      if (algorithmForQuery.implementations[preferredLanguage]) return preferredLanguage;
      if (supported[0]) return supported[0];
    }
    if (isCompilerLanguage(preferredLanguage)) return preferredLanguage;
    return DEFAULT_COMPILER_LANGUAGE;
    // The query string is only used to choose the initial language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const loaded = loadDrafts();
    if (incomingCode) loaded[initialLanguage] = incomingCode;
    return loaded;
  });
  const [languageId, setLanguageId] = useState<CompilerLanguageId>(initialLanguage);
  const [source, setSource] = useState(() => {
    if (incomingCode) return incomingCode;
    if (algorithmForQuery) {
      const implementation = algorithmForQuery.implementations[initialLanguage];
      if (implementation?.code) return implementation.code;
    }
    return drafts[initialLanguage] ?? getCompilerLanguage(initialLanguage).starter;
  });
  const [stdin, setStdin] = useState('');
  const [status, setStatus] = useState<RunStatus>('Idle');
  const [result, setResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [errorLocations, setErrorLocations] = useState<ReturnType<typeof parseErrorLocations>>([]);
  const [tab, setTab] = useState<ConsoleTab>('output');
  const [isRunning, setIsRunning] = useState(false);
  const [history, setHistory] = useState<RunHistoryEntry[]>(loadHistory);
  const [serverState, setServerState] = useState<ServerState>('checking');
  const [aiConfigured, setAiConfigured] = useState(false);
  const [executionProvider, setExecutionProvider] = useState('piston');
  const [aiState, setAiState] = useState<AiPanelState>('idle');
  const [aiReview, setAiReview] = useState<AiReview | null>(null);
  const [aiMessage, setAiMessage] = useState('');
  const [aiSourceSnapshot, setAiSourceSnapshot] = useState(source);
  const [appliedFixes, setAppliedFixes] = useState<Set<string>>(new Set());
  const [expectedOutput, setExpectedOutput] = useState('');

  const editorRef = useRef<CompilerEditorHandle>(null);
  const runningRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const aiLoadingRef = useRef(false);
  const aiAbortRef = useRef<AbortController | null>(null);
  const runRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const timer = window.setTimeout(() => saveDrafts(drafts), 500);
    return () => window.clearTimeout(timer);
  }, [drafts]);

  useEffect(() => {
    let active = true;
    getCompilerHealth()
      .then((health) => {
        if (!active) return;
        setServerState('online');
        setAiConfigured(health.aiConfigured);
        setExecutionProvider(health.executionProvider);
      })
      .catch(() => {
        if (active) setServerState('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!requestedAlgorithm) return;
    const algorithm = getAlgorithm(requestedAlgorithm);
    if (!algorithm) return;
    const nextLanguage =
      requestedLanguage && isCompilerLanguage(requestedLanguage) ? requestedLanguage : languageId;
    const implementation = algorithm.implementations[nextLanguage];
    if (implementation?.code) {
      setLanguageId(nextLanguage);
      setSource(implementation.code);
      setDrafts((current) => ({ ...current, [nextLanguage]: implementation.code }));
      setStatus('Idle');
      setResult(null);
      setRunError(null);
      setErrorLocations([]);
      setAiState('idle');
      setAiReview(null);
      setAiMessage('');
      setAppliedFixes(new Set());
      setExpectedOutput('');
      setTab('output');
    }
    // Only react to navigation between lessons; typing must not overwrite code.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedAlgorithm, requestedLanguage]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key !== 'Enter') return;
      event.preventDefault();
      runRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      aiAbortRef.current?.abort();
    },
    [],
  );

  const detectedAlgorithm = useMemo(() => {
    const id = detectAlgorithmId(source);
    return id ? getAlgorithm(id) : undefined;
  }, [source]);

  const errorLines = useMemo(
    () => errorLocations.map((location) => location.line),
    [errorLocations],
  );

  const refreshHealth = async () => {
    setServerState('checking');
    try {
      const health = await getCompilerHealth();
      setServerState('online');
      setAiConfigured(health.aiConfigured);
      setExecutionProvider(health.executionProvider);
    } catch {
      setServerState('offline');
      setAiConfigured(false);
    }
  };

  const resetRunState = () => {
    setStatus('Idle');
    setResult(null);
    setRunError(null);
    setErrorLocations([]);
    setAiState('idle');
    setAiReview(null);
    setAiMessage('');
    setAppliedFixes(new Set());
    setTab('output');
  };

  const handleSourceChange = (value: string) => {
    setSource(value);
    setDrafts((current) => ({ ...current, [languageId]: value }));
  };

  const handleLanguageChange = (next: CompilerLanguageId) => {
    if (next === languageId || isRunning) return;
    setDrafts((current) => ({ ...current, [languageId]: source }));
    const nextSource = drafts[next] ?? getCompilerLanguage(next).starter;
    setLanguageId(next);
    setSource(nextSource);
    resetRunState();
    setExpectedOutput('');
  };

  const handleClear = () => {
    setSource('');
    setDrafts((current) => ({ ...current, [languageId]: '' }));
    resetRunState();
    editorRef.current?.focus();
  };

  const handleResetTemplate = () => {
    const starter = getCompilerLanguage(languageId).starter;
    setSource(starter);
    setDrafts((current) => ({ ...current, [languageId]: starter }));
    resetRunState();
    editorRef.current?.focus();
  };

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
  };

  async function requestReview(
    mode: 'debug' | 'improve' | 'logic',
    runResult: RunResult | null = result,
    code: string = source,
    switchTab = true,
  ) {
    if (aiLoadingRef.current) return;
    if (!aiConfigured) {
      setAiState('error');
      setAiMessage(
        'AI review is not configured on the server. Add GEMINI_API_KEY to your .env file and restart the backend.',
      );
      if (switchTab) setTab('ai');
      return;
    }

    aiLoadingRef.current = true;
    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;
    setAiState('loading');
    setAiMessage('');
    setAiReview(null);
    setAiSourceSnapshot(code);
    setAppliedFixes(new Set());
    if (switchTab) setTab('ai');

    try {
      const review = await requestAiReview(
        {
          language: languageId,
          source: code,
          stdin,
          error: runResult ? combinedErrorText(runResult) : runError ?? '',
          stdout: runResult?.stdout ?? '',
          expectedOutput,
          runStatus: runResult?.status ?? 'Runtime Error',
          mode,
        },
        controller.signal,
      );
      setAiReview(review);
      setAiState('ready');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setAiState('error');
      setAiMessage(
        error instanceof Error ? error.message : 'The AI reviewer is unavailable right now.',
      );
    } finally {
      if (aiAbortRef.current === controller) {
        aiLoadingRef.current = false;
        aiAbortRef.current = null;
      }
    }
  }

  async function run() {
    if (runningRef.current) return;
    if (!source.trim()) {
      setStatus('Idle');
      setRunError('Write some code before pressing Run.');
      setTab('errors');
      editorRef.current?.focus();
      return;
    }

    if (new TextEncoder().encode(source).length > 50 * 1024) {
      setStatus('Idle');
      setRunError(
        'This program is too large to run. Keep the source under 50 KB — try removing unused code or splitting it into smaller experiments.',
      );
      setTab('errors');
      return;
    }

    if (aiLoadingRef.current) {
      aiAbortRef.current?.abort();
      aiAbortRef.current = null;
      aiLoadingRef.current = false;
    }

    runningRef.current = true;
    setIsRunning(true);
    setExpectedOutput('');
    const controller = new AbortController();
    abortRef.current = controller;
    const codeAtRun = source;
    const stdinAtRun = stdin;
    const languageAtRun = languageId;

    setStatus('Running...');
    setResult(null);
    setRunError(null);
    setErrorLocations([]);
    setAiState('idle');
    setAiReview(null);
    setAiMessage('');
    setAppliedFixes(new Set());
    setTab('output');

    try {
      const response = await runCode(
        { language: languageAtRun, source: codeAtRun, stdin: stdinAtRun },
        controller.signal,
      );
      setResult(response);
      setStatus(response.status);
      setServerState('online');

      const entry: RunHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        at: Date.now(),
        language: languageAtRun,
        languageName: getCompilerLanguage(languageAtRun).name,
        status: response.status,
        time: response.time,
        memory: response.memory,
        source: codeAtRun.slice(0, 60_000),
        stdin: stdinAtRun.slice(0, 10_000),
        stdout: response.stdout.slice(0, 8_000),
      };
      setHistory((current) => addHistoryEntry(current, entry));

      if (response.status === 'Success') {
        setTab('output');
      } else {
        const raw = combinedErrorText(response);
        setErrorLocations(parseErrorLocations(raw, codeAtRun));
        setTab('errors');
        if (aiConfigured) {
          void requestReview('debug', response, codeAtRun, false);
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setStatus('Idle');
        setRunError('Run stopped by you. Edit the code and run again when ready.');
      } else {
        setStatus('Runtime Error');
        setRunError(
          error instanceof Error
            ? error.message
            : 'The compiler request failed. Please try again in a moment.',
        );
        if (error instanceof CompilerApiError && error.code === 'NETWORK_ERROR') {
          setServerState('offline');
        }
      }
      setTab('errors');
    } finally {
      runningRef.current = false;
      setIsRunning(false);
      abortRef.current = null;
    }
  }

  runRef.current = run;

  const handleJumpToLine = (line: number, column?: number | null) => {
    editorRef.current?.jumpToLine(line, column);
  };

  const handleApplyFix = (error: AiErrorSuggestion) => {
    const corrected = toSingleLine(error.corrected_line);
    const editor = editorRef.current;
    if (!corrected || !editor) return;
    if (!editor.applyLineFix(error.line, corrected)) return;
    const next = editor.getValue();
    setSource(next);
    setDrafts((current) => ({ ...current, [languageId]: next }));
    setAppliedFixes((current) => new Set(current).add(fixKey(error.line, error.corrected_line)));
    setErrorLocations((current) => current.filter((location) => location.line !== error.line));
  };

  const handleApplyAll = () => {
    const editor = editorRef.current;
    if (!editor || !aiReview) return;

    let next = source;
    let applied = 0;
    if (aiReview.errors.some((error) => toSingleLine(error.corrected_line))) {
      const lines = source.split(/\r?\n/);
      for (const error of aiReview.errors) {
        const corrected = toSingleLine(error.corrected_line);
        if (!corrected) continue;
        if (error.line >= 1 && error.line <= lines.length) {
          lines[error.line - 1] = corrected;
          applied += 1;
        }
      }
      next = lines.join('\n');
    } else if (aiReview.fixed_code.trim()) {
      // Only use the full program when there are no line patches to apply.
      next = aiReview.fixed_code;
      applied = aiReview.errors.length;
    }

    if (applied === 0) return;
    if (!editor.applyFullCode(next)) return;
    setSource(next);
    setDrafts((current) => ({ ...current, [languageId]: next }));
    setAppliedFixes(
      new Set(aiReview.errors.map((error) => fixKey(error.line, error.corrected_line))),
    );
    setErrorLocations([]);
  };

  const handleUndoFix = () => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.undo();
    const next = editor.getValue();
    setSource(next);
    setDrafts((current) => ({ ...current, [languageId]: next }));
    setAppliedFixes(new Set());
    if (result) {
      setErrorLocations(parseErrorLocations(combinedErrorText(result), next));
    }
  };

  const handleLoadHistory = (entry: RunHistoryEntry) => {
    setLanguageId(entry.language);
    setSource(entry.source);
    setStdin(entry.stdin);
    setDrafts((current) => ({ ...current, [entry.language]: entry.source }));
    resetRunState();
    setExpectedOutput('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    setHistory(clearHistory());
  };

  const handleVisualize = () => {
    if (!detectedAlgorithm) {
      navigate('/explore');
      return;
    }
    navigate(`/algorithms/${detectedAlgorithm.id}#lab`, {
      state: { fromCompiler: true, code: source, language: languageId },
    });
  };

  const providerLabel = executionProvider === 'judge0' ? 'Judge0' : 'Piston';
  const serverChip =
    serverState === 'online'
      ? { label: `Backend online · ${providerLabel}`, tone: 'good' as const }
      : serverState === 'checking'
        ? { label: 'Checking backend…', tone: 'neutral' as const }
        : { label: 'Backend offline', tone: 'warn' as const };
  const aiChip =
    serverState === 'offline'
      ? { label: 'AI offline', tone: 'warn' as const }
      : aiConfigured
        ? { label: 'AI review ready', tone: 'good' as const }
        : { label: 'AI needs GEMINI_API_KEY', tone: 'neutral' as const };

  const chipStyles = {
    good: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300',
    warn: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300',
    neutral: 'border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300',
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 bg-white/60 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-600/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-fuchsia-400/10 blur-3xl dark:bg-fuchsia-600/10"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500"
          >
            <Link to="/" className="transition hover:text-indigo-600 dark:hover:text-indigo-300">
              Home
            </Link>
            <ArrowRight size={11} aria-hidden="true" />
            <span className="text-slate-600 dark:text-slate-300">Compiler</span>
          </nav>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-700 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-400/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                <Terminal size={12} aria-hidden="true" /> Compiler
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
                Run code. Fix mistakes.{' '}
                <span className="text-gradient">Learn faster.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                Write in 20 languages, run safely in a sandbox, and get line-by-line explanations
                when something breaks. Your code never runs in this browser tab.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <ShieldCheck size={12} className="text-emerald-500" aria-hidden="true" />
                  Sandboxed execution
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <Sparkles size={12} className="text-indigo-500" aria-hidden="true" />
                  Gemini debug assistant
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <Code2 size={12} className="text-violet-500" aria-hidden="true" />
                  {COMPILER_LANGUAGES.length} languages
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold shadow-sm ${chipStyles[serverChip.tone]}`}
                >
                  <Server size={12} aria-hidden="true" />
                  {serverChip.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold shadow-sm ${chipStyles[aiChip.tone]}`}
                >
                  <Sparkles size={12} aria-hidden="true" />
                  {aiChip.label}
                </span>
                {serverState === 'offline' && (
                  <button
                    type="button"
                    onClick={() => void refreshHealth()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white"
                  >
                    <RefreshCw size={11} aria-hidden="true" /> Retry
                  </button>
                )}
              </div>
            </div>

            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white lg:self-end"
            >
              <BookOpen size={14} aria-hidden="true" /> Browse lessons
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="compiler-language" className="sr-only">
              Programming language
            </label>
            <div className="relative">
              <Code2
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="compiler-language"
                value={languageId}
                disabled={isRunning}
                onChange={(event) => {
                  const next = event.target.value;
                  if (isCompilerLanguage(next)) handleLanguageChange(next);
                }}
                className="h-10 min-w-[180px] appearance-none rounded-xl border border-slate-200 bg-slate-50 py-1 pl-8 pr-8 text-xs font-bold text-slate-700 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20"
              >
                {COMPILER_LANGUAGES.map((language) => (
                  <option key={language.id} value={language.id}>
                    {language.name} ({language.extension})
                  </option>
                ))}
              </select>
              <span
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              >
                ▾
              </span>
            </div>

            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void run()}
                disabled={isRunning}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-xs font-bold text-white shadow-sm shadow-indigo-500/20 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRunning ? (
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Play size={14} aria-hidden="true" />
                )}
                {isRunning ? 'Running…' : 'Run'}
              </button>
              <button
                type="button"
                onClick={handleStop}
                disabled={!isRunning}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-rose-400/30 dark:hover:text-rose-300"
              >
                <Square size={12} aria-hidden="true" /> Stop
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={isRunning}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white"
              >
                <Trash2 size={12} aria-hidden="true" /> Clear
              </button>
              <button
                type="button"
                onClick={handleResetTemplate}
                disabled={isRunning}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white"
              >
                <RotateCcw size={12} aria-hidden="true" /> Reset template
              </button>
            </div>
          </div>

          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 dark:text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Keyboard size={11} aria-hidden="true" /> Ctrl/Cmd + Enter to run
            </span>
            <span>Source and stdin limits are enforced by the backend.</span>
            <span>Your code is sent to a remote sandbox, never executed here.</span>
          </p>
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <section className="flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <Code2 size={15} className="text-indigo-500" aria-hidden="true" />
                  Code editor
                </h2>
                <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                  {getCompilerLanguage(languageId).name} ·{' '}
                  {getCompilerLanguage(languageId).extension.replace('.', '')}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    editorRef.current?.undo();
                    const next = editorRef.current?.getValue() ?? source;
                    setSource(next);
                    setDrafts((current) => ({ ...current, [languageId]: next }));
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-bold text-slate-500 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white"
                  aria-label="Undo last editor change"
                >
                  <Undo2 size={12} aria-hidden="true" /> Undo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editorRef.current?.redo();
                    const next = editorRef.current?.getValue() ?? source;
                    setSource(next);
                    setDrafts((current) => ({ ...current, [languageId]: next }));
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-bold text-slate-500 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white"
                  aria-label="Redo editor change"
                >
                  <Redo2 size={12} aria-hidden="true" /> Redo
                </button>
              </div>
            </div>

            <CompilerEditor
              ref={editorRef}
              value={source}
              languageId={languageId}
              errorLines={errorLines}
              onChange={handleSourceChange}
              onRun={() => void run()}
            />

            <div className="mt-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="compiler-stdin"
                  className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500"
                >
                  Standard input (stdin)
                </label>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  optional
                </span>
              </div>
              <textarea
                id="compiler-stdin"
                value={stdin}
                onChange={(event) => setStdin(event.target.value)}
                rows={3}
                maxLength={10_000}
                spellCheck={false}
                placeholder="Input passed to your program, exactly as if typed in a terminal.&#10;Example: 5&#10;10 20 30"
                className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs leading-relaxed text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200/60 bg-indigo-50/60 px-3 py-2 dark:border-indigo-400/20 dark:bg-indigo-400/10">
              <p className="flex min-w-0 items-start gap-1.5 text-[10px] leading-relaxed text-indigo-900/80 dark:text-indigo-100/80">
                <Sparkles size={12} className="mt-0.5 shrink-0 text-indigo-500" aria-hidden="true" />
                {detectedAlgorithm ? (
                  <span>
                    Detected <strong>{detectedAlgorithm.title}</strong> in your code. Open the
                    animated lesson for this algorithm.
                  </span>
                ) : (
                  <span>
                    Tip: include a known name like <strong>bubbleSort</strong> or{' '}
                    <strong>binarySearch</strong> to unlock the visualiser bridge.
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={handleVisualize}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-bold text-indigo-700 shadow-sm ring-1 ring-inset ring-indigo-200 transition hover:bg-indigo-50 dark:bg-white/10 dark:text-indigo-200 dark:ring-indigo-400/20"
              >
                {detectedAlgorithm ? 'Visualize this code' : 'Browse lessons'}
                <ArrowRight size={11} aria-hidden="true" />
              </button>
            </div>
          </section>

          <OutputConsole
            tab={tab}
            onTabChange={setTab}
            status={status}
            result={result}
            runError={runError}
            errorLocations={errorLocations}
            aiReady={aiState === 'ready'}
            onJumpToLine={handleJumpToLine}
            aiPanel={
              <AiHelpPanel
                state={aiState}
                review={aiReview}
                message={aiMessage}
                aiConfigured={aiConfigured}
                serverState={serverState}
                status={status}
                result={result}
                source={aiSourceSnapshot}
                runError={runError}
                errorLocations={errorLocations}
                expectedOutput={expectedOutput}
                onExpectedOutputChange={setExpectedOutput}
                onAskReview={(mode) => void requestReview(mode)}
                onApplyFix={handleApplyFix}
                onApplyAll={handleApplyAll}
                appliedFixes={appliedFixes}
                onUndoFix={handleUndoFix}
                onJumpToLine={handleJumpToLine}
              />
            }
          />
        </div>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <History size={16} className="text-indigo-500" aria-hidden="true" />
                Run history
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                The last {history.length > 0 ? history.length : 10} runs are stored in this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-500 transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white"
            >
              <Trash2 size={11} aria-hidden="true" /> Clear history
            </button>
          </div>

          {history.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-6 text-center dark:border-white/10 dark:bg-white/[0.02]">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                No runs yet
              </p>
              <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                Run a program and it will appear here so you can reload it later.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200/80 dark:divide-white/10">
              {history.map((entry) => (
                <li key={entry.id}>
                  <div className="flex flex-wrap items-center gap-2 py-2.5">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${HISTORY_DOT[entry.status]}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-[100px] text-xs font-bold text-slate-700 dark:text-slate-200">
                      {entry.languageName}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        entry.status === 'Success'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300'
                          : entry.status === 'Time Limit Exceeded'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300'
                      }`}
                    >
                      {entry.status}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
                      <Clock size={10} aria-hidden="true" /> {formatSeconds(entry.time)}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      {formatMemory(entry.memory)}
                    </span>
                    <span className="ml-auto text-[10px] text-slate-400 dark:text-slate-500">
                      {timeAgo(entry.at)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLoadHistory(entry)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-indigo-200"
                    >
                      Load
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
              <ShieldCheck size={13} className="text-emerald-500" aria-hidden="true" /> Safe by
              design
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              User code is forwarded to a sandbox provider with server-side limits. It is never run
              in this page, through eval, or in the API process.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
              <Wand2 size={13} className="text-indigo-500" aria-hidden="true" /> AI, reviewed by you
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Fixes are suggestions. Nothing generated by the assistant runs automatically — apply
              a patch, read it, then press Run.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
              <AlertTriangle size={13} className="text-amber-500" aria-hidden="true" /> If something
              fails
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Backend offline? Run <code className="font-mono text-[10px]">npm run server:dev</code>{' '}
              in a second terminal. A sandbox outage is reported in the Errors tab with a friendly
              message.
            </p>
          </div>
        </section>

        <p className="mt-6 flex flex-wrap items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500">
          <CheckCircle2 size={12} className="text-emerald-500" aria-hidden="true" />
          AI suggestions may be inaccurate. Always review before applying.
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <XCircle size={12} className="text-rose-400" aria-hidden="true" />
          Never paste secrets into code you run.
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <Clock size={12} className="text-amber-500" aria-hidden="true" />
          Long-running programs are stopped by the server timeout.
        </p>
      </div>
    </div>
  );
}
