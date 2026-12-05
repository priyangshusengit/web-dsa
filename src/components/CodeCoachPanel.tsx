import { Bot, Bug, Lightbulb, ListChecks, MessageSquareText, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Algorithm } from '../data/types';
import { getLanguage } from '../data/languages';
import type { LanguageId } from '../data/types';

interface Props {
  algorithm: Algorithm;
  languageId: LanguageId;
  code: string;
}

const LANGUAGE_NOTES: Partial<Record<LanguageId, string[]>> = {
  python: ['Readable syntax makes the logic easy to trace.', 'Use lists and built-in swapping/loops idiomatically.', 'Great for learning before optimizing for low-level control.'],
  javascript: ['Runs in browsers and Node.js.', 'Watch array mutation vs copying when comparing behavior.', 'Use clear variable names; avoid clever one-liners while learning.'],
  typescript: ['Adds types on top of JavaScript for safer refactors.', 'Type annotations document what each function expects.', 'The runtime behavior matches JavaScript.'],
  java: ['Everything lives inside a class; types are explicit.', 'Arrays have fixed length and are indexed from 0.', 'Good for understanding static typing and memory discipline.'],
  c: ['You manage arrays, sizes, and memory manually.', 'There is no built-in bounds checking—indexes must be valid.', 'Use a temporary variable for swaps and pass array length explicitly.'],
  cpp: ['Builds on C with STL containers like vector.', 'Prefer references/vectors over raw pointers when learning.', 'Good balance of performance and abstraction.'],
  go: ['Simple syntax with strong tooling.', 'Slices are common; len() gives length.', 'Multiple return values are idiomatic for search results.'],
};

function buildExplanation(algorithm: Algorithm, languageId: LanguageId, code: string) {
  const lang = getLanguage(languageId);
  const lines = code.split('\n').filter((l) => l.trim().length > 0).length;
  const hasLoop = /\b(for|while|foreach|range)\b/.test(code);
  const hasRecursion = new RegExp(`\\b${algorithm.id.replace(/-/g, '_')}\\b`).test(code) && (code.match(new RegExp(algorithm.id.replace(/-/g, '_'), 'g'))?.length ?? 0) > 1
    || /return\s+.*\b(factorial|fibonacci|gcd|dfs|bfs)\s*\(/.test(code);
  const hasCondition = /\bif\b/.test(code);

  const whatItDoes = [
    `${algorithm.title} solves "${algorithm.summary.replace(/\.$/, '')}".`,
    `In ${lang.name}, this version uses ${lines} non-empty lines and ${hasRecursion ? 'recursion' : hasLoop ? 'loops' : 'straight-line logic'}${hasCondition ? ' with condition checks' : ''}.`,
    `Best case: ${algorithm.complexity.best}. Average: ${algorithm.complexity.average}. Worst: ${algorithm.complexity.worst}. Space: ${algorithm.complexity.space}.`,
  ];

  const stepByStep = algorithm.steps.slice(0, 5).map((s, i) => `${i + 1}. ${s}`);
  const mistakes = algorithm.commonMistakes ?? [
    'Off-by-one boundaries (loop ends too early or too late).',
    'Forgetting the base case / stop condition, causing infinite loops or recursion.',
    'Mutating data unexpectedly when you meant to inspect it.',
    'Not handling empty or single-item inputs.',
  ];
  const tips = algorithm.proTips ?? [
    'Trace one small example by hand before trusting the code.',
    `Say the invariant out loud: what is already true after each step?`,
    `Use the visualizer at 0.5× and predict the next step.`,
    `Compare ${lang.name} syntax with pseudocode to separate idea from syntax.`,
  ];
  const langNotes = LANGUAGE_NOTES[languageId] ?? [
    `${lang.name} follows the same algorithm idea; focus on control flow first.`,
    'Map each pseudocode step to the matching code line.',
  ];

  return { whatItDoes, stepByStep, mistakes, tips, langNotes };
}

const QUICK = ['How does this work?', 'Time & space complexity', 'Common mistakes', 'Real-world uses', 'How to optimize?'];

export function CodeCoachPanel({ algorithm, languageId, code }: Props) {
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const info = useMemo(() => buildExplanation(algorithm, languageId, code), [algorithm, languageId, code]);

  const answer = useMemo(() => {
    const q = (asked ?? '').toLowerCase();
    if (!q) return null;
    if (q.includes('complex') || q.includes('time') || q.includes('space') || q.includes('big o')) {
      return `Time complexity: best ${algorithm.complexity.best}, average ${algorithm.complexity.average}, worst ${algorithm.complexity.worst}. Space: ${algorithm.complexity.space}. ${algorithm.complexity.note}`;
    }
    if (q.includes('mistake') || q.includes('bug') || q.includes('wrong')) {
      return `Common mistakes: ${info.mistakes.join(' ')}`;
    }
    if (q.includes('use') || q.includes('real') || q.includes('where')) {
      return `Real-world uses: ${algorithm.useCases.join('; ')}.`;
    }
    if (q.includes('how') || q.includes('work') || q.includes('explain')) {
      return `${algorithm.howItWorks}`;
    }
    if (q.includes('tip') || q.includes('improve') || q.includes('optimi')) {
      return `Tips: ${info.tips.join(' ')}`;
    }
    return `For ${algorithm.title} in ${getLanguage(languageId).name}: ${info.whatItDoes[0]} ${info.whatItDoes[2]} Try asking about complexity, mistakes, real-world use, or how it works.`;
  }, [asked, algorithm, info, languageId]);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-white p-5 shadow-lg shadow-indigo-500/5 dark:border-indigo-400/20 dark:bg-white/[0.03]">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/20" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-fuchsia-400/10 blur-3xl dark:bg-fuchsia-500/10" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-sm shadow-indigo-500/25">
            <Sparkles size={11} className="animate-pulse-soft" /> AI Code Coach
          </p>
          <h2 className="mt-3 flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <Bot size={18} className="text-indigo-500" /> Wide-range code explanation
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Ask a question or read the generated breakdown for this exact algorithm and language.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK.map((q) => (
          <button key={q} type="button" onClick={() => { setQuestion(q); setAsked(q); }} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-400/10 dark:hover:text-indigo-200">
            {q}
          </button>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor="coach-q">Ask about this code</label>
        <input
          id="coach-q"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setAsked(question.trim() || 'how does this work'); } }}
          placeholder="Ask anything: explain line by line, why O(n²), common mistakes, real-world uses..."
          className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={() => setAsked(question.trim() || 'how does this work')}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 text-xs font-bold text-white shadow-sm transition hover:from-indigo-500 hover:to-violet-500"
        >
          <MessageSquareText size={14} /> Ask
        </button>
      </div>

      {answer && (
        <div className="mt-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50 to-violet-50 p-4 text-sm leading-relaxed text-slate-700 shadow-sm animate-fade-in dark:border-indigo-400/20 dark:from-indigo-500/10 dark:to-violet-500/10 dark:text-slate-200">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-300">Coach answer</p>
          {answer}
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100"><ListChecks size={14} className="text-indigo-500" /> What this code does</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {info.whatItDoes.map((item) => <li key={item}>• {item}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100"><Bug size={14} className="text-rose-500" /> Common mistakes</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {info.mistakes.map((item) => <li key={item}>• {item}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100"><Lightbulb size={14} className="text-amber-500" /> Pro tips</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {info.tips.map((item) => <li key={item}>• {item}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100"><Sparkles size={14} className="text-violet-500" /> {getLanguage(languageId).name} notes</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {info.langNotes.map((item) => <li key={item}>• {item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
