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

          let barClass = 'from-indigo-600 to-violet-400';
          if (isSorted) barClass = 'from-emerald-600 to-teal-400';
          if (isActive) barClass = 'from-violet-600 to-fuchsia-400';
          if (isCompare) barClass = 'from-amber-500 to-yellow-300';
          if (isSwap) barClass = 'from-rose-600 to-orange-400';

          return (
            <div
              key={`${index}-${value}`}
              className="flex h-full max-w-14 flex-1 flex-col items-center justify-end gap-1"
            >
              <span
                className={`text-[11px] font-bold transition-colors ${
                  isSwap || isCompare || isActive
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {value}
              </span>
              <div className="flex w-full flex-1 items-end [perspective:500px]">
                <div
                  style={{ height: `${height}%` }}
                  className={`w-full rounded-t-md bg-gradient-to-t ${barClass} shadow-sm transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                    isCompare || isSwap ? 'ring-2 ring-white/40 ring-offset-1 ring-offset-transparent scale-[1.03] -translate-y-1' : ''
                  } ${isSorted ? 'saturate-110' : ''}`}
                />
              </div>
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                {index}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-indigo-500" /> Unsorted
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-amber-400" /> Comparing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-rose-500" /> Swapping
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-emerald-500" /> Locked in
        </span>
      </div>
    </div>
  );
}
