import type { SearchStep } from '../../lib/visualizers';

function markersFor(step: SearchStep, index: number): string[] {
  const markers: string[] = [];
  if (step.low === index) markers.push('L');
  if (step.mid === index) markers.push('M');
  if (step.high === index) markers.push('H');
  return markers;
}

export function SearchScene({ step }: { step: SearchStep }) {
  const found = step.found !== undefined;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
          Target
          <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-sm font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            {step.target}
          </span>
        </span>
        {found ? (
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
            Found at index {step.found}
          </span>
        ) : (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Searching…
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-center gap-1.5">
        {step.array.map((value, index) => {
          const isEliminated = step.eliminated.includes(index);
          const isChecked = step.checked === index;
          const isFound = step.found === index;
          const inWindow =
            (step.low === undefined || index >= step.low) &&
            (step.high === undefined || index <= step.high);
          const markers = markersFor(step, index);

          let cellClass =
            'border-slate-200 bg-white text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200';
          if (inWindow) {
            cellClass =
              'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-200';
          }
          if (isEliminated) {
            cellClass =
              'border-slate-200/60 bg-slate-100/50 text-slate-400 line-through dark:border-white/5 dark:bg-white/[0.02] dark:text-slate-600';
          }
          if (isChecked && !isFound) {
            cellClass =
              'border-amber-400 bg-amber-50 text-amber-700 ring-2 ring-amber-400/30 dark:border-amber-400/50 dark:bg-amber-400/10 dark:text-amber-200';
          }
          if (isFound) {
            cellClass =
              'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/30 dark:border-emerald-400/60 dark:bg-emerald-400/10 dark:text-emerald-200';
          }

          return (
            <div key={index} className="flex flex-col items-center gap-1">
              <div
                className={`grid h-12 w-10 place-items-center rounded-lg border text-sm font-bold transition-all duration-300 sm:h-14 sm:w-12 ${cellClass} ${
                  isChecked || isFound ? 'scale-105' : ''
                }`}
              >
                {value}
              </div>
              <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                {index}
              </span>
              <div className="flex h-5 flex-wrap items-center justify-center gap-0.5">
                {markers.map((marker) => (
                  <span
                    key={marker}
                    className="rounded bg-slate-100 px-1 text-[8px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300"
                  >
                    {marker}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-indigo-500" /> Active window
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-amber-400" /> Checking
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-emerald-500" /> Found
        </span>
        <span className="text-slate-400 dark:text-slate-500">L = low · M = mid · H = high</span>
      </div>
    </div>
  );
}
