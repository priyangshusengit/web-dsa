import { ArrowRight, Code2, Gauge } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Algorithm } from '../data/types';
import { supportedLanguages } from '../lib/algorithms';
import { CATEGORY_STYLES, CategoryIcon } from './CategoryIcon';
import { SpotlightCard } from './motion/ObsidianPrimitives';

const DIFFICULTY_STYLES = {
  Beginner: 'border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]',
  Intermediate: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Advanced: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
};

export function AlgorithmCard({ algorithm }: { algorithm: Algorithm }) {
  const category = CATEGORY_STYLES[algorithm.category];
  const languageCount = supportedLanguages(algorithm).length;

  return (
    <SpotlightCard className="group flex h-full flex-col overflow-hidden rounded-2xl shadow-lg shadow-black/40">
      <Link
        to={`/algorithms/${algorithm.id}`}
        className="relative flex h-full flex-col p-5 outline-none"
      >
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${category.chip}`}
          >
            <CategoryIcon category={algorithm.category} size={12} />
            {category.label}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${DIFFICULTY_STYLES[algorithm.difficulty]}`}
          >
            {algorithm.difficulty}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-[#F5F7F5] transition-colors group-hover:text-[#D4FF2B]">
          {algorithm.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#9AA39A]">
          {algorithm.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {algorithm.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#687068]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-4">
          <div className="flex items-center gap-3 font-mono text-[11px] font-semibold text-[#687068]">
            <span className="inline-flex items-center gap-1">
              <Code2 size={13} className="text-[#8A938A]" aria-hidden="true" />
              {languageCount} languages
            </span>
            <span className="inline-flex items-center gap-1 text-[#9AA39A]">
              <Gauge size={13} className="text-[#D4FF2B]" aria-hidden="true" />
              {algorithm.complexity.average}
            </span>
          </div>
          <span className="grid h-7 w-7 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-[#9AA39A] transition group-hover:border-[#D4FF2B] group-hover:bg-[#D4FF2B] group-hover:text-[#060706]">
            <ArrowRight size={14} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </SpotlightCard>
  );
}
