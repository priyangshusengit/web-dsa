import type {
  BitRowStep,
  DpCellStep,
  GridStep,
  HashBucketStep,
  LinearQueueStep,
  LinkedListStep,
  MemoryBoxStep,
  PointerWindowStep,
  RaceStep,
  SieveStep,
  TimelineGanttStep,
} from '../../lib/visualizersExtra';

export function ArrayPointersScene({ step }: { step: PointerWindowStep }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-[#9AA39A]">
          {step.mode === 'sliding-window'
            ? `Window sum: `
            : `Pair sum: `}
          <strong className="text-[#D4FF2B]">{step.currentValue}</strong>
          {step.target !== undefined && (
            <span className="text-[#687068]"> (target {step.target})</span>
          )}
        </span>
        {step.bestValue !== undefined && (
          <span className="rounded border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2 py-0.5 text-[#D4FF2B]">
            Best: {step.bestValue}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
        {step.array.map((value, idx) => {
          const inWindow =
            step.mode === 'sliding-window' && idx >= step.left && idx <= step.right;
          const isLeft = idx === step.left;
          const isRight = idx === step.right;
          const active = isLeft || isRight || inWindow;

          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <span className="h-4 font-mono text-[10px] font-bold text-[#D4FF2B]">
                {isLeft && isRight ? 'L/R' : isLeft ? 'L' : isRight ? 'R' : ''}
              </span>
              <div
                className={`grid h-11 min-w-[2.6rem] place-items-center rounded-xl border px-2 font-mono text-sm font-bold transition-all duration-300 ${
                  step.found && (isLeft || isRight)
                    ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                    : active
                      ? 'border-[#D4FF2B]/60 bg-[#D4FF2B]/15 text-[#F5F7F5]'
                      : 'border-white/[0.08] bg-[#101210] text-[#9AA39A]'
                }`}
              >
                {value}
              </div>
              <span className="font-mono text-[10px] text-[#687068]">{idx}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LinkedListScene({ step }: { step: LinkedListStep }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
        {step.nodes.map((val, idx) => {
          const isSlow = idx === step.slow;
          const isFast = idx === step.fast;
          const isCycleTarget = step.cycleToIndex === idx;
          return (
            <div key={idx} className="flex items-center gap-1.5">
              <div className="flex flex-col items-center gap-1">
                <span className="h-4 font-mono text-[9px] font-bold text-[#D4FF2B]">
                  {isSlow && isFast ? 'S+F' : isSlow ? 'SLOW' : isFast ? 'FAST' : ''}
                </span>
                <div
                  className={`grid h-11 w-11 place-items-center rounded-xl border font-mono text-sm font-bold transition-all duration-300 ${
                    step.met && isSlow
                      ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706] shadow-[0_0_18px_rgba(212,255,43,0.4)]'
                      : isSlow || isFast
                        ? 'border-[#D4FF2B]/60 bg-[#D4FF2B]/15 text-[#F5F7F5]'
                        : isCycleTarget
                          ? 'border-amber-400/45 bg-amber-400/10 text-amber-300'
                          : 'border-white/[0.08] bg-[#101210] text-[#9AA39A]'
                  }`}
                >
                  {val}
                </div>
                <span className="font-mono text-[9px] text-[#687068]">[{idx}]</span>
              </div>
              {idx < step.nodes.length - 1 && (
                <span className="mt-3 font-mono text-xs text-[#687068]" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>

      {step.cycleToIndex !== null && (
        <p className="text-center font-mono text-[11px] text-amber-300">
          Tail node [{step.nodes.length - 1}] points back to index [{step.cycleToIndex}] (value{' '}
          {step.nodes[step.cycleToIndex]})
        </p>
      )}
    </div>
  );
}

export function GridScene({ step }: { step: GridStep }) {
  const wallSet = new Set(step.walls);
  const visitedSet = new Set(step.visited);
  const frontierSet = new Set(step.frontier);
  const pathSet = new Set(step.path);
  const startKey = `${step.start[0]},${step.start[1]}`;
  const goalKey = `${step.goal[0]},${step.goal[1]}`;

  return (
    <div>
      <div
        className="mx-auto grid max-w-[300px] gap-1.5"
        style={{ gridTemplateColumns: `repeat(${step.cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: step.rows * step.cols }, (_, flat) => {
          const r = Math.floor(flat / step.cols);
          const c = flat % step.cols;
          const k = `${r},${c}`;
          const isWall = wallSet.has(k);
          const isStart = k === startKey;
          const isGoal = k === goalKey;
          const isCurrent = k === step.current;
          const isPath = pathSet.has(k);
          const isFrontier = frontierSet.has(k);
          const isVisited = visitedSet.has(k);

          let cellClass = 'border-white/[0.08] bg-[#101210] text-[#687068]';
          if (isWall) cellClass = 'border-white/5 bg-white/[0.04] opacity-35';
          else if (isPath) cellClass = 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706] font-bold';
          else if (isCurrent) cellClass = 'border-[#D4FF2B] bg-[#D4FF2B]/30 text-[#F5F7F5]';
          else if (isFrontier) cellClass = 'border-amber-400/50 bg-amber-400/20 text-amber-200';
          else if (isVisited) cellClass = 'border-sky-400/30 bg-sky-500/15 text-sky-200';

          return (
            <div
              key={k}
              className={`grid aspect-square place-items-center rounded-lg border font-mono text-[10px] transition-colors ${cellClass}`}
            >
              {isWall ? '×' : isStart ? 'S' : isGoal ? 'G' : ''}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-3 font-mono text-[10px] text-[#9AA39A]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-sky-400/50" /> Visited
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-amber-400/70" /> Frontier
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-[#D4FF2B]" /> Path / Current
        </span>
      </div>
    </div>
  );
}

export function LinearQueueScene({ step }: { step: LinearQueueStep }) {
  return (
    <div className="flex flex-col items-center justify-center py-4">
      <span className="rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#D4FF2B]">
        {step.actionLabel}
      </span>

      <div
        className={`mt-5 flex min-h-[72px] w-full max-w-md items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#060706]/80 p-3 ${
          step.kind === 'stack' ? 'flex-col-reverse' : 'flex-row'
        }`}
      >
        {step.items.length === 0 ? (
          <span className="font-mono text-xs text-[#687068]">[ empty {step.kind} ]</span>
        ) : (
          step.items.map((item, idx) => {
            const active = idx === step.highlightedIndex;
            return (
              <div
                key={`${idx}-${item}`}
                className={`grid h-10 min-w-[3.2rem] place-items-center rounded-xl border px-3 font-mono text-sm font-bold transition-all ${
                  active
                    ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                    : 'border-white/[0.1] bg-[#101210] text-[#F5F7F5]'
                }`}
              >
                {item}
              </div>
            );
          })
        )}
      </div>

      <p className="mt-3 font-mono text-[10px] text-[#687068]">
        {step.kind === 'stack' ? 'Top grows upward (LIFO)' : 'Front ← [items] ← Back (FIFO)'}
      </p>
    </div>
  );
}

export function SieveScene({ step }: { step: SieveStep }) {
  const crossed = new Set(step.crossedOut);
  const primes = new Set(step.primes);
  const cells = Array.from({ length: step.limit - 1 }, (_, i) => i + 2);

  return (
    <div>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
        {cells.map((num) => {
          const isCrossed = crossed.has(num);
          const isPrime = primes.has(num) || num === step.currentPrime;
          const isMarking = num === step.marking;

          return (
            <div
              key={num}
              className={`grid h-9 place-items-center rounded-lg border font-mono text-xs font-bold transition-all ${
                isMarking
                  ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                  : isCrossed
                    ? 'border-white/[0.04] bg-white/[0.02] text-[#687068] line-through opacity-45'
                    : isPrime
                      ? 'border-[#D4FF2B]/60 bg-[#D4FF2B]/15 text-[#D4FF2B]'
                      : 'border-white/[0.08] bg-[#101210] text-[#F5F7F5]'
              }`}
            >
              {num}
            </div>
          );
        })}
      </div>
      <p className="mt-4 font-mono text-[11px] text-[#9AA39A]">
        Found primes: <span className="font-bold text-[#D4FF2B]">{step.primes.join(', ') || '—'}</span>
      </p>
    </div>
  );
}

export function DpTableScene({ step }: { step: DpCellStep }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-6">
      {step.labels.map((label, idx) => {
        const isActive = idx === step.activeIndex;
        const isDep = step.dependencies.includes(idx);
        const val = step.values[idx];
        return (
          <div key={label} className="flex flex-col items-center gap-1.5">
            <span className="font-mono text-[10px] text-[#687068]">{label}</span>
            <div
              className={`grid h-12 min-w-[3rem] place-items-center rounded-xl border px-2 font-mono text-sm font-bold transition-all ${
                isActive
                  ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                  : isDep
                    ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                    : val !== null
                      ? 'border-white/[0.12] bg-[#101210] text-[#F5F7F5]'
                      : 'border-white/[0.06] bg-[#060706] text-[#687068]'
              }`}
            >
              {val === null ? '·' : val}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function HashBucketsScene({ step }: { step: HashBucketStep }) {
  return (
    <div className="space-y-2 py-2">
      {step.buckets.map((chain, idx) => {
        const active = idx === step.activeBucket;
        return (
          <div
            key={idx}
            className={`flex items-center gap-3 rounded-xl border px-3 py-2 font-mono text-xs transition ${
              active
                ? 'border-[#D4FF2B]/50 bg-[#D4FF2B]/10'
                : 'border-white/[0.08] bg-[#101210]/70'
            }`}
          >
            <span className="w-16 shrink-0 text-[10px] font-bold text-[#687068]">
              Bucket {idx}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {chain.length === 0 ? (
                <span className="text-[11px] text-[#687068]">empty</span>
              ) : (
                chain.map((entry) => (
                  <span
                    key={entry.key}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                      entry.key === step.activeKey
                        ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                        : 'border-white/[0.1] bg-white/[0.04] text-[#F5F7F5]'
                    }`}
                  >
                    {entry.key}: {entry.val}
                  </span>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BitRowsScene({ step }: { step: BitRowStep }) {
  const rows = [
    { label: `a = ${step.a}`, bits: step.a.toString(2).padStart(6, '0') },
    { label: `b = ${step.b}`, bits: step.b.toString(2).padStart(6, '0') },
    { label: `${step.op} = ${step.result}`, bits: step.result.toString(2).padStart(6, '0'), highlight: true },
  ];
  return (
    <div className="space-y-3 py-4">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-3">
          <span className="w-28 font-mono text-xs font-bold text-[#9AA39A]">{row.label}</span>
          <div className="flex gap-1.5">
            {row.bits.split('').map((bit, i) => (
              <span
                key={i}
                className={`grid h-9 w-9 place-items-center rounded-lg border font-mono text-sm font-bold ${
                  row.highlight && bit === '1'
                    ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                    : bit === '1'
                      ? 'border-[#D4FF2B]/40 bg-[#D4FF2B]/15 text-[#D4FF2B]'
                      : 'border-white/[0.08] bg-[#101210] text-[#687068]'
                }`}
              >
                {bit}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function MemoryBoxesScene({ step }: { step: MemoryBoxStep }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2.5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
          Stack Frames
        </p>
        {step.stackFrames.map((frame) => (
          <div
            key={frame.frame}
            className="rounded-xl border border-white/[0.08] bg-[#101210]/90 p-3"
          >
            <p className="font-mono text-[11px] font-bold text-[#D4FF2B]">{frame.frame}</p>
            <div className="mt-2 space-y-1.5">
              {frame.vars.map((v) => (
                <div
                  key={v.name}
                  className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5 font-mono text-xs"
                >
                  <span className="text-[#9AA39A]">{v.name}</span>
                  <span className="font-bold text-[#F5F7F5]">{v.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
          Heap Memory
        </p>
        {step.heapObjects.map((obj) => (
          <div
            key={obj.id}
            className={`rounded-xl border p-4 font-mono transition ${
              obj.changed
                ? 'border-[#D4FF2B]/60 bg-[#D4FF2B]/12'
                : 'border-white/[0.08] bg-[#101210]/90'
            }`}
          >
            <p className="text-[10px] font-bold text-[#687068]">Object #{obj.id}</p>
            <p className="mt-1 text-sm font-extrabold text-[#F5F7F5]">{obj.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TimelineGanttScene({ step }: { step: TimelineGanttStep }) {
  if (step.lines) {
    return (
      <div className="space-y-3 py-2">
        <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
          <span>Execution trace</span>
          <span>{step.lines.length} line{step.lines.length === 1 ? '' : 's'}</span>
        </div>
        <div className="scrollbar-thin max-h-64 space-y-1.5 overflow-auto pr-1">
          {step.lines.length === 0 ? (
            <div className="grid h-24 place-items-center rounded-xl border border-dashed border-white/15 font-mono text-xs font-semibold text-[#687068]">
              Press Play to reveal the trace
            </div>
          ) : (
            step.lines.map((line, index) => {
              const active = index === step.visibleLine;
              return (
                <div
                  key={`${index}-${line}`}
                  className={`animate-fade-in flex items-start gap-2 rounded-lg border px-3 py-2 font-mono text-[12px] leading-relaxed transition-colors ${
                    active
                      ? 'border-[#D4FF2B]/40 bg-[#D4FF2B]/10 text-[#F5F7F5]'
                      : 'border-white/[0.06] bg-white/[0.025] text-[#9AA39A]'
                  }`}
                >
                  <span className={`shrink-0 text-[10px] font-bold ${active ? 'text-[#D4FF2B]' : 'text-[#687068]'}`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  const totalWidth = 9;
  return (
    <div className="space-y-4 py-4">
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="text-[#9AA39A]">CPU Timeline</span>
        <span className="font-bold text-[#D4FF2B]">t = {step.tick}ms</span>
      </div>
      <div className="relative h-14 overflow-hidden rounded-xl border border-white/[0.08] bg-[#060706]">
        {step.tasks.map((task, idx) => {
          const left = (task.start / totalWidth) * 100;
          const width = (task.duration / totalWidth) * 100;
          return (
            <div
              key={`${task.name}-${idx}`}
              style={{ left: `${left}%`, width: `${width}%`, backgroundColor: task.color }}
              className="absolute bottom-2 top-2 grid place-items-center rounded-md border border-[#060706] font-mono text-xs font-extrabold text-[#060706]"
            >
              {task.name}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RaceComparisonScene({ step }: { step: RaceStep }) {
  return (
    <div className="space-y-3 py-2">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="font-bold text-[#F5F7F5]">{step.title}</span>
        <span className="text-[#D4FF2B]">n = {step.n}</span>
      </div>
      <div className="space-y-2.5">
        {step.tracks.map((track) => (
          <div key={track.label} className="space-y-1">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="font-semibold text-[#F5F7F5]">
                {track.label}{' '}
                <span className="text-[10px] text-[#687068]">({track.complexity})</span>
              </span>
              <span className={track.done ? 'font-bold text-[#D4FF2B]' : 'text-[#9AA39A]'}>
                {track.ops} ops {track.done ? '✓' : ''}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  track.done
                    ? 'bg-[#D4FF2B] shadow-[0_0_12px_rgba(212,255,43,0.45)]'
                    : 'bg-[#65A30D]'
                }`}
                style={{ width: `${Math.max(4, track.progress)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
