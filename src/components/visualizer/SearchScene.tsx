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
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#9AA39A]">
          Target
          <span className="rounded-md border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2 py-0.5 font-mono text-sm font-bold text-[#D4FF2B]">
            {step.target}
          </span>
        </span>
        {found ? (
          <span className="rounded-full bg-[#D4FF2B] px-2.5 py-1 font-mono text-[10px] font-bold text-[#060706]">
            Found at index {step.found}
          </span>
        ) : (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[#687068]">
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

          let cellClass = 'border-white/10 bg-white/[0.03] text-[#9AA39A]';
          if (inWindow) {
            cellClass = 'border-[#65A30D]/45 bg-[#1A3310]/45 text-[#F5F7F5]';
          }
          if (isEliminated) {
            cellClass = 'border-white/[0.04] bg-white/[0.01] text-[#687068]/50 line-through';
          }
          if (isChecked && !isFound) {
            cellClass = 'border-amber-400/60 bg-amber-400/15 text-amber-200 ring-2 ring-amber-400/25';
          }
          if (isFound) {
            cellClass = 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706] ring-2 ring-[#D4FF2B]/40';
          }

          return (
            <div key={index} className="flex flex-col items-center gap-1">
              <div
                className={`grid h-12 w-10 place-items-center rounded-lg border font-mono text-sm font-bold transition-all duration-300 sm:h-14 sm:w-12 ${cellClass} ${
                  isChecked || isFound ? 'scale-105' : ''
                }`}
              >
                {value}
              </div>
              <span className="font-mono text-[10px] text-[#687068]">{index}</span>
              <div className="flex h-5 flex-wrap items-center justify-center gap-0.5">
                {markers.map((marker) => (
                  <span
                    key={marker}
                    className="rounded border border-white/10 bg-white/[0.05] px-1 font-mono text-[8px] font-bold text-[#D4FF2B]"
                  >
                    {marker}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-mono text-[10px] font-semibold text-[#9AA39A]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#65A30D]" /> Active window
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-amber-400" /> Checking
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#D4FF2B]" /> Found
        </span>
        <span className="text-[#687068]">L = low · M = mid · H = high</span>
      </div>
    </div>
  );
}
