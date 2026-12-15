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
  detectLanguageMismatch,
  getCompilerLanguage,
  isCompilerLanguage,
  sourceReadsInput,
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

// Keep the editor drafts and the run guard in sync with the server limit.
// 200 KB comfortably covers 1000+ lines of source.
const MAX_SOURCE_BYTES = 200 * 1024;
const MAX_SOURCE_CHARS = 200_000;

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
        drafts[key] = value.slice(0, MAX_SOURCE_CHARS);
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
    typeof incomingState?.code === 'string' ? incomingState.code.slice(0, MAX_SOURCE_CHARS) : undefined;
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
  // Lessons that carry a sample run pre-fill stdin so pressing Run straight
  // after "Open in Compiler" reproduces the documented output instead of
  // hitting EOF and exiting with an error.
  const [stdin, setStdin] = useState(() => algorithmForQuery?.sampleInput ?? '');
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
      setStdin(algorithm.sampleInput ?? '');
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

  const languageMismatch = useMemo(
    () => detectLanguageMismatch(languageId, source),
    [languageId, source],
  );

  const showStdinHint = useMemo(
    () => sourceReadsInput(source) && !stdin.trim(),
    [source, stdin],
  );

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
      setRunError((prev) =>
        prev && (prev.includes('404') || prev.includes('Could not reach') || prev.includes('backend'))
          ? null
          : prev,
      );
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

  const handleSwitchToDetectedLanguage = (next: CompilerLanguageId) => {
    if (next === languageId || isRunning) return;
    // Keep the current source when accepting the mismatch suggestion.
    setDrafts((current) => ({ ...current, [languageId]: source, [next]: source }));
    setLanguageId(next);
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
    languageForReview: CompilerLanguageId = languageId,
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
          language: languageForReview,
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

    if (new TextEncoder().encode(source).length > MAX_SOURCE_BYTES) {
      setStatus('Idle');
      setRunError(
        'This program is too large to run. Keep the source under 200 KB — try removing unused code or splitting it into smaller experiments.',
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
        source: codeAtRun.slice(0, MAX_SOURCE_CHARS),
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
          void requestReview('debug', response, codeAtRun, false, languageAtRun);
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

  const providerLabel =
    executionProvider === 'judge0'
      ? 'Judge0'
      : executionProvider === 'godbolt'
        ? 'Godbolt'
        : 'Piston';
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
    good: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
    warn: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    neutral: 'border-white/[0.08] bg-white/[0.04] text-[#9AA39A]',
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#060706]/60 backdrop-blur-md">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#D4FF2B]/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-[#65A30D]/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#687068]"
          >
            <Link to="/" className="transition hover:text-[#D4FF2B]">
              Home
            </Link>
            <ArrowRight size={11} aria-hidden="true" />
            <span className="text-[#9AA39A]">Compiler</span>
          </nav>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#D4FF2B]">
                <Terminal size={12} aria-hidden="true" /> Compiler
              </p>
              <h1 className="display-heading mt-3 text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl lg:text-5xl">
                Run code. Fix mistakes.{' '}
                <span className="font-editorial-italic text-[1.08em]">Learn faster.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9AA39A] sm:text-base">
                Write in 20 languages, run safely in a sandbox, and get line-by-line explanations
                when something breaks. Your code never runs in this browser tab.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210]/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#9AA39A]">
                  <ShieldCheck size={12} className="text-[#D4FF2B]" aria-hidden="true" />
                  Sandboxed execution
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210]/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#9AA39A]">
                  <Sparkles size={12} className="text-[#D4FF2B]" aria-hidden="true" />
                  Gemini debug assistant
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210]/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#9AA39A]">
                  <Code2 size={12} className="text-[#65A30D]" aria-hidden="true" />
                  {COMPILER_LANGUAGES.length} languages
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-semibold ${chipStyles[serverChip.tone]}`}
                >
                  <Server size={12} aria-hidden="true" />
                  {serverChip.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-semibold ${chipStyles[aiChip.tone]}`}
                >
                  <Sparkles size={12} aria-hidden="true" />
                  {aiChip.label}
                </span>
                {serverState === 'offline' && (
                  <button
                    type="button"
                    onClick={() => void refreshHealth()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210] px-2.5 py-1.5 font-mono text-[10px] font-bold text-[#F5F7F5] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B]"
                  >
                    <RefreshCw size={11} aria-hidden="true" /> Retry
                  </button>
                )}
              </div>
            </div>

            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-white/[0.08] bg-[#101210]/80 px-3 py-2 text-xs font-bold text-[#F5F7F5] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B] lg:self-end"
            >
              <BookOpen size={14} aria-hidden="true" /> Browse lessons
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section className="obsidian-glass rounded-2xl p-3 shadow-lg shadow-black/40">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="compiler-language" className="sr-only">
              Programming language
            </label>
            <div className="relative">
              <Code2
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#687068]"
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
                className="h-10 min-w-[180px] appearance-none rounded-xl border border-white/[0.08] bg-[#060706]/90 py-1 pl-8 pr-8 font-mono text-xs font-bold text-[#F5F7F5] outline-none transition hover:border-[#D4FF2B]/35 focus:border-[#D4FF2B]/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {COMPILER_LANGUAGES.map((language) => (
                  <option key={language.id} value={language.id} className="bg-[#101210] text-[#F5F7F5]">
                    {language.name} ({language.extension})
                  </option>
                ))}
              </select>
              <span
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687068]"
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
                className="gloss-pill-lime inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-bold text-[#060706] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRunning ? (
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Play size={14} aria-hidden="true" />
                )}
                {isRunning ? 'Running”¦' : 'Run'}
              </button>
              <button
                type="button"
                onClick={handleStop}
                disabled={!isRunning}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-xs font-bold text-[#9AA39A] transition hover:border-rose-400/40 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Square size={12} aria-hidden="true" /> Stop
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={isRunning}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-xs font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={12} aria-hidden="true" /> Clear
              </button>
              <button
                type="button"
                onClick={handleResetTemplate}
                disabled={isRunning}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-xs font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={12} aria-hidden="true" /> Reset template
              </button>
            </div>
          </div>

          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-[#687068]">
            <span className="inline-flex items-center gap-1 text-[#9AA39A]">
              <Keyboard size={11} className="text-[#D4FF2B]" aria-hidden="true" /> Ctrl/Cmd + Enter to run
            </span>
            <span>Source and stdin limits are enforced by the backend.</span>
            <span>Your code is sent to a remote sandbox, never executed here.</span>
          </p>

          {languageMismatch && (
            <div
              role="alert"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
                <span>
                  This looks like {getCompilerLanguage(languageMismatch).name} code, but{' '}
                  {getCompilerLanguage(languageId).name} is selected.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleSwitchToDetectedLanguage(languageMismatch)}
                disabled={isRunning}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300/40 bg-amber-400/20 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-100 transition hover:border-amber-200/60 hover:bg-amber-400/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Switch to {getCompilerLanguage(languageMismatch).name}
              </button>
            </div>
          )}

          {runError && (
            <div
              role="alert"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-xs text-rose-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rose-300" aria-hidden="true" />
                <span>{runError}</span>
              </div>
              {serverState === 'offline' && (
                <button
                  type="button"
                  onClick={() => void refreshHealth()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-300/30 bg-rose-400/15 px-2.5 py-1 font-mono text-[10px] font-bold text-rose-100 transition hover:border-rose-200/50 hover:bg-rose-400/25"
                >
                  <RefreshCw size={11} aria-hidden="true" /> Retry
                </button>
              )}
            </div>
          )}
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <section className="obsidian-glass flex min-w-0 flex-col rounded-3xl p-4 shadow-2xl shadow-black/40 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                  <Code2 size={15} className="text-[#D4FF2B]" aria-hidden="true" />
                  Code editor
                </h2>
                <p className="mt-0.5 font-mono text-[10px] text-[#687068]">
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
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 font-mono text-[10px] font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5]"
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
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 font-mono text-[10px] font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5]"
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
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]"
                >
                  Standard input (stdin)
                </label>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] font-bold text-[#687068]">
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
                className="mt-1.5 w-full resize-y rounded-xl border border-white/[0.08] bg-[#060706]/80 px-3 py-2 font-mono text-xs leading-relaxed text-[#F5F7F5] placeholder:text-[#687068] outline-none transition focus:border-[#D4FF2B]/50 focus:ring-2 focus:ring-[#D4FF2B]/20"
              />
              {showStdinHint && (
                <p
                  role="status"
                  className="mt-2 flex items-center gap-1.5 rounded-lg border border-amber-400/25 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200"
                >
                  <AlertTriangle size={12} className="shrink-0 text-amber-300" aria-hidden="true" />
                  Your program reads input, but STDIN is empty.
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4FF2B]/25 bg-[#D4FF2B]/[0.06] px-3 py-2">
              <p className="flex min-w-0 items-start gap-1.5 text-[10px] leading-relaxed text-[#9AA39A]">
                <Sparkles size={12} className="mt-0.5 shrink-0 text-[#D4FF2B]" aria-hidden="true" />
                {detectedAlgorithm ? (
                  <span>
                    Detected <strong className="text-[#F5F7F5]">{detectedAlgorithm.title}</strong> in your code. Open the
                    animated lesson for this algorithm.
                  </span>
                ) : (
                  <span>
                    Tip: include a known name like <strong className="text-[#F5F7F5]">bubbleSort</strong> or{' '}
                    <strong className="text-[#F5F7F5]">binarySearch</strong> to unlock the visualiser bridge.
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={handleVisualize}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#D4FF2B] px-2.5 py-1.5 text-[10px] font-bold text-[#060706] transition hover:bg-[#E2FF66]"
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

        <section className="obsidian-glass mt-6 rounded-3xl p-5 shadow-lg shadow-black/40">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                <History size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                Run history
              </h2>
              <p className="mt-0.5 font-mono text-[11px] text-[#687068]">
                The last {history.length > 0 ? history.length : 10} runs are stored in this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={11} aria-hidden="true" /> Clear history
            </button>
          </div>

          {history.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-6 text-center">
              <p className="text-xs font-bold text-[#F5F7F5]">
                No runs yet
              </p>
              <p className="mt-1 text-[11px] text-[#687068]">
                Run a program and it will appear here so you can reload it later.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-white/[0.08]">
              {history.map((entry) => (
                <li key={entry.id}>
                  <div className="flex flex-wrap items-center gap-2 py-2.5">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${HISTORY_DOT[entry.status]}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-[100px] text-xs font-bold text-[#F5F7F5]">
                      {entry.languageName}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                        entry.status === 'Success'
                          ? 'border border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                          : entry.status === 'Time Limit Exceeded'
                            ? 'border border-amber-400/30 bg-amber-400/10 text-amber-300'
                            : 'border border-rose-400/30 bg-rose-400/10 text-rose-300'
                      }`}
                    >
                      {entry.status}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#687068]">
                      <Clock size={10} aria-hidden="true" /> {formatSeconds(entry.time)}
                    </span>
                    <span className="font-mono text-[10px] text-[#687068]">
                      {formatMemory(entry.memory)}
                    </span>
                    <span className="ml-auto font-mono text-[10px] text-[#687068]">
                      {timeAgo(entry.at)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLoadHistory(entry)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[10px] font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B]"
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
          <div className="obsidian-spotlight rounded-2xl p-4">
            <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
              <ShieldCheck size={13} className="text-[#D4FF2B]" aria-hidden="true" /> Safe by
              design
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#9AA39A]">
              User code is forwarded to a sandbox provider with server-side limits. It is never run
              in this page, through eval, or in the API process.
            </p>
          </div>
          <div className="obsidian-spotlight rounded-2xl p-4">
            <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
              <Wand2 size={13} className="text-[#D4FF2B]" aria-hidden="true" /> AI, reviewed by you
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#9AA39A]">
              Fixes are suggestions. Nothing generated by the assistant runs automatically — apply
              a patch, read it, then press Run.
            </p>
          </div>
          <div className="obsidian-spotlight rounded-2xl p-4">
            <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
              <AlertTriangle size={13} className="text-amber-300" aria-hidden="true" /> If something
              fails
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#9AA39A]">
              Backend offline? Run <code className="font-mono text-[10px] text-[#D4FF2B]">npm run server:dev</code>{' '}
              in a second terminal. A sandbox outage is reported in the Errors tab with a friendly
              message.
            </p>
          </div>
        </section>

        <p className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#687068]">
          <CheckCircle2 size={12} className="text-[#D4FF2B]" aria-hidden="true" />
          AI suggestions may be inaccurate. Always review before applying.
          <span className="text-white/20">·</span>
          <XCircle size={12} className="text-rose-400" aria-hidden="true" />
          Never paste secrets into code you run.
          <span className="text-white/20">·</span>
          <Clock size={12} className="text-amber-300" aria-hidden="true" />
          Long-running programs are stopped by the server timeout.
        </p>
      </div>
    </div>
  );
}
