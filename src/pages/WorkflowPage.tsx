import {
  Activity,
  ArrowRight,
  Braces,
  CheckCircle2,
  Clock,
  CreditCard,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useLenis } from 'lenis/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  MagneticButton,
  MagneticLink,
  RevealBlock,
  SpotlightCard,
  TelemetryPulseLine,
  TelemetryRadialGauge,
  TelemetryWaveform,
} from '../components/motion/ObsidianPrimitives';
import { SectionRail, type RailSection } from '../components/motion/SectionRail';

interface RefundStep {
  id: string;
  node: string;
  detail: string;
  latencyMs: number;
  amount: string;
}

const REFUND_FLOW: RefundStep[] = [
  {
    id: 'webhook',
    node: 'webhook.refund_requested',
    detail: 'Order #8492 · verified HMAC signature',
    latencyMs: 12,
    amount: '$142.00',
  },
  {
    id: 'policy',
    node: 'policy.eligibility_check',
    detail: '14-day return window · zero disputes',
    latencyMs: 18,
    amount: 'PASS',
  },
  {
    id: 'stripe',
    node: 'stripe.refund.create',
    detail: 'Idempotency key rf_019a · settled',
    latencyMs: 41,
    amount: '-$142.00',
  },
  {
    id: 'ledger',
    node: 'ledger.reconcile_entry',
    detail: 'Double-entry posted · Slack #ops notified',
    latencyMs: 9,
    amount: 'SYNCED',
  },
];

const TUESDAY_RUNS = [
  { time: 'Tue 09:14', flow: 'refund_auto_settle', ref: 'ORD-8492', duration: '80ms', status: 'Settled' },
  { time: 'Tue 10:02', flow: 'chargeback_evidence', ref: 'DSP-1104', duration: '114ms', status: 'Filed' },
  { time: 'Tue 11:37', flow: 'invoice_reconcile', ref: 'INV-3391', duration: '62ms', status: 'Settled' },
  { time: 'Tue 14:20', flow: 'refund_auto_settle', ref: 'ORD-8540', duration: '74ms', status: 'Settled' },
];

const SPARKLINE_BARS = [42, 68, 55, 88, 76, 94, 64, 98, 84, 72, 91, 100];

const WORKFLOW_SECTIONS: RailSection[] = [
  { id: 'wf-hero', label: 'Refund Flow' },
  { id: 'wf-plate', label: 'Logo Plate' },
  { id: 'wf-tuesday', label: 'Tuesday' },
  { id: 'wf-pricing', label: 'Pricing' },
  { id: 'wf-cta', label: 'Start' },
];

function priceForRuns(kRuns: number): { price: number; workers: number; sla: string } {
  if (kRuns <= 50) return { price: 49, workers: 4, sla: '< 95ms p95' };
  if (kRuns <= 250) return { price: Math.round(49 + (kRuns - 50) * 0.72), workers: 12, sla: '< 65ms p95' };
  return { price: Math.round(193 + (kRuns - 250) * 0.78), workers: 32, sla: '< 40ms p95' };
}

export function WorkflowPage() {
  const [activeStep, setActiveStep] = useState(REFUND_FLOW.length - 1);
  const [replaying, setReplaying] = useState(false);

  // Mid-page plate that opens out of the logo and folds back into it on scroll
  const plateBandRef = useRef<HTMLElement | null>(null);
  const [plateOpenAmount, setPlateOpenAmount] = useState(0.92);
  const [manualPinned, setManualPinned] = useState<boolean | null>(null);

  // Draggable pricing meter state (in thousands of runs/month: 10..1000)
  const [runsK, setRunsK] = useState(180);
  const meterTrackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!replaying) return;
    if (activeStep >= REFUND_FLOW.length - 1) {
      setReplaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStep((prev) => Math.min(REFUND_FLOW.length - 1, prev + 1));
    }, 520);
    return () => window.clearTimeout(timer);
  }, [replaying, activeStep]);

  const replayRefund = () => {
    setActiveStep(0);
    setReplaying(true);
  };

  const evaluatePlateScroll = () => {
    if (manualPinned !== null) {
      setPlateOpenAmount(manualPinned ? 1 : 0.08);
      return;
    }
    const band = plateBandRef.current;
    if (!band || typeof window === 'undefined') return;
    const rect = band.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const center = rect.top + rect.height * 0.5;
    const dist = Math.abs(center - vh * 0.52) / (vh * 0.72);
    const open = Math.max(0.08, Math.min(1, 1 - dist * 0.92));
    setPlateOpenAmount(open);
  };

  useLenis(() => {
    evaluatePlateScroll();
  }, [manualPinned]);

  useEffect(() => {
    evaluatePlateScroll();
  }, [manualPinned]);

  const updateRunsFromPointer = (clientX: number) => {
    const track = meterTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const nextK = Math.round((10 + ratio * 990) / 10) * 10;
    setRunsK(nextK);
  };

  const handleTrackPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateRunsFromPointer(event.clientX);
  };

  const handleTrackPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateRunsFromPointer(event.clientX);
  };

  const handleTrackPointerUp = () => {
    draggingRef.current = false;
  };

  const meterPercent = ((runsK - 10) / 990) * 100;
  const pricing = priceForRuns(runsK);

  return (
    <div>
      <SectionRail sections={WORKFLOW_SECTIONS} />

      {/* Hero: live refund flow in a tilting glass window */}
      <section id="wf-hero" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-28 top-4 h-96 w-96 rounded-full bg-[#1A3310]/45 blur-[130px]"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#101210]/80 px-3 py-1.5 font-mono text-[11px] font-bold text-[#F5F7F5] backdrop-blur-md">
              <Sparkles size={13} className="text-[#D4FF2B]" aria-hidden="true" />
              Precision workflow automation
            </span>

            <h1 className="display-heading mt-5 text-4xl font-extrabold leading-[1.04] text-[#F5F7F5] sm:text-5xl xl:text-[3.75rem]">
              Every trigger settled,{' '}
              <span className="font-editorial-italic text-[1.12em]">zero manual triage.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#9AA39A] sm:text-lg">
              One continuous light stream connects webhooks, policy checks, payouts, and ledger
              reconciliation in real time with deterministic replay.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <MagneticButton
                type="button"
                onClick={replayRefund}
                className="gloss-pill-lime inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold text-[#060706]"
              >
                <Play size={15} aria-hidden="true" />
                {replaying ? 'Executing refund flow…' : 'Replay live refund flow'}
              </MagneticButton>
              <MagneticLink
                to="/explore"
                className="obsidian-glass inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-[#F5F7F5] hover:border-[#D4FF2B]/40 hover:text-[#D4FF2B]"
              >
                Explore algorithms <ArrowRight size={15} aria-hidden="true" />
              </MagneticLink>
            </div>
          </div>

          {/* Tilting 3D glass window running live refund flow */}
          <SpotlightCard maxTilt={3.6} className="overflow-hidden rounded-3xl p-5 shadow-2xl shadow-black/60 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#D4FF2B]/15 text-[#D4FF2B]">
                  <CreditCard size={15} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-xs font-bold text-[#F5F7F5]">refund_pipeline.flow</p>
                  <p className="font-mono text-[10px] text-[#687068]">Live execution stream</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TelemetryRadialGauge percent={((activeStep + 1) / REFUND_FLOW.length) * 100} size={28} />
                <span className="rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#D4FF2B]">
                  {replaying ? 'RUNNING' : 'SETTLED'}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {REFUND_FLOW.map((step, index) => {
                const isDone = index <= activeStep;
                const isCurrent = index === activeStep;
                return (
                  <div key={step.id}>
                    <div
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCurrent
                          ? 'border-[#D4FF2B]/45 bg-[#D4FF2B]/[0.08]'
                          : isDone
                            ? 'border-white/[0.08] bg-white/[0.03]'
                            : 'border-white/[0.05] bg-[#060706]/40 opacity-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-mono text-xs font-bold text-[#F5F7F5]">
                          <CheckCircle2
                            size={13}
                            className={isDone ? 'text-[#D4FF2B]' : 'text-[#687068]'}
                            aria-hidden="true"
                          />
                          <span className="truncate">{step.node}</span>
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#9AA39A]">{step.detail}</p>
                      </div>
                      <div className="shrink-0 text-right font-mono">
                        <p className="text-[11px] font-bold text-[#D4FF2B]">{step.amount}</p>
                        <p className="text-[10px] text-[#687068]">{step.latencyMs}ms</p>
                      </div>
                    </div>
                    {index < REFUND_FLOW.length - 1 && (
                      <div className="mx-auto w-24 py-0.5">
                        <TelemetryPulseLine />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* Mid-page plate that opens out of the logo and folds back into it */}
      <section
        id="wf-plate"
        ref={plateBandRef}
        className="border-y border-white/[0.08] bg-[#101210]/40 py-20 backdrop-blur-md"
      >
        <div className="mx-auto w-full max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setManualPinned((prev) => (prev === null ? false : !prev))}
              className="group relative z-10 grid h-14 w-14 place-items-center rounded-2xl bg-[#D4FF2B] text-[#060706] shadow-[0_0_32px_rgba(212,255,43,0.3)] transition-transform duration-300 hover:scale-105"
              title="Toggle plate fold"
              aria-label="Toggle logo plate"
            >
              <Braces size={24} strokeWidth={2.5} />
            </button>
            <p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#687068]">
              Scroll or click mark — plate unfolds from logo ({Math.round(plateOpenAmount * 100)}%)
            </p>
          </div>

          <div
            className="mx-auto mt-6 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `scaleX(${(0.32 + plateOpenAmount * 0.68).toFixed(3)}) scaleY(${(
                0.24 +
                plateOpenAmount * 0.76
              ).toFixed(3)})`,
              opacity: Math.max(0.2, plateOpenAmount),
              transformOrigin: 'top center',
            }}
          >
            <SpotlightCard className="rounded-3xl p-6 text-left shadow-2xl shadow-black/60 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                    Zero-cold-start runtime plate
                  </p>
                  <h2 className="display-heading mt-1 text-2xl font-extrabold text-[#F5F7F5]">
                    Deterministic rules,{' '}
                    <span className="font-editorial-italic text-[1.1em]">
                      unfolded on demand.
                    </span>
                  </h2>
                </div>
                <TelemetryWaveform />
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Policy evaluations', value: '14,280 / hr', icon: ShieldCheck },
                  { label: 'Median settle time', value: '38 ms', icon: Zap },
                  { label: 'Retry accuracy', value: '99.98%', icon: RefreshCw },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/[0.08] bg-[#060706]/70 p-4"
                  >
                    <metric.icon size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                    <p className="mt-3 font-mono text-xs text-[#687068]">{metric.label}</p>
                    <p className="mt-1 font-mono text-xl font-extrabold text-[#F5F7F5]">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* Tuesday Dashboard arriving out of focus */}
      <section id="wf-tuesday" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                Tuesday dashboard
              </p>
              <h2 className="display-heading mt-2 text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
                Quiet visibility across{' '}
                <span className="font-editorial-italic text-[1.1em]">Tuesday’s batch.</span>
              </h2>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs text-[#9AA39A]">
              <Activity size={15} className="text-[#D4FF2B]" aria-hidden="true" />
              99.4% settled automatically
              <TelemetryRadialGauge percent={99} size={30} />
            </div>
          </div>
        </RevealBlock>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <RevealBlock delay={70}>
            <SpotlightCard className="rounded-3xl p-6 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <p className="font-mono text-xs font-bold text-[#F5F7F5]">Tuesday live ledger</p>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#D4FF2B]">
                  <Clock size={12} aria-hidden="true" /> UTC
                </span>
              </div>
              <div className="mt-4 divide-y divide-white/[0.06]">
                {TUESDAY_RUNS.map((row) => (
                  <div
                    key={row.ref}
                    className="grid grid-cols-[84px_1fr_auto_auto] items-center gap-3 py-3 font-mono text-xs"
                  >
                    <span className="text-[#687068]">{row.time}</span>
                    <span className="truncate text-[#F5F7F5]">{row.flow}</span>
                    <span className="text-[#9AA39A]">{row.duration}</span>
                    <span className="rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2 py-0.5 text-[10px] font-bold text-[#D4FF2B]">
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </RevealBlock>

          <RevealBlock delay={140}>
            <SpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-6 shadow-2xl shadow-black/50">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
                  Tuesday hourly throughput
                </p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-[#D4FF2B]">4,812 runs</p>
                <p className="mt-1 text-xs text-[#9AA39A]">Zero dead-letter exceptions.</p>
              </div>
              <svg viewBox="0 0 240 84" className="mt-6 h-24 w-full" aria-hidden="true">
                {SPARKLINE_BARS.map((val, idx) => {
                  const h = Math.round((val / 100) * 68);
                  return (
                    <rect
                      key={idx}
                      x={idx * 20 + 2}
                      y={76 - h}
                      width="12"
                      height={h}
                      rx="3"
                      fill={idx >= 9 ? '#D4FF2B' : 'rgba(212,255,43,0.32)'}
                    />
                  );
                })}
              </svg>
            </SpotlightCard>
          </RevealBlock>
        </div>
      </section>

      {/* Interactive draggable pricing meter */}
      <section
        id="wf-pricing"
        className="border-y border-white/[0.08] bg-[#101210]/45 py-16 backdrop-blur-md lg:py-24"
      >
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                Precision metering
              </p>
              <h2 className="display-heading mt-2 text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
                Drag the meter to{' '}
                <span className="font-editorial-italic text-[1.1em]">price your volume.</span>
              </h2>
            </div>
          </RevealBlock>

          <RevealBlock delay={90}>
            <SpotlightCard className="mt-10 rounded-3xl p-6 shadow-2xl shadow-black/60 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#687068]">
                    Monthly automated executions
                  </p>
                  <p className="mt-1 font-mono text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
                    {runsK.toLocaleString()}k{' '}
                    <span className="text-base font-medium text-[#9AA39A]">runs / mo</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#687068]">
                    Estimated monthly cost
                  </p>
                  <p className="mt-1 font-mono text-3xl font-extrabold text-[#D4FF2B] sm:text-4xl">
                    ${pricing.price}
                    <span className="text-sm font-medium text-[#9AA39A]">/mo</span>
                  </p>
                </div>
              </div>

              {/* Pointer-draggable lime meter track */}
              <div
                ref={meterTrackRef}
                onPointerDown={handleTrackPointerDown}
                onPointerMove={handleTrackPointerMove}
                onPointerUp={handleTrackPointerUp}
                className="relative mt-8 h-12 cursor-ew-resize select-none overflow-hidden rounded-2xl border border-white/[0.1] bg-[#060706]/85 p-1.5"
              >
                <div
                  className="h-full rounded-xl bg-gradient-to-r from-[#1A3310] via-[#65A30D] to-[#D4FF2B] transition-[width] duration-75"
                  style={{ width: `${Math.max(4, meterPercent)}%` }}
                />
                <div
                  className="pointer-events-none absolute top-1/2 h-7 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F5F7F5] shadow-[0_0_16px_rgba(212,255,43,0.9)]"
                  style={{ left: `${Math.max(2, Math.min(98, meterPercent))}%` }}
                />
              </div>

              <input
                type="range"
                min={10}
                max={1000}
                step={10}
                value={runsK}
                onChange={(event) => setRunsK(Number(event.target.value))}
                aria-label="Monthly workflow executions in thousands"
                className="obsidian-range mt-4 w-full cursor-pointer"
              />

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-5 font-mono text-xs">
                <div>
                  <p className="text-[#687068]">Parallel workers</p>
                  <p className="mt-1 font-bold text-[#F5F7F5]">{pricing.workers} isolated</p>
                </div>
                <div>
                  <p className="text-[#687068]">Target SLA</p>
                  <p className="mt-1 font-bold text-[#D4FF2B]">{pricing.sla}</p>
                </div>
                <div>
                  <p className="text-[#687068]">Replay retention</p>
                  <p className="mt-1 font-bold text-[#F5F7F5]">90 days</p>
                </div>
              </div>
            </SpotlightCard>
          </RevealBlock>
        </div>
      </section>

      {/* Acid-lime Finale CTA */}
      <RevealBlock>
        <section id="wf-cta" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="rounded-3xl bg-[#D4FF2B] px-6 py-12 text-center text-[#060706] shadow-[0_0_64px_rgba(212,255,43,0.2)] sm:px-12 lg:py-16">
            <h2 className="display-heading mx-auto max-w-2xl text-3xl font-extrabold text-[#060706] sm:text-4xl">
              Ready to automate{' '}
              <span className="font-editorial-italic text-[1.12em] text-[#1A3310]">
                with precision?
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-[#060706]/80">
              Jump back to the algorithm visualisers or test real code inside the sandboxed compiler.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <MagneticLink
                to="/explore"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#060706] px-7 text-sm font-bold text-[#F5F7F5]"
              >
                Explore CodeLearn <ArrowRight size={16} aria-hidden="true" />
              </MagneticLink>
              <MagneticLink
                to="/compiler"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[#060706]/25 bg-[#060706]/[0.06] px-7 text-sm font-bold text-[#060706]"
              >
                Open Compiler
              </MagneticLink>
            </div>
          </div>
        </section>
      </RevealBlock>
    </div>
  );
}
