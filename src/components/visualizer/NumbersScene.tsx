import type { GcdStep } from '../../lib/visualizers';

export function NumbersScene({ step }: { step: GcdStep }) {
  const hasEquation = step.quotient !== undefined && step.remainder !== undefined;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-xl border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 p-3 text-center">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#D4FF2B]">
            Pair
          </p>
          <p className="mt-1 font-mono text-lg font-extrabold text-[#F5F7F5]">
            gcd({step.a}, {step.b})
          </p>
        </div>
        <span className="mx-auto font-mono text-lg text-[#687068]" aria-hidden="true">
          →
        </span>
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-center">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#687068]">
            Next pair
          </p>
          <p className="mt-1 font-mono text-lg font-extrabold text-[#F5F7F5]">
            {step.b === 0 ? 'done' : `gcd(${step.b}, ${step.remainder ?? '…'})`}
          </p>
        </div>
      </div>

      {hasEquation ? (
        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-5 text-center">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
            Division
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 font-mono text-xl font-extrabold text-[#F5F7F5] sm:text-2xl">
            <span className="text-[#D4FF2B]">{step.a}</span>
            <span className="text-[#687068]">=</span>
            <span className="text-emerald-300">{step.b}</span>
            <span className="text-[#687068]">×</span>
            <span className="text-amber-300">{step.quotient}</span>
            <span className="text-[#687068]">+</span>
            <span className="text-rose-400">{step.remainder}</span>
          </div>
          <p className="mt-2 text-xs text-[#9AA39A]">
            quotient × divisor + remainder = dividend
          </p>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-8 text-center">
          <p className="text-sm text-[#9AA39A]">
            Divide the larger number by the smaller one and keep the remainder.
          </p>
        </div>
      )}

      {step.done && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D4FF2B]/40 bg-[#D4FF2B]/15 px-4 py-3">
          <span className="font-mono text-xs font-bold uppercase tracking-wide text-[#D4FF2B]">
            Greatest common divisor
          </span>
          <span className="font-mono text-xl font-extrabold text-[#D4FF2B]">
            {step.a}
          </span>
        </div>
      )}
    </div>
  );
}
