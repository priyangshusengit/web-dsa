import type { GcdStep } from '../../lib/visualizers';

export function NumbersScene({ step }: { step: GcdStep }) {
  const hasEquation = step.quotient !== undefined && step.remainder !== undefined;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-center dark:border-indigo-400/20 dark:bg-indigo-400/10">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-indigo-500 dark:text-indigo-300">
            Pair
          </p>
          <p className="mt-1 font-mono text-lg font-extrabold text-indigo-700 dark:text-indigo-200">
            gcd({step.a}, {step.b})
          </p>
        </div>
        <span className="mx-auto text-lg text-slate-300 dark:text-slate-600" aria-hidden="true">
          →
        </span>
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-white/10 dark:bg-white/5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Next pair
          </p>
          <p className="mt-1 font-mono text-lg font-extrabold text-slate-700 dark:text-slate-200">
            {step.b === 0 ? 'done' : `gcd(${step.b}, ${step.remainder ?? '…'})`}
          </p>
        </div>
      </div>

      {hasEquation ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-center dark:border-white/10 dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Division
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 font-mono text-xl font-extrabold text-slate-800 sm:text-2xl dark:text-slate-100">
            <span className="text-indigo-600 dark:text-indigo-400">{step.a}</span>
            <span className="text-slate-400">=</span>
            <span className="text-violet-600 dark:text-violet-400">{step.b}</span>
            <span className="text-slate-400">×</span>
            <span className="text-amber-600 dark:text-amber-400">{step.quotient}</span>
            <span className="text-slate-400">+</span>
            <span className="text-rose-600 dark:text-rose-400">{step.remainder}</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            quotient × divisor + remainder = dividend
          </p>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center dark:border-white/10 dark:bg-white/[0.02]">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Divide the larger number by the smaller one and keep the remainder.
          </p>
        </div>
      )}

      {step.done && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-300/70 bg-emerald-50 px-4 py-3 dark:border-emerald-400/30 dark:bg-emerald-400/10">
          <span className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Greatest common divisor
          </span>
          <span className="font-mono text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {step.a}
          </span>
        </div>
      )}
    </div>
  );
}
