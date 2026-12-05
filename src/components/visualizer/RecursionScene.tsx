import type { RecursionStep } from '../../lib/visualizers';

export function RecursionScene({ step }: { step: RecursionStep }) {
  const frames = [...step.stack].reverse();

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
        <span>Call stack</span>
        <span>{step.stack.length} frame{step.stack.length === 1 ? '' : 's'}</span>
      </div>

      <div className="scrollbar-thin max-h-64 space-y-1.5 overflow-auto pr-1">
        {frames.length === 0 ? (
          <div className="grid h-24 place-items-center rounded-xl border border-dashed border-slate-300 text-xs font-semibold text-slate-400 dark:border-white/10 dark:text-slate-500">
            The stack is empty
          </div>
        ) : (
          frames.map((frame, index) => {
            const isTop = index === 0;
            const style =
              frame.phase === 'returned'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200'
                : frame.phase === 'waiting'
                  ? 'border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400'
                  : 'border-violet-300 bg-violet-50 text-violet-800 shadow-sm dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-200';
            return (
              <div
                key={frame.id}
                className={`animate-fade-in rounded-xl border px-3 py-2 transition-all duration-300 ${style}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">{frame.label}</span>
                  <div className="flex items-center gap-1.5">
                    {isTop && (
                      <span className="rounded bg-black/5 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide dark:bg-white/10">
                        top
                      </span>
                    )}
                    <span className="text-[9px] font-bold uppercase tracking-wide opacity-70">
                      {frame.phase}
                    </span>
                  </div>
                </div>
                {frame.result !== undefined && (
                  <p className="mt-0.5 font-mono text-[11px] opacity-80">returns {frame.result}</p>
                )}
              </div>
            );
          })
        )}
      </div>

      {step.result !== undefined && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-300/70 bg-emerald-50 px-4 py-2.5 dark:border-emerald-400/30 dark:bg-emerald-400/10">
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Result</span>
          <span className="font-mono text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {step.result}
          </span>
        </div>
      )}

      <p className="mt-3 text-center text-[10px] font-medium text-slate-400 dark:text-slate-500">
        Each call pushes a new frame. Results return as the stack unwinds.
      </p>
    </div>
  );
}
