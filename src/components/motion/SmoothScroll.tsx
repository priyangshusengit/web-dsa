import { ReactLenis, useLenis } from 'lenis/react';
import { useEffect, useRef, type ReactNode } from 'react';

function shouldEnableLenis(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return false;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false;
  }
  return true;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  if (!shouldEnableLenis()) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.08,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        anchors: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}

/**
 * Hairline scroll-progress indicator driven directly by Lenis scroll callbacks
 * without triggering React re-renders.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLSpanElement | null>(null);

  useLenis(({ progress }) => {
    const el = barRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(1, progress || 0));
    el.style.transform = `scaleX(${clamped.toFixed(4)})`;
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden bg-transparent"
    >
      <span
        ref={barRef}
        className="block h-full w-full origin-left bg-[#D4FF2B] shadow-[0_0_12px_rgba(212,255,43,0.65)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

/**
 * Subtle desktop-only vertical parallax synced to the Lenis RAF scroll loop.
 */
export function ScrollParallax({
  children,
  speed = -0.035,
  className = '',
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const updateOffset = () => {
    const el = containerRef.current;
    if (!el || !shouldEnableLenis()) return;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches
    ) {
      el.style.transform = '';
      return;
    }
    const rect = el.getBoundingClientRect();
    const viewportMid = window.innerHeight * 0.5;
    const elementMid = rect.top + rect.height * 0.5;
    const delta = Math.max(-420, Math.min(420, elementMid - viewportMid));
    const shift = delta * speed;
    el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
  };

  useLenis(() => {
    updateOffset();
  });

  useEffect(() => {
    updateOffset();
  }, []);

  return (
    <div ref={containerRef} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Velocity-responsive horizontal ticker band synced to Lenis scroll velocity.
 */
export function VelocityTicker({ items }: { items: string[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const velocityBoostRef = useRef(0);

  useLenis(({ velocity }) => {
    const absVel = Math.min(18, Math.abs(velocity || 0));
    velocityBoostRef.current = Math.max(velocityBoostRef.current, absVel * 0.32);
  });

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !shouldEnableLenis()) return;

    let offset = 0;
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) * 0.001));
      last = now;
      velocityBoostRef.current *= 0.92;

      const halfWidth = track.scrollWidth * 0.5;
      if (halfWidth > 0) {
        offset = (offset + (42 + velocityBoostRef.current * 24) * dt) % halfWidth;
        track.style.transform = `translate3d(-${offset.toFixed(2)}px, 0, 0)`;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const repeated = [...items, ...items];

  return (
    <div className="overflow-hidden border-y border-white/[0.1] bg-[#040504]/80 py-3.5 backdrop-blur-md select-none">
      <div
        ref={trackRef}
        className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
      >
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#9AA39A]">
              {item}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#D4FF2B] shadow-[0_0_8px_rgba(212,255,43,0.7)]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
