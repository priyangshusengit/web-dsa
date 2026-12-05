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
import { BarsScene } from '../components/visualizer/BarsScene';
import { StepPlayer } from '../components/visualizer/StepPlayer';
import { ALGORITHMS, FEATURED_ALGORITHMS } from '../data/algorithms';
import { LANGUAGES } from '../data/languages';
import { bubbleSortSteps } from '../lib/visualizers';
import { highlightCode } from '../lib/highlight';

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

export function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-indigo-400/20 blur-[110px] dark:bg-indigo-600/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-32 top-32 h-[24rem] w-[24rem] rounded-full bg-fuchsia-400/20 blur-[110px] dark:bg-fuchsia-600/10"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-indigo-700 shadow-sm backdrop-blur dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300">
              <Sparkles size={13} aria-hidden="true" />
              Interactive algorithm lessons
              <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
                New
              </span>
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.06] tracking-tight text-slate-900 sm:text-5xl xl:text-[3.6rem] dark:text-white">
              Learn code by
              <br />
              <span className="text-gradient">watching it think.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
              CodeLearn breaks algorithms into plain-English steps, real code in your favourite
              language, and animations you can pause, rewind, and replay — so the idea finally
              clicks.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/explore"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500"
              >
                Explore the library
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/algorithms/bubble-sort"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-white/10"
              >
                <PlayCircle size={17} className="text-indigo-500" aria-hidden="true" />
                Try Bubble Sort
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-500" aria-hidden="true" /> Free to use
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-500" aria-hidden="true" /> No signup
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-500" aria-hidden="true" /> Beginner-first
              </li>
            </ul>

            <dl className="mt-8 grid max-w-lg grid-cols-3 divide-x divide-slate-200 dark:divide-white/10">
              <div className="pr-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  Lessons
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {ALGORITHMS.length}
                </dd>
              </div>
              <div className="px-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  Code examples
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {TOTAL_EXAMPLES}
                </dd>
              </div>
              <div className="pl-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  Languages
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {LANGUAGES.length}
                </dd>
              </div>
            </dl>
          </div>

          {/* Hero editor preview */}
          <div className="relative mx-auto w-full max-w-lg animate-fade-up lg:mx-0" style={{ animationDelay: '120ms' }}>
            <div
              className="absolute -inset-5 rounded-[2.2rem] bg-gradient-to-tr from-indigo-500/20 via-violet-500/10 to-fuchsia-500/20 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#0a101c]">
              <div className="flex items-center gap-3 border-b border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="flex flex-1 items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Code2 size={13} aria-hidden="true" />
                  bubble_sort.py
                </div>
                <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                  O(n²)
                </span>
              </div>

              <div className="scrollbar-thin overflow-x-auto bg-[#0b1220] px-4 py-3">
                <pre className="font-mono text-[10.5px] leading-[1.65] sm:text-[11.5px]">
                  <code>
                    {HERO_LINES.map((tokens, lineIndex) => (
                      <div key={lineIndex} className="flex">
                        <span className="w-6 shrink-0 select-none pr-2 text-right text-slate-600">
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
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </span>
                    Live trace
                  </span>
                  <Link
                    to="/algorithms/bubble-sort"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
                  >
                    Open lesson <ArrowRight size={11} aria-hidden="true" />
                  </Link>
                </div>

                <div className="flex h-24 items-end gap-1.5 sm:h-28">
                  {HERO_BARS.map((value, index) => {
                    const isCompare = index === 0 || index === 1;
                    const isSorted = index === HERO_BARS.length - 1;
                    return (
                      <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-0.5">
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500">
                          {value}
                        </span>
                        <div
                          className={`w-full rounded-t bg-gradient-to-t transition-all ${
                            isCompare
                              ? 'animate-pulse-soft from-amber-500 to-yellow-300'
                              : isSorted
                                ? 'from-emerald-600 to-teal-400'
                                : 'from-indigo-600 to-violet-400'
                          }`}
                          style={{ height: `${(value / 8) * 100}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[10px] font-medium text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  <span className="font-bold text-amber-600 dark:text-amber-300">Comparing 5 and 1</span>{' '}
                  — out of order, so the animation swaps them and moves on.
                </p>
              </div>
            </div>

            <div className="absolute -left-5 top-24 hidden max-w-[190px] items-start gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10 md:flex dark:border-white/10 dark:bg-[#0d1422]">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300">
                <Gauge size={14} />
              </span>
              <div>
                <p className="text-[10px] font-extrabold text-slate-800 dark:text-slate-100">
                  O(n²) explained
                </p>
                <p className="mt-0.5 text-[9px] leading-snug text-slate-500 dark:text-slate-400">
                  No maths degree needed.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-3 hidden items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10 md:flex dark:border-white/10 dark:bg-[#0d1422]">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300">
                <CheckCircle2 size={14} />
              </span>
              <div>
                <p className="text-[10px] font-extrabold text-slate-800 dark:text-slate-100">
                  12 code examples
                </p>
                <p className="text-[9px] text-slate-500 dark:text-slate-400">across 7 languages</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Language strip */}
      <section className="border-y border-slate-200 bg-white/70 py-10 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
                One idea, many languages
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                Learn the algorithm once. Read it in the language you use.
              </h2>
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Full code in{' '}
              <span className="font-bold text-slate-700 dark:text-slate-200">7 languages</span> today
              · 20 mapped on the roadmap
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {LANGUAGES.map((language) => (
              <span
                key={language.id}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  language.status === 'core'
                    ? 'border-slate-200 bg-white text-slate-700 shadow-sm hover:border-indigo-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                    : 'border-dashed border-slate-200 bg-slate-50/60 text-slate-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: language.color }}
                  aria-hidden="true"
                />
                {language.name}
                {language.status === 'coming-soon' && (
                  <span className="text-[8px] font-bold uppercase tracking-wide opacity-70">soon</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
              Start here
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Three lessons that make algorithms click
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
              Each one includes the intuition, the steps, complexity, real code, and a visual trace
              you can control.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-300"
          >
            Browse all {ALGORITHMS.length} lessons <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURED_ALGORITHMS.map((algorithm) => (
            <AlgorithmCard key={algorithm.id} algorithm={algorithm} />
          ))}
        </div>
      </section>

      {/* Live demo */}
      <section className="relative overflow-hidden border-y border-slate-200 bg-slate-100/60 py-16 dark:border-white/10 dark:bg-white/[0.02] lg:py-20">
        <div
          className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/10"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600 shadow-sm ring-1 ring-slate-200/70 dark:bg-white/5 dark:text-indigo-300 dark:ring-white/10">
              <PlayCircle size={13} aria-hidden="true" /> Interactive demo
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Press play.
              <br />
              Watch the algorithm explain itself.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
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
                <li key={item} className="flex items-start gap-2.5 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to="/algorithms/bubble-sort"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-300"
            >
              Open the full Bubble Sort lesson
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#0a101c]">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">Bubble Sort</p>
                <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                  Sorting · input [5, 1, 4, 2, 8]
                </p>
              </div>
              <span className="rounded-md bg-indigo-100 px-2 py-1 text-[9px] font-bold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                O(n²)
              </span>
            </div>
            <StepPlayer
              steps={DEMO_STEPS}
              label="Bubble sort demo"
              render={(step) => <BarsScene step={step} />}
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
            How CodeLearn works
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Understand first. Code second. Visualise third.
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            A repeatable loop that turns “I sort of get it” into “I could explain this to a friend.”
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: MousePointerClick,
              number: '01',
              title: 'Pick a concept',
              copy: 'Choose a topic and a difficulty. Filter by the language whose code you want to read.',
            },
            {
              icon: BookOpen,
              number: '02',
              title: 'Read the idea',
              copy: 'Get the real-world analogy, the numbered algorithm, complexity, use cases, and an annotated code walkthrough.',
            },
            {
              icon: PlayCircle,
              number: '03',
              title: 'Watch it run',
              copy: 'Play the visualiser, pause at the confusing part, and line it up with the code and the steps.',
            },
          ].map((item) => (
            <div
              key={item.number}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03]"
            >
              <span className="absolute right-5 top-5 font-mono text-xs font-bold text-slate-300 dark:text-slate-600">
                {item.number}
              </span>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
                <item.icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {item.copy}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-200 bg-white/60 py-16 dark:border-white/10 dark:bg-white/[0.015] lg:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
              Why learners stay
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Everything a beginner needs, in one calm place.
            </h2>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/30"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-white/5 dark:text-slate-300 dark:group-hover:bg-indigo-400/10 dark:group-hover:text-indigo-300">
                  <feature.icon size={17} aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {feature.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center shadow-2xl shadow-slate-900/20 sm:px-12 lg:py-16 dark:bg-[#0b1220]">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 30%, rgba(99,102,241,0.35), transparent 45%), radial-gradient(circle at 80% 70%, rgba(217,70,239,0.25), transparent 45%)',
            }}
            aria-hidden="true"
          />
          <div className="relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">
              Your next “aha” moment
            </p>
            <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Stop memorising. Start seeing how code moves.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
              Pick your language, choose an algorithm, and let the animation do the explaining.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/explore"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-slate-100"
              >
                Start exploring
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/about"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Why CodeLearn?
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
