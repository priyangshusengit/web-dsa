import {
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link, type LinkProps } from 'react-router-dom';

function isDesktopFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  return true;
}

/* ---------------------------------------------------------------------------
   Mechanical focus-blur scroll reveal
   --------------------------------------------------------------------------- */

interface RevealBlockProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  delay?: number;
}

export function RevealBlock({
  children,
  delay = 0,
  className = '',
  style,
  ...rest
}: RevealBlockProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return true;
    if (typeof window.IntersectionObserver === 'undefined') return true;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node || typeof window.IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <div
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      className={`reveal-block ${className}`}
      style={{
        transitionDelay: delay ? `${delay}ms` : undefined,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Cursor-reactive spotlight card with restrained 3D perspective & reflection
   --------------------------------------------------------------------------- */

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tilt?: boolean;
  maxTilt?: number;
}

export function SpotlightCard({
  children,
  tilt = true,
  maxTilt = 3.2,
  className = '',
  style,
  onMouseMove,
  onMouseLeave,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(event);
    const el = cardRef.current;
    if (!el || !isDesktopFinePointer()) return;

    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty('--mouse-x', `${x}px`);
    el.style.setProperty('--mouse-y', `${y}px`);

    if (tilt && rect.width > 0 && rect.height > 0) {
      const rx = (y / rect.height - 0.5) * -maxTilt * 2;
      const ry = (x / rect.width - 0.5) * maxTilt * 2;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    }
  };

  const handleMouseLeave = (event: MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(event);
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`obsidian-spotlight group/spot ${className}`}
      style={style}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background:
            'radial-gradient(120px circle at var(--mouse-x, 50%) 0px, rgba(212, 255, 43, 0.75), rgba(245, 247, 245, 0.25) 55%, transparent 100%)',
        }}
      />
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Magnetic CTA buttons & links (max 6px pull)
   --------------------------------------------------------------------------- */

function applyMagneticPull(el: HTMLElement, clientX: number, clientY: number, maxPull = 6) {
  if (!isDesktopFinePointer()) return;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const relX = (clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
  const relY = (clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
  const tx = Math.max(-maxPull, Math.min(maxPull, relX * maxPull));
  const ty = Math.max(-maxPull, Math.min(maxPull, relY * maxPull));
  el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
}

export function MagneticLink({
  children,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...props
}: LinkProps) {
  const ref = useRef<HTMLAnchorElement | null>(null);

  return (
    <Link
      ref={ref}
      onMouseMove={(event) => {
        onMouseMove?.(event);
        if (ref.current) applyMagneticPull(ref.current, event.clientX, event.clientY);
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        if (ref.current) ref.current.style.transform = '';
      }}
      className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}

export function MagneticAnchor({
  children,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useRef<HTMLAnchorElement | null>(null);

  return (
    <a
      ref={ref}
      onMouseMove={(event) => {
        onMouseMove?.(event);
        if (ref.current) applyMagneticPull(ref.current, event.clientX, event.clientY);
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        if (ref.current) ref.current.style.transform = '';
      }}
      className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}

export function MagneticButton({
  children,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLButtonElement | null>(null);

  return (
    <button
      ref={ref}
      onMouseMove={(event) => {
        onMouseMove?.(event);
        if (!props.disabled && ref.current) {
          applyMagneticPull(ref.current, event.clientX, event.clientY);
        }
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        if (ref.current) ref.current.style.transform = '';
      }}
      className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------------------
   Live micro-telemetry inline SVG visuals
   --------------------------------------------------------------------------- */

export function TelemetryPulseLine({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 12"
      fill="none"
      aria-hidden="true"
      className={`h-3 w-full ${className}`}
    >
      <path
        d="M0 6 H120"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M0 6 H120"
        stroke="#D4FF2B"
        strokeWidth="1.75"
        strokeLinecap="round"
        className="animate-telemetry-dash"
      />
      <circle cx="4" cy="6" r="2" fill="#D4FF2B" opacity="0.7" />
      <circle cx="116" cy="6" r="2" fill="#D4FF2B" opacity="0.7" />
    </svg>
  );
}

export function TelemetryRadialGauge({
  percent = 82,
  size = 36,
  label,
}: {
  percent?: number;
  size?: number;
  label?: string;
}) {
  const r = 14;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      aria-label={label}
      aria-hidden={!label}
      className="shrink-0 -rotate-90"
    >
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="2.5"
      />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="#D4FF2B"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      />
    </svg>
  );
}

export function TelemetryWaveform({ className = '' }: { className?: string }) {
  const heights = [45, 85, 60, 100, 50, 78, 38, 92];
  return (
    <svg
      viewBox="0 0 64 20"
      fill="none"
      aria-hidden="true"
      className={`h-4 w-14 shrink-0 ${className}`}
    >
      {heights.map((h, i) => {
        const barHeight = (h / 100) * 16;
        const y = 18 - barHeight;
        return (
          <rect
            key={i}
            x={i * 8 + 1}
            y={y}
            width="4"
            height={barHeight}
            rx="1.5"
            fill="#D4FF2B"
            className="animate-telemetry-wave"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        );
      })}
    </svg>
  );
}
