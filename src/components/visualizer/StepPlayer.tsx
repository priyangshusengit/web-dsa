import { Gauge, Keyboard, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

export interface PlayerStep {
  description: string;
}

interface StepPlayerProps<T extends PlayerStep> {
  steps: T[];
  render: (step: T, index: number) => ReactNode;
  autoPlay?: boolean;
  label?: string;
  initialStep?: number;
  onStepChange?: (index: number, step: T | undefined) => void;
  enableKeyboardShortcuts?: boolean;
}

const SPEEDS = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 1.5, label: '1.5×' },
  { value: 2, label: '2×' },
  { value: 3, label: '3×' },
  { value: 4, label: '4×' },
];

export function StepPlayer<T extends PlayerStep>({
  steps,
  render,
  autoPlay = false,
  label = 'Algorithm animation',
  initialStep = 0,
  onStepChange,
  enableKeyboardShortcuts = false,
}: StepPlayerProps<T>) {
  const lastIndex = Math.max(0, steps.length - 1);
  const [index, setIndex] = useState(() => Math.max(0, Math.min(initialStep, lastIndex)));
  const [playing, setPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1);
  const step = steps[Math.min(index, lastIndex)];

  useEffect(() => {
    setIndex(Math.max(0, Math.min(initialStep, Math.max(0, steps.length - 1))));
    setPlaying(false);
  }, [steps, initialStep]);

  useEffect(() => {
    onStepChange?.(Math.min(index, lastIndex), step);
  }, [index, lastIndex, step, onStepChange]);

  useEffect(() => {
    if (!playing) return;
    if (index >= lastIndex) {
      setPlaying(false);
      return;
    }
    const delay = Math.max(180, 1250 / speed);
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

  useEffect(() => {
    if (!enableKeyboardShortcuts) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPlaying(false);
        setIndex((current) => Math.min(lastIndex, current + 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPlaying(false);
        setIndex((current) => Math.max(0, current - 1));
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        setPlaying(false);
        setIndex(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const maxTicks = Math.min(steps.length, 24);

  return (
    <div className="flex flex-col">
      <div className="min-h-[280px] px-4 py-5 sm:px-5" aria-label={label}>
        {step ? render(step, index) : <p className="text-sm text-[#687068]">Nothing to visualise.</p>}
      </div>

      <div className="border-t border-white/[0.08] bg-white/[0.02] px-4 py-4 sm:px-5">
        <div className="flex items-start gap-2.5" aria-live="polite">
          <span className="mt-0.5 shrink-0 rounded-md border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#D4FF2B]">
            {Math.min(index + 1, steps.length)}/{steps.length}
          </span>
          <p key={index} className="animate-fade-in min-h-[2.5rem] text-sm leading-relaxed text-[#F5F7F5]">
            {step?.description}
          </p>
        </div>

        {/* Scrub bar with visual step ticks */}
        <div className="relative mt-3 pt-1">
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
            className="obsidian-range relative z-10 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10"
          />
          {maxTicks > 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none mt-1 flex justify-between px-0.5"
            >
              {Array.from({ length: maxTicks }, (_, i) => {
                const tickStep = Math.round((i / (maxTicks - 1)) * lastIndex);
                const passed = tickStep <= index;
                return (
                  <span
                    key={i}
                    className={`h-1 w-px transition-colors ${
                      passed ? 'bg-[#D4FF2B]/70' : 'bg-white/15'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setIndex(0);
              }}
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5] disabled:opacity-40"
              aria-label="Reset animation"
              title="Restart (R)"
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
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5] disabled:opacity-40"
              aria-label="Previous step"
              title="Previous step (←)"
            >
              <SkipBack size={14} />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#D4FF2B] px-3.5 text-xs font-bold text-[#060706] shadow-[0_0_20px_rgba(212,255,43,0.22)] transition hover:bg-[#E2FF66]"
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
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5] disabled:opacity-40"
              aria-label="Next step"
              title="Next step (→)"
            >
              <SkipForward size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {enableKeyboardShortcuts && (
              <span className="hidden items-center gap-1.5 font-mono text-[10px] text-[#687068] sm:inline-flex">
                <Keyboard size={11} className="text-[#D4FF2B]" aria-hidden="true" />
                Space · ←/→ · R
              </span>
            )}
            <label className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#9AA39A]">
              <Gauge size={13} className="text-[#D4FF2B]" aria-hidden="true" />
              <span className="sr-only">Playback speed</span>
              <select
                value={speed}
                onChange={(event) => setSpeed(Number(event.target.value))}
                className="rounded-md border border-white/[0.08] bg-[#101210] px-1.5 py-1 font-mono text-[11px] font-semibold text-[#F5F7F5] outline-none focus:border-[#D4FF2B]/50"
                aria-label="Playback speed"
              >
                {SPEEDS.map((item) => (
                  <option key={item.value} value={item.value} className="bg-[#101210] text-[#F5F7F5]">
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
