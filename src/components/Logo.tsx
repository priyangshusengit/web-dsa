import { Braces } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group flex items-center gap-2.5 rounded-xl outline-none"
      aria-label="CodeLearn home"
    >
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 transition-transform duration-300 group-hover:scale-105">
        <Braces size={19} strokeWidth={2.6} />
        <span className="absolute inset-0 bg-white/0 transition-colors group-hover:bg-white/10" />
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          Code<span className="text-indigo-500 dark:text-indigo-400">Learn</span>
        </span>
      )}
    </Link>
  );
}
