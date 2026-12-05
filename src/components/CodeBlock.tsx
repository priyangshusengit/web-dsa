import { Check, Copy, TerminalSquare } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getLanguage } from '../data/languages';
import type { CodeNote, LanguageId } from '../data/types';
import { highlightCode, type TokenType } from '../lib/highlight';

export const TOKEN_CLASS: Record<TokenType, string> = {
  plain: 'text-slate-200',
  keyword: 'text-fuchsia-300',
  string: 'text-emerald-300',
  number: 'text-amber-300',
  comment: 'text-slate-500 italic',
  function: 'text-sky-300',
  operator: 'text-slate-400',
  meta: 'text-violet-300',
};

interface CodeBlockProps {
  code: string;
  language?: LanguageId;
  filename?: string;
  notes?: CodeNote[];
  label?: string;
}

export function CodeBlock({
  code,
  language,
  filename,
  notes = [],
  label = 'Code example',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(notes[0]?.line ?? null);

  const languageMeta = language ? getLanguage(language) : undefined;
  const lines = useMemo(
    () =>
      language
        ? highlightCode(code, language)
        : code.split('\n').map((line) => [{ text: line, type: 'plain' as const }]),
    [code, language],
  );

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    setActiveLine(notes[0]?.line ?? null);
  }, [code, notes]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } catch {
        setCopied(false);
      }
      document.body.removeChild(textarea);
    }
  };

  const displayName = filename ?? (languageMeta ? `example${languageMeta.extension}` : 'pseudocode.txt');

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220] shadow-2xl shadow-slate-950/20">
      <div className="flex items-center gap-3 border-b border-white/5 bg-white/[0.025] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 text-[11px] text-slate-400">
          <TerminalSquare size={13} className="shrink-0 text-slate-500" aria-hidden="true" />
          <span className="truncate font-mono">{displayName}</span>
          {languageMeta && (
            <span
              className="hidden shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold sm:inline"
              style={{ color: languageMeta.color, backgroundColor: `${languageMeta.color}18` }}
            >
              {languageMeta.name}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label={copied ? 'Code copied' : `Copy ${label}`}
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="scrollbar-thin max-h-[540px] overflow-auto">
        <pre className="min-w-max py-3 font-mono text-[12.5px] leading-6 sm:text-[13px]" aria-label={label}>
          <code>
            {lines.map((tokens, lineIndex) => {
              const lineNumber = lineIndex + 1;
              const isActive = activeLine === lineNumber;
              const hasNote = notes.some((note) => note.line === lineNumber);
              return (
                <div
                  key={lineNumber}
                  className={`flex min-h-6 transition-colors ${
                    isActive ? 'bg-indigo-500/12' : 'hover:bg-white/[0.03]'
                  } ${lineNumber === 1 ? '' : ''}`}
                  onClick={() => hasNote && setActiveLine(lineNumber)}
                  style={{ cursor: hasNote ? 'pointer' : 'default' }}
                >
                  <span
                    className={`sticky left-0 w-11 shrink-0 select-none border-r border-white/5 bg-[#0b1220] pr-3 text-right text-[11px] ${
                      isActive ? 'text-indigo-300' : 'text-slate-600'
                    }`}
                    aria-hidden="true"
                  >
                    {lineNumber}
                  </span>
                  <span className="whitespace-pre pl-4 pr-6">
                    {tokens.map((token, tokenIndex) => (
                      <span key={`${lineNumber}-${tokenIndex}`} className={TOKEN_CLASS[token.type]}>
                        {token.text}
                      </span>
                    ))}
                  </span>
                  {hasNote && (
                    <span
                      className="mr-3 self-center rounded-full bg-indigo-400/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-indigo-300"
                      aria-hidden="true"
                    >
                      note
                    </span>
                  )}
                </div>
              );
            })}
          </code>
        </pre>
      </div>

      {notes.length > 0 && (
        <div className="border-t border-white/5 bg-white/[0.02] px-4 py-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Line-by-line notes
          </p>
          <div className="grid gap-1.5">
            {notes.map((note) => (
              <button
                key={`${note.line}-${note.text}`}
                type="button"
                onClick={() => setActiveLine(note.line)}
                className={`flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                  activeLine === note.line
                    ? 'bg-indigo-500/10 text-slate-200'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <span className="mt-px shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-300">
                  L{note.line}
                </span>
                <span className="leading-relaxed">{note.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
