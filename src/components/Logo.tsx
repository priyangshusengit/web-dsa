import { Braces } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group flex items-center gap-2.5 rounded-xl outline-none"
      aria-label="CodeLearn home"
    >
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-[#D4FF2B] text-[#060706] shadow-[0_0_24px_rgba(212,255,43,0.28)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:bg-[#E2FF66]">
        <Braces size={19} strokeWidth={2.6} />
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-[-0.03em] text-[#F5F7F5]">
          Code<span className="text-[#D4FF2B]">Learn</span>
        </span>
      )}
    </Link>
  );
}
