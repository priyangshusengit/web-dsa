import { ArrowRight, Code2, Gauge } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Algorithm } from '../data/types';
import { supportedLanguages } from '../lib/algorithms';
import { CATEGORY_STYLES, CategoryIcon } from './CategoryIcon';

const DIFFICULTY_STYLES = {
  Beginner:
    'bg-emerald-50 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  Intermediate:
    'bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
  Advanced:
    'bg-rose-50 text-rose-700 ring-rose-200/70 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20',
};

export function AlgorithmCard({ algorithm }: { algorithm: Algorithm }) {
  const category = CATEGORY_STYLES[algorithm.category];
  const languageCount = supportedLanguages(algorithm).length;

  return (
    <Link
      to={`/algorithms/${algorithm.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/40 dark:hover:shadow-indigo-500/5"
    >
      <div
        className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br ${category.glow} opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100`}
        aria-hidden="true"
      />

      <div className="flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${category.chip}`}
        >
          <CategoryIcon category={algorithm.category} size={12} />
          {category.label}
        </span>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${DIFFICULTY_STYLES[algorithm.difficulty]}`}
        >
          {algorithm.difficulty}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
        {algorithm.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {algorithm.summary}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {algorithm.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/5">
        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Code2 size={13} aria-hidden="true" />
            {languageCount} languages
          </span>
          <span className="inline-flex items-center gap-1">
            <Gauge size={13} aria-hidden="true" />
            {algorithm.complexity.average}
          </span>
        </div>
        <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-indigo-500 group-hover:text-white dark:bg-white/5 dark:text-slate-400 dark:group-hover:bg-indigo-500 dark:group-hover:text-white">
          <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
