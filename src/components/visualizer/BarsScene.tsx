import type { SortStep } from '../../lib/visualizers';

export function BarsScene({ step }: { step: SortStep }) {
  const max = Math.max(...step.array, 1);

  return (
    <div>
      <div className="flex h-48 items-end justify-center gap-1.5 sm:h-56 sm:gap-3">
        {step.array.map((value, index) => {
          const isSwap = step.swap?.includes(index);
          const isCompare = step.compare?.includes(index);
          const isSorted = step.sorted.includes(index);
          const isActive = step.active === index;
          const height = Math.max(12, Math.round((value / max) * 100));

          let barClass = 'from-[#1A3310] to-[#3A4D34] border border-white/10';
          if (isSorted)
            barClass =
              'from-[#65A30D] to-[#D4FF2B] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_18px_rgba(212,255,43,0.24)]';
          if (isActive) barClass = 'from-lime-700 to-[#D4FF2B]';
          if (isCompare)
            barClass =
              'from-[#65A30D] to-[#E2FF66] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_0_18px_rgba(226,255,102,0.28)]';
          if (isSwap) barClass = 'from-rose-600 to-amber-400';

          return (
            <div
              key={`${index}-${value}`}
              className="flex h-full max-w-14 flex-1 flex-col items-center justify-end gap-1"
            >
              <span
                className={`font-mono text-[11px] font-bold transition-colors ${
                  isSwap || isCompare || isActive
                    ? 'text-[#D4FF2B]'
                    : isSorted
                      ? 'text-[#E2FF66]'
                      : 'text-[#9AA39A]'
                }`}
              >
                {value}
              </span>
              <div className="flex w-full flex-1 items-end">
                <div
                  style={{ height: `${height}%` }}
                  className={`w-full rounded-t-md bg-gradient-to-t ${barClass} transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                    isCompare || isSwap ? '-translate-y-0.5 ring-2 ring-[#D4FF2B]/55' : ''
                  }`}
                />
              </div>
              <span className="font-mono text-[10px] font-medium text-[#687068]">{index}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-mono text-[10px] font-medium text-[#9AA39A]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#3A4D34]" /> Unsorted
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#E2FF66]" /> Comparing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-rose-500" /> Swapping
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#D4FF2B]" /> Locked in
        </span>
      </div>
    </div>
  );
}
