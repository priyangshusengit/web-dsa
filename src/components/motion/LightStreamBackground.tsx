import { useEffect, useRef } from 'react';

interface StrandConfig {
  offsetX: number;
  amplitude: number;
  freq: number;
  speed: number;
  phase: number;
  width: number;
  color: string;
  alpha: number;
}

const STRANDS: StrandConfig[] = [
  {
    offsetX: -75,
    amplitude: 90,
    freq: 0.0024,
    speed: 0.34,
    phase: 0.4,
    width: 110,
    color: '#1A3310',
    alpha: 0.48,
  },
  {
    offsetX: 55,
    amplitude: 75,
    freq: 0.0028,
    speed: 0.42,
    phase: 1.9,
    width: 72,
    color: '#65A30D',
    alpha: 0.24,
  },
  {
    offsetX: -18,
    amplitude: 56,
    freq: 0.0033,
    speed: 0.56,
    phase: 3.1,
    width: 28,
    color: '#D4FF2B',
    alpha: 0.16,
  },
  {
    offsetX: 22,
    amplitude: 44,
    freq: 0.0041,
    speed: 0.68,
    phase: 4.5,
    width: 6,
    color: '#D4FF2B',
    alpha: 0.34,
  },
  {
    offsetX: -42,
    amplitude: 64,
    freq: 0.0029,
    speed: 0.48,
    phase: 5.7,
    width: 2.5,
    color: '#E2FF66',
    alpha: 0.42,
  },
];

export function LightStreamBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Cursor reactivity state with damped spring interpolation
    let targetMouseX = width * 0.55;
    let targetMouseY = height * 0.35;
    let currentMouseX = targetMouseX;
    let currentMouseY = targetMouseY;
    let lastMouseX = targetMouseX;
    let cursorVelocity = 0;
    let targetScroll = window.scrollY;
    let currentScroll = targetScroll;

    const handleMouseMove = (event: MouseEvent) => {
      if (isCoarsePointer || prefersReducedMotion) return;
      const dx = event.clientX - lastMouseX;
      cursorVelocity = Math.min(60, Math.abs(dx) * 0.45 + cursorVelocity * 0.75);
      lastMouseX = event.clientX;
      targetMouseX = event.clientX;
      targetMouseY = event.clientY;
    };

    const handleScroll = () => {
      targetScroll = window.scrollY;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    if (!isCoarsePointer && !prefersReducedMotion) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (!ctx) return;
      const elapsed = prefersReducedMotion ? 0 : (now - startTime) * 0.001;

      // Damped spring interpolation (lerp)
      currentMouseX += (targetMouseX - currentMouseX) * 0.045;
      currentMouseY += (targetMouseY - currentMouseY) * 0.045;
      currentScroll += (targetScroll - currentScroll) * 0.08;
      cursorVelocity *= 0.93;

      ctx.clearRect(0, 0, width, height);

      // Ambient top-right & mid-left deep emerald field
      const radialTop = ctx.createRadialGradient(
        width * 0.72,
        height * 0.14 - (currentScroll * 0.08) % 240,
        0,
        width * 0.72,
        height * 0.14,
        Math.max(width, height) * 0.65,
      );
      radialTop.addColorStop(0, 'rgba(26, 51, 16, 0.36)');
      radialTop.addColorStop(0.5, 'rgba(101, 163, 13, 0.07)');
      radialTop.addColorStop(1, 'rgba(6, 7, 6, 0)');
      ctx.fillStyle = radialTop;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      const baseCenterX = width * 0.54;
      const mouseInfluenceX = isCoarsePointer ? 0 : (currentMouseX - width * 0.5) * 0.12;
      const energyBoost = Math.min(0.18, cursorVelocity * 0.004);

      for (let s = 0; s < STRANDS.length; s++) {
        const strand = STRANDS[s];
        const stepY = 22;
        const points: Array<{ x: number; y: number }> = [];

        for (let y = -40; y <= height + 60; y += stepY) {
          const scrollPhase = (y + currentScroll * 0.28) * strand.freq;
          const harmonic1 = Math.sin(scrollPhase + elapsed * strand.speed + strand.phase);
          const harmonic2 = Math.cos(scrollPhase * 1.7 - elapsed * strand.speed * 0.6 + s);

          // Gentle bend toward cursor Y neighborhood
          const distY = Math.abs(y - currentMouseY);
          const proximity = isCoarsePointer ? 0 : Math.max(0, 1 - distY / (height * 0.55));
          const bend = mouseInfluenceX * proximity * (0.65 + s * 0.1);

          const x =
            baseCenterX +
            strand.offsetX +
            harmonic1 * strand.amplitude +
            harmonic2 * (strand.amplitude * 0.35) +
            bend;
          points.push({ x, y });
        }

        if (points.length < 2) continue;

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length - 1; i++) {
          const xc = (points[i].x + points[i + 1].x) * 0.5;
          const yc = (points[i].y + points[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
        }
        const last = points[points.length - 1];
        ctx.lineTo(last.x, last.y);

        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, 'rgba(6, 7, 6, 0)');
        gradient.addColorStop(0.18, strand.color);
        gradient.addColorStop(0.55, strand.color);
        gradient.addColorStop(0.88, '#65A30D');
        gradient.addColorStop(1, 'rgba(6, 7, 6, 0)');

        ctx.strokeStyle = gradient;
        ctx.lineWidth = strand.width;
        ctx.lineCap = 'round';
        ctx.globalAlpha = Math.min(1, strand.alpha + energyBoost);
        ctx.stroke();
      }

      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
