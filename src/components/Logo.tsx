import { Braces } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group flex items-center gap-2.5 rounded-lg outline-none"
      aria-label="CodeLearn home"
    >
      <span className="gloss-pill-lime grid h-8 w-8 place-items-center rounded-lg text-[#060706]">
        <Braces size={17} strokeWidth={2.5} />
      </span>
      {!compact && (
        <span className="text-lg font-bold tracking-[-0.04em] text-[#F5F7F5]">
          Code<span className="text-[#D4FF2B]">Learn</span>
        </span>
      )}
    </Link>
  );
}
