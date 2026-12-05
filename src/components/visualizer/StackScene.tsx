import type { StackStep } from '../../lib/visualizers';

const ACTION_STYLES = {
  push: 'border-[#D4FF2B]/30 bg-[#D4FF2B]/15 text-[#D4FF2B]',
  pop: 'border-rose-400/30 bg-rose-400/15 text-rose-300',
  check: 'border-amber-400/30 bg-amber-400/15 text-amber-300',
  done: 'bg-[#D4FF2B] text-[#060706] border-[#D4FF2B]',
  error: 'border-rose-400/30 bg-rose-400/15 text-rose-300',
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
                    ? 'scale-105 border-[#D4FF2B] bg-[#D4FF2B]/15 text-[#D4FF2B] ring-2 ring-[#D4FF2B]/25'
                    : 'border-white/10 bg-white/[0.03] text-[#9AA39A]'
                }`}
              >
                {char}
              </div>
              <span className="font-mono text-[9px] text-[#687068]">{index}</span>
            </div>
          );
        })}
        {step.index >= step.text.length && (
          <span className="ml-1 rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/15 px-2 py-1 font-mono text-[9px] font-bold uppercase text-[#D4FF2B]">
            End of string
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
            Stack
          </p>
          <div className="flex min-h-32 flex-col-reverse justify-start gap-1 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-2">
            {step.stack.length === 0 ? (
              <p className="self-center font-mono text-[11px] font-medium text-[#687068]">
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
                        ? 'border-[#D4FF2B]/40 bg-[#D4FF2B]/10 text-[#D4FF2B]'
                        : 'border-white/10 bg-white/[0.03] text-[#9AA39A]'
                    }`}
                  >
                    <span>{char}</span>
                    {isTop && (
                      <span className="rounded bg-[#D4FF2B]/20 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-[#D4FF2B]">
                        top
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
          <span
            className={`self-start rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide ${
              ACTION_STYLES[step.action]
            }`}
          >
            {step.action === 'done' ? 'complete' : step.action}
          </span>
          <p className="mt-3 text-sm font-semibold text-[#F5F7F5]">
            {step.valid === true && 'Balanced brackets ✓'}
            {step.valid === false && 'Unbalanced brackets ✕'}
            {step.valid === undefined && `Stack height: ${step.stack.length}`}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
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
