import type { RecursionStep } from '../../lib/visualizers';

export function RecursionScene({ step }: { step: RecursionStep }) {
  const frames = [...step.stack].reverse();

  return (
    <div>
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
        <span>Call stack</span>
        <span>{step.stack.length} frame{step.stack.length === 1 ? '' : 's'}</span>
      </div>

      <div className="scrollbar-thin max-h-64 space-y-1.5 overflow-auto pr-1">
        {frames.length === 0 ? (
          <div className="grid h-24 place-items-center rounded-xl border border-dashed border-white/15 font-mono text-xs font-semibold text-[#687068]">
            The stack is empty
          </div>
        ) : (
          frames.map((frame, index) => {
            const isTop = index === 0;
            const style =
              frame.phase === 'returned'
                ? 'border-[#65A30D]/45 bg-[#1A3310]/45 text-[#D4FF2B]'
                : frame.phase === 'waiting'
                  ? 'border-white/[0.08] bg-white/[0.03] text-[#9AA39A]'
                  : 'border-[#D4FF2B]/45 bg-[#D4FF2B]/12 text-[#F5F7F5] shadow-sm';
            return (
              <div
                key={frame.id}
                className={`animate-fade-in rounded-xl border px-3 py-2 transition-all duration-300 ${style}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">{frame.label}</span>
                  <div className="flex items-center gap-1.5">
                    {isTop && (
                      <span className="rounded bg-[#D4FF2B]/20 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wide text-[#D4FF2B]">
                        top
                      </span>
                    )}
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wide opacity-75">
                      {frame.phase}
                    </span>
                  </div>
                </div>
                {frame.result !== undefined && (
                  <p className="mt-0.5 font-mono text-[11px] opacity-85">returns {frame.result}</p>
                )}
              </div>
            );
          })
        )}
      </div>

      {step.result !== undefined && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D4FF2B]/40 bg-[#D4FF2B]/15 px-4 py-2.5">
          <span className="font-mono text-xs font-semibold text-[#D4FF2B]">Result</span>
          <span className="font-mono text-xl font-extrabold text-[#D4FF2B]">
            {step.result}
          </span>
        </div>
      )}

      <p className="mt-3 text-center text-[10px] font-medium text-[#687068]">
        Each call pushes a new frame. Results return as the stack unwinds.
      </p>
    </div>
  );
}
