import { useEffect, useState } from 'react';

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') return true;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return true;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

/**
 * Precision lime countdown ring that counts the page in (00 -> 100)
 * and folds cleanly toward the top-left navbar logo.
 */
export function LimeRingIntro() {
  const [phase, setPhase] = useState<'counting' | 'folding' | 'done'>(() =>
    shouldSkipIntro() ? 'done' : 'counting',
  );
  const [progress, setProgress] = useState(0);
  const [targetOffset, setTargetOffset] = useState({ x: -38, y: -42 });

  useEffect(() => {
    if (phase === 'done') return;

    const logoEl = document.querySelector<HTMLElement>('[aria-label="CodeLearn home"]');
    if (logoEl) {
      const rect = logoEl.getBoundingClientRect();
      const logoCx = rect.left + 16;
      const logoCy = rect.top + 16;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setTargetOffset({
        x: ((logoCx - vw * 0.5) / vw) * 100,
        y: ((logoCy - vh * 0.5) / vh) * 100,
      });
    }

    let rafId = 0;
    const duration = 520;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setPhase('folding');
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'folding') return;
    const timer = window.setTimeout(() => setPhase('done'), 460);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'done') return null;

  const r = 44;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (progress / 100) * circumference;
  const isFolding = phase === 'folding';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[70] grid place-items-center bg-[#060706]/85 backdrop-blur-md transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isFolding ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className="relative grid h-28 w-28 place-items-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: isFolding
            ? `translate3d(${targetOffset.x}vw, ${targetOffset.y}vh, 0) scale(0.22)`
            : 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="2.5"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="#D4FF2B"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute font-mono text-sm font-bold tabular-nums text-[#D4FF2B]">
          {String(progress).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
