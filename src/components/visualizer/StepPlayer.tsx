import { Gauge, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

export interface PlayerStep {
  description: string;
}

interface StepPlayerProps<T extends PlayerStep> {
  steps: T[];
  render: (step: T, index: number) => ReactNode;
  autoPlay?: boolean;
  label?: string;
}

const SPEEDS = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 1.5, label: '1.5×' },
  { value: 2, label: '2×' },
];

export function StepPlayer<T extends PlayerStep>({
  steps,
  render,
  autoPlay = false,
  label = 'Algorithm animation',
}: StepPlayerProps<T>) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1);
  const lastIndex = Math.max(0, steps.length - 1);
  const step = steps[Math.min(index, lastIndex)];

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [steps]);

  useEffect(() => {
    if (!playing) return;
    if (index >= lastIndex) {
      setPlaying(false);
      return;
    }
    const delay = Math.max(320, 1300 / speed);
    const timer = window.setTimeout(() => {
      setIndex((current) => Math.min(current + 1, lastIndex));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, index, lastIndex, speed]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (index >= lastIndex) setIndex(0);
    setPlaying(true);
  };

  return (
    <div className="flex flex-col">
      <div className="min-h-[280px] px-4 py-5 sm:px-5" aria-label={label}>
        {step ? render(step, index) : <p className="text-sm text-slate-500">Nothing to visualise.</p>}
      </div>

      <div className="border-t border-slate-200/80 bg-slate-50/70 px-4 py-4 dark:border-white/10 dark:bg-white/[0.025] sm:px-5">
        <div className="flex items-start gap-2.5" aria-live="polite">
          <span className="mt-0.5 shrink-0 rounded-md bg-indigo-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            {Math.min(index + 1, steps.length)}/{steps.length}
          </span>
          <p className="min-h-[2.5rem] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {step?.description}
          </p>
        </div>

        <div className="mt-3">
          <input
            type="range"
            min={0}
            max={lastIndex}
            value={Math.min(index, lastIndex)}
            onChange={(event) => {
              setPlaying(false);
              setIndex(Number(event.target.value));
            }}
            aria-label="Animation step"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-500 dark:bg-white/10"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex(0);
              }}
              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white"
              aria-label="Reset animation"
              title="Reset"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex((current) => Math.max(0, current - 1));
              }}
              disabled={index === 0}
              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white"
              aria-label="Previous step"
              title="Previous step"
            >
              <SkipBack size={14} />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-xs font-bold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-500"
              aria-label={playing ? 'Pause animation' : 'Play animation'}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Pause' : index >= lastIndex ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex((current) => Math.min(lastIndex, current + 1));
              }}
              disabled={index >= lastIndex}
              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white"
              aria-label="Next step"
              title="Next step"
            >
              <SkipForward size={14} />
            </button>
          </div>

          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <Gauge size={13} aria-hidden="true" />
            <span className="sr-only">Playback speed</span>
            <select
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-semibold text-slate-600 outline-none dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              aria-label="Playback speed"
            >
              {SPEEDS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
