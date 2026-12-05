import type { StackStep } from '../../lib/visualizers';

const ACTION_STYLES = {
  push: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
  pop: 'bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
  check: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
  done: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300',
  error: 'bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
};

export function StackScene({ step }: { step: StackStep }) {
  const reversed = [...step.stack].reverse();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {step.text.split('').map((char, index) => {
          const isCurrent = step.index === index;
          return (
            <div key={`${char}-${index}`} className="flex flex-col items-center gap-1">
              <div
                className={`grid h-11 w-10 place-items-center rounded-lg border font-mono text-base font-bold transition-all duration-300 ${
                  isCurrent
                    ? 'scale-105 border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/25 dark:border-indigo-400/60 dark:bg-indigo-400/10 dark:text-indigo-200'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {char}
              </div>
              <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500">{index}</span>
            </div>
          );
        })}
        {step.index >= step.text.length && (
          <span className="ml-1 rounded-full bg-indigo-100 px-2 py-1 text-[9px] font-bold uppercase text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
            End of string
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Stack
          </p>
          <div className="flex min-h-32 flex-col-reverse justify-start gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-2 dark:border-white/10 dark:bg-white/[0.02]">
            {step.stack.length === 0 ? (
              <p className="self-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
                empty
              </p>
            ) : (
              reversed.map((char, index) => {
                const isTop = index === 0;
                return (
                  <div
                    key={`${char}-${step.stack.length - index}`}
                    className={`animate-fade-in flex items-center justify-between rounded-lg border px-3 py-1.5 font-mono text-sm font-bold ${
                      isTop
                        ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/10 dark:text-indigo-200'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                    }`}
                  >
                    <span>{char}</span>
                    {isTop && (
                      <span className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide">
                        top
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <span
            className={`self-start rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
              ACTION_STYLES[step.action]
            }`}
          >
            {step.action === 'done' ? 'complete' : step.action}
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {step.valid === true && 'Balanced brackets ✓'}
            {step.valid === false && 'Unbalanced brackets ✕'}
            {step.valid === undefined && `Stack height: ${step.stack.length}`}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {step.action === 'push' && 'Opening brackets are pushed and remembered.'}
            {step.action === 'pop' && 'A matching opener is removed from the top.'}
            {step.action === 'check' && 'The closing bracket is compared with the top.'}
            {step.action === 'done' && 'Every opening bracket found its match.'}
            {step.action === 'error' && 'The closer does not match the current top.'}
          </p>
        </div>
      </div>
    </div>
  );
}
