import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Algorithm } from '../data/types';
import { CATEGORY_STYLES, CategoryIcon } from './CategoryIcon';

export function AlgorithmCard({ algorithm }: { algorithm: Algorithm }) {
  const category = CATEGORY_STYLES[algorithm.category];

  return (
    <Link
      to={`/algorithms/${algorithm.id}`}
      className="obsidian-glass group flex h-full flex-col rounded-2xl p-6 outline-none transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4FF2B]/35 hover:shadow-[0_12px_32px_rgba(212,255,43,0.06)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4FF2B]/20 px-2.5 py-0.5 text-[10px] font-medium text-[#D4FF2B]/90">
          <CategoryIcon category={algorithm.category} size={11} className="text-[#D4FF2B]/85" />
          {category.label}
        </span>
        <span className="rounded-full border border-white/[0.08] px-2 py-0.5 font-mono text-[10px] font-medium text-[#9AA39A]">
          {algorithm.difficulty}
        </span>
      </div>

      <h3 className="mt-4 text-base font-bold tracking-[-0.02em] text-[#F5F7F5] transition-colors duration-200 group-hover:text-[#D4FF2B]">
        {algorithm.title}
      </h3>
      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#9AA39A]/85">
        {algorithm.summary}
      </p>

      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="font-mono text-[11px] text-[#687068]">
          {algorithm.complexity.average}
        </span>
        <span className="grid h-7 w-7 place-items-center rounded-full border border-white/[0.08] text-[#9AA39A] transition-colors duration-200 group-hover:border-[#D4FF2B]/50 group-hover:bg-[#D4FF2B] group-hover:text-[#060706]">
          <ArrowRight size={13} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
