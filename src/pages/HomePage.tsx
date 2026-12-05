import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Gauge,
  GraduationCap,
  ListChecks,
  MousePointerClick,
  PlayCircle,
  SlidersHorizontal,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AlgorithmCard } from '../components/AlgorithmCard';
import { TOKEN_CLASS } from '../components/CodeBlock';
import {
  MagneticLink,
  RevealBlock,
  SpotlightCard,
  TelemetryPulseLine,
  TelemetryRadialGauge,
  TelemetryWaveform,
} from '../components/motion/ObsidianPrimitives';
import { SectionRail, type RailSection } from '../components/motion/SectionRail';
import { BarsScene } from '../components/visualizer/BarsScene';
import { StepPlayer } from '../components/visualizer/StepPlayer';
import { ALGORITHMS, FEATURED_ALGORITHMS } from '../data/algorithms';
import { LANGUAGES } from '../data/languages';
import { highlightCode } from '../lib/highlight';
import { bubbleSortSteps } from '../lib/visualizers';

const HERO_CODE = `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr`;

const HERO_LINES = highlightCode(HERO_CODE, 'python');
const HERO_BARS = [5, 1, 4, 2, 8, 3, 7];
const DEMO_STEPS = bubbleSortSteps([5, 1, 4, 2, 8]);

const TOTAL_EXAMPLES = ALGORITHMS.reduce(
  (total, algorithm) => total + Object.keys(algorithm.implementations).length,
  0,
);

const FEATURES = [
  {
    icon: Code2,
    title: 'Code in your language',
    copy: 'Switch between Python, JavaScript, TypeScript, Java, C++ and Go without losing the explanation.',
  },
  {
    icon: Workflow,
    title: 'Algorithm first, syntax second',
    copy: 'Every lesson starts with the idea, the steps, and the complexity — then shows the code.',
  },
  {
    icon: SlidersHorizontal,
    title: 'You control the animation',
    copy: 'Play, pause, scrub, or step forward one operation at a time at your own pace.',
  },
  {
    icon: Gauge,
    title: 'Complexity, decoded',
    copy: 'Best, average, worst, and space costs explained in plain English, not just big-O symbols.',
  },
  {
    icon: ListChecks,
    title: 'Line-by-line notes',
    copy: 'Click any highlighted line to see exactly what it does and why it is there.',
  },
  {
    icon: GraduationCap,
    title: 'Built for true beginners',
    copy: 'No assumed knowledge. Analogies, small steps, and a glossary of every technical term.',
  },
];

const HOME_SECTIONS: RailSection[] = [
  { id: 'hero', label: 'Overview' },
  { id: 'languages', label: 'Languages' },
  { id: 'featured', label: 'Featured' },
  { id: 'live-demo', label: 'Live Demo' },
  { id: 'how-it-works', label: 'Workflow' },
  { id: 'features', label: 'Features' },
  { id: 'start-exploring', label: 'Explore' },
];

export function HomePage() {
  return (
    <div>
      <SectionRail sections={HOME_SECTIONS} />

      {/* Hero */}
      <section id="hero" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-[#1A3310]/45 blur-[130px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-32 top-32 h-[24rem] w-[24rem] rounded-full bg-[#65A30D]/15 blur-[130px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#101210]/80 px-3 py-1.5 font-mono text-[11px] font-bold text-[#F5F7F5] backdrop-blur-md">
              <Sparkles size={13} className="text-[#D4FF2B]" aria-hidden="true" />
              Interactive algorithm lessons
              <span className="rounded-full bg-[#D4FF2B] px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase tracking-wide text-[#060706]">
                New
              </span>
            </span>

            <h1 className="display-heading mt-5 text-4xl font-extrabold leading-[1.04] text-[#F5F7F5] sm:text-5xl xl:text-[3.75rem]">
              Learn code by
              <br />
              <span className="font-editorial-italic text-[1.12em]">watching it think.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#9AA39A] sm:text-lg">
              CodeLearn breaks algorithms into plain-English steps, real code in your favourite
              language, and animations you can pause, rewind, and replay — so the idea finally
              clicks.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <MagneticLink
                to="/explore"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D4FF2B] px-6 text-sm font-bold text-[#060706] shadow-[0_0_32px_rgba(212,255,43,0.25)] transition-colors hover:bg-[#E2FF66]"
              >
                Explore the library
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
              </MagneticLink>
              <Link
                to="/algorithms/bubble-sort"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#101210]/75 px-5 text-sm font-bold text-[#F5F7F5] backdrop-blur-md transition hover:border-[#D4FF2B]/40 hover:text-[#D4FF2B]"
              >
                <PlayCircle size={17} className="text-[#D4FF2B]" aria-hidden="true" />
                Try Bubble Sort
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs font-semibold text-[#687068]">
              <li className="inline-flex items-center gap-1.5 text-[#9AA39A]">
                <CheckCircle2 size={14} className="text-[#D4FF2B]" aria-hidden="true" /> Free to use
              </li>
              <li className="inline-flex items-center gap-1.5 text-[#9AA39A]">
                <CheckCircle2 size={14} className="text-[#D4FF2B]" aria-hidden="true" /> No signup
              </li>
              <li className="inline-flex items-center gap-1.5 text-[#9AA39A]">
                <CheckCircle2 size={14} className="text-[#D4FF2B]" aria-hidden="true" /> Beginner-first
              </li>
            </ul>

            <dl className="mt-8 grid max-w-lg grid-cols-3 divide-x divide-white/[0.08]">
              <div className="flex items-center gap-3 pr-4">
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
                    Lessons
                  </dt>
                  <dd className="mt-1 font-mono text-2xl font-extrabold text-[#F5F7F5]">
                    {ALGORITHMS.length}
                  </dd>
                </div>
                <TelemetryRadialGauge percent={86} size={32} />
              </div>
              <div className="px-4">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
                  Code examples
                </dt>
                <dd className="mt-1 font-mono text-2xl font-extrabold text-[#F5F7F5]">
                  {TOTAL_EXAMPLES}
                </dd>
              </div>
              <div className="pl-4">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
                  Languages
                </dt>
                <dd className="mt-1 font-mono text-2xl font-extrabold text-[#D4FF2B]">
                  {LANGUAGES.length}
                </dd>
              </div>
            </dl>
          </div>

          {/* Hero editor preview */}
          <div
            className="relative mx-auto w-full min-w-0 max-w-lg animate-fade-up lg:mx-0 lg:pl-16"
            style={{ animationDelay: '120ms' }}
          >
            <div className="relative">
              <div
                className="pointer-events-none absolute -inset-5 rounded-[2.2rem] bg-gradient-to-tr from-[#D4FF2B]/15 via-[#65A30D]/10 to-[#1A3310]/25 blur-2xl"
                aria-hidden="true"
              />
              <SpotlightCard className="relative overflow-hidden rounded-3xl shadow-2xl shadow-black/60">
                <div className="flex items-center gap-3 border-b border-white/[0.08] bg-white/[0.02] px-4 py-3">
                  <div className="flex gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D4FF2B]" />
                  </div>
                  <div className="flex flex-1 items-center gap-2 font-mono text-[11px] font-semibold text-[#9AA39A]">
                    <Code2 size={13} className="text-[#D4FF2B]" aria-hidden="true" />
                    bubble_sort.py
                  </div>
                  <span className="rounded-md border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#D4FF2B]">
                    O(n²)
                  </span>
                </div>

                <div className="scrollbar-thin overflow-x-auto bg-[#080908] px-4 py-3">
                  <pre className="font-mono text-[10.5px] leading-[1.65] sm:text-[11.5px]">
                    <code>
                      {HERO_LINES.map((tokens, lineIndex) => (
                        <div key={lineIndex} className="flex">
                          <span className="w-6 shrink-0 select-none pr-2 text-right text-[#687068]">
                            {lineIndex + 1}
                          </span>
                          <span className="whitespace-pre">
                            {tokens.map((token, tokenIndex) => (
                              <span key={tokenIndex} className={TOKEN_CLASS[token.type]}>
                                {token.text}
                              </span>
                            ))}
                          </span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>

                <div className="px-5 pb-5 pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9AA39A]">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D4FF2B] opacity-75" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#D4FF2B]" />
                      </span>
                      Live trace
                      <TelemetryWaveform />
                    </span>
                    <Link
                      to="/algorithms/bubble-sort"
                      className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#D4FF2B] hover:text-[#E2FF66]"
                    >
                      Open lesson <ArrowRight size={11} aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="flex h-24 items-end gap-1.5 sm:h-28">
                    {HERO_BARS.map((value, index) => {
                      const isCompare = index === 0 || index === 1;
                      const isSorted = index === HERO_BARS.length - 1;
                      return (
                        <div
                          key={index}
                          className="flex h-full flex-1 flex-col items-center justify-end gap-0.5"
                        >
                          <span
                            className={`font-mono text-[9px] font-bold ${
                              isCompare ? 'text-[#D4FF2B]' : 'text-[#687068]'
                            }`}
                          >
                            {value}
                          </span>
                          <div
                            className={`w-full rounded-t bg-gradient-to-t transition-all ${
                              isCompare
                                ? 'animate-pulse-soft from-[#65A30D] to-[#D4FF2B] shadow-[0_0_18px_rgba(212,255,43,0.3)]'
                                : isSorted
                                  ? 'from-[#1A3310] to-[#65A30D]'
                                  : 'from-white/10 to-white/25'
                            }`}
                            style={{ height: `${(value / 8) * 100}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-[10px] font-medium text-[#9AA39A]">
                    <span className="font-bold text-[#D4FF2B]">Comparing 5 and 1</span> — out of
                    order, so the animation swaps them and moves on.
                  </p>
                </div>
              </SpotlightCard>

              <div className="obsidian-glass absolute -left-24 top-40 z-20 hidden max-w-[190px] items-start gap-2.5 rounded-2xl p-3 shadow-2xl shadow-black/60 lg:flex">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#D4FF2B]/15 text-[#D4FF2B]">
                  <Gauge size={14} />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-extrabold text-[#F5F7F5]">
                    O(n²) explained
                  </p>
                  <p className="mt-0.5 text-[9px] leading-snug text-[#9AA39A]">
                    No maths degree needed.
                  </p>
                </div>
              </div>

              <div className="obsidian-glass absolute -bottom-5 -right-3 z-20 hidden items-center gap-2.5 rounded-2xl p-3 shadow-2xl shadow-black/60 md:flex">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#D4FF2B]/15 text-[#D4FF2B]">
                  <CheckCircle2 size={14} />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-extrabold text-[#F5F7F5]">
                    12 code examples
                  </p>
                  <p className="font-mono text-[9px] text-[#687068]">across 7 languages</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Language strip */}
      <RevealBlock>
        <section
          id="languages"
          className="border-y border-white/[0.08] bg-[#101210]/45 py-10 backdrop-blur-md"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                  One idea, many languages
                </p>
                <h2 className="display-heading mt-1 text-lg font-bold text-[#F5F7F5]">
                  Learn the algorithm once.{' '}
                  <span className="font-editorial-italic text-[1.12em]">
                    Read it in the language you use.
                  </span>
                </h2>
              </div>
              <p className="font-mono text-xs font-medium text-[#687068]">
                Full code in <span className="font-bold text-[#F5F7F5]">7 languages</span> today · 20
                mapped on the roadmap
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {LANGUAGES.map((language) => (
                <span
                  key={language.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
                    language.status === 'core'
                      ? 'border-white/[0.08] bg-[#101210]/80 text-[#F5F7F5] hover:border-[#D4FF2B]/35'
                      : 'border-dashed border-white/[0.08] bg-white/[0.02] text-[#687068]'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: language.color }}
                    aria-hidden="true"
                  />
                  {language.name}
                  {language.status === 'coming-soon' && (
                    <span className="text-[8px] font-bold uppercase tracking-wide opacity-70">
                      soon
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </section>
      </RevealBlock>

      {/* Featured */}
      <section id="featured" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                Start here
              </p>
              <h2 className="display-heading mt-2 text-2xl font-extrabold text-[#F5F7F5] sm:text-3xl">
                Three lessons that make{' '}
                <span className="font-editorial-italic text-[1.1em]">algorithms click</span>
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#9AA39A]">
                Each one includes the intuition, the steps, complexity, real code, and a visual trace
                you can control.
              </p>
            </div>
            <Link
              to="/explore"
              className="group inline-flex shrink-0 items-center gap-2 font-mono text-sm font-bold text-[#D4FF2B] transition hover:text-[#E2FF66]"
            >
              Browse all {ALGORITHMS.length} lessons
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </RevealBlock>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURED_ALGORITHMS.map((algorithm, index) => (
            <RevealBlock key={algorithm.id} delay={index * 70}>
              <AlgorithmCard algorithm={algorithm} />
            </RevealBlock>
          ))}
        </div>
      </section>

      {/* Live demo */}
      <RevealBlock>
        <section
          id="live-demo"
          className="relative overflow-hidden border-y border-white/[0.08] bg-[#101210]/45 py-16 backdrop-blur-md lg:py-20"
        >
          <div
            className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-[#1A3310]/50 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#D4FF2B]">
                <PlayCircle size={13} aria-hidden="true" /> Interactive demo
              </span>
              <h2 className="display-heading mt-4 text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
                Press play.
                <br />
                <span className="font-editorial-italic text-[1.1em]">
                  Watch the algorithm explain itself.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#9AA39A] sm:text-base">
                Every step is narrated in plain English while the bars, pointers, stack frames, or
                graph nodes update in sync. Rewind when you get lost. Slow it down to 0.5×. There is
                no penalty for replaying.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  'The exact comparison or move is highlighted',
                  'Every step comes with a one-sentence explanation',
                  'Scrub, step, pause, and change speed freely',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[#F5F7F5]">
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 shrink-0 text-[#D4FF2B]"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/algorithms/bubble-sort"
                className="group mt-7 inline-flex items-center gap-2 font-mono text-sm font-bold text-[#D4FF2B] transition hover:text-[#E2FF66]"
              >
                Open the full Bubble Sort lesson
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <SpotlightCard className="overflow-hidden rounded-3xl shadow-2xl shadow-black/60">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
                <div>
                  <p className="text-xs font-extrabold text-[#F5F7F5]">Bubble Sort</p>
                  <p className="font-mono text-[10px] font-medium text-[#687068]">
                    Sorting · input [5, 1, 4, 2, 8]
                  </p>
                </div>
                <span className="rounded-md border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2 py-1 font-mono text-[9px] font-bold text-[#D4FF2B]">
                  O(n²)
                </span>
              </div>
              <StepPlayer
                steps={DEMO_STEPS}
                label="Bubble sort demo"
                render={(step) => <BarsScene step={step} />}
              />
            </SpotlightCard>
          </div>
        </section>
      </RevealBlock>

      {/* How it works */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <RevealBlock>
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
              How CodeLearn works
            </p>
            <h2 className="display-heading mt-2 text-2xl font-extrabold text-[#F5F7F5] sm:text-3xl">
              Understand first. Code second.{' '}
              <span className="font-editorial-italic text-[1.1em]">Visualise third.</span>
            </h2>
            <p className="mt-2 text-sm text-[#9AA39A]">
              A repeatable loop that turns “I sort of get it” into “I could explain this to a
              friend.”
            </p>
          </div>
        </RevealBlock>

        <div className="relative mt-10">
          <div
            className="pointer-events-none absolute left-1/6 right-1/6 top-12 hidden md:grid md:grid-cols-2 md:gap-8"
            aria-hidden="true"
          >
            <TelemetryPulseLine />
            <TelemetryPulseLine />
          </div>

          <div className="relative grid gap-5 md:grid-cols-3">
            {[
              {
                icon: MousePointerClick,
                number: '01',
                percent: 33,
                title: 'Pick a concept',
                copy: 'Choose a topic and a difficulty. Filter by the language whose code you want to read.',
              },
              {
                icon: BookOpen,
                number: '02',
                percent: 66,
                title: 'Read the idea',
                copy: 'Get the real-world analogy, the numbered algorithm, complexity, use cases, and an annotated code walkthrough.',
              },
              {
                icon: PlayCircle,
                number: '03',
                percent: 100,
                title: 'Watch it run',
                copy: 'Play the visualiser, pause at the confusing part, and line it up with the code and the steps.',
              },
            ].map((item, index) => (
              <RevealBlock key={item.number} delay={index * 80}>
                <SpotlightCard className="relative h-full rounded-2xl p-6 shadow-lg shadow-black/40">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-[#D4FF2B]/25 bg-[#D4FF2B]/10 text-[#D4FF2B]">
                      <item.icon size={20} aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#687068]">
                        {item.number}
                      </span>
                      <TelemetryRadialGauge percent={item.percent} size={28} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#F5F7F5]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9AA39A]">{item.copy}</p>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-white/[0.08] bg-[#101210]/40 py-16 backdrop-blur-md lg:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                  Why learners stay
                </p>
                <h2 className="display-heading mt-2 text-2xl font-extrabold text-[#F5F7F5] sm:text-3xl">
                  Everything a beginner needs,{' '}
                  <span className="font-editorial-italic text-[1.1em]">in one calm place.</span>
                </h2>
              </div>
              <TelemetryWaveform className="hidden sm:block" />
            </div>
          </RevealBlock>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <RevealBlock key={feature.title} delay={(index % 3) * 65}>
                <SpotlightCard className="group h-full rounded-2xl p-5 shadow-lg shadow-black/40">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#9AA39A] transition group-hover:border-[#D4FF2B]/35 group-hover:bg-[#D4FF2B]/10 group-hover:text-[#D4FF2B]">
                    <feature.icon size={17} aria-hidden="true" />
                  </span>
                  <h3 className="mt-3.5 text-sm font-bold text-[#F5F7F5]">{feature.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9AA39A]">{feature.copy}</p>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* High-Contrast Acid-Lime Finale CTA */}
      <RevealBlock>
        <section
          id="start-exploring"
          className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="relative overflow-hidden rounded-3xl bg-[#D4FF2B] px-6 py-12 text-center text-[#060706] shadow-[0_0_64px_rgba(212,255,43,0.18)] sm:px-12 lg:py-16">
            <div className="relative">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#060706]/75">
                Your next “aha” moment
              </p>
              <h2 className="display-heading mx-auto mt-3 max-w-2xl text-3xl font-extrabold text-[#060706] sm:text-4xl">
                Stop memorising.{' '}
                <span className="font-editorial-italic text-[1.12em] text-[#1A3310]">
                  Start seeing how code moves.
                </span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-[#060706]/80">
                Pick your language, choose an algorithm, and let the animation do the explaining.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <MagneticLink
                  to="/explore"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#060706] px-7 text-sm font-bold text-[#F5F7F5] shadow-lg transition hover:bg-[#101210]"
                >
                  Start exploring
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
                </MagneticLink>
                <Link
                  to="/about"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-[#060706]/25 bg-[#060706]/[0.06] px-7 text-sm font-bold text-[#060706] transition hover:bg-[#060706]/12"
                >
                  Why CodeLearn?
                </Link>
              </div>
            </div>
          </div>
        </section>
      </RevealBlock>
    </div>
  );
}
