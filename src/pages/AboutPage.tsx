import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Eye,
  Globe2,
  Heart,
  Lightbulb,
  MousePointerClick,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ALGORITHMS } from '../data/algorithms';
import { LANGUAGES } from '../data/languages';

const TOTAL_EXAMPLES = ALGORITHMS.reduce(
  (total, algorithm) => total + Object.keys(algorithm.implementations).length,
  0,
);

const PRINCIPLES = [
  {
    icon: Lightbulb,
    title: 'Clarity over cleverness',
    copy: 'If a sentence needs a second read, we rewrite it. The goal is understanding, not sounding impressive.',
  },
  {
    icon: MousePointerClick,
    title: 'One concept at a time',
    copy: 'Every lesson isolates a single idea, then shows how the code, the steps, and the animation line up.',
  },
  {
    icon: Eye,
    title: 'See it before you memorise it',
    copy: 'A visual trace turns abstract index arithmetic into something you can watch, pause, and replay.',
  },
  {
    icon: Globe2,
    title: 'Language is a lens',
    copy: 'The algorithm is the same everywhere. Reading it in a familiar language removes the syntax barrier.',
  },
];

export function AboutPage() {
  const core = LANGUAGES.filter((language) => language.status === 'core');
  const upcoming = LANGUAGES.filter((language) => language.status === 'coming-soon');

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 bg-white/60 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-600/10"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-indigo-700 shadow-sm dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300">
              <Heart size={13} aria-hidden="true" /> Our mission
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              We teach the <span className="text-gradient">thinking</span>, not just the syntax.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
              CodeLearn exists for the moment a beginner thinks, “I can see it now.” We pair
              plain-English explanations with real code and controllable animations, so algorithms
              stop feeling like magic and start feeling like logic.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/explore"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                Explore the lessons
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20"
              >
                Talk to us
              </Link>
            </div>
          </div>

          <dl className="mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { value: ALGORITHMS.length, label: 'visual lessons' },
              { value: TOTAL_EXAMPLES, label: 'code examples' },
              { value: LANGUAGES.length, label: 'languages mapped' },
              { value: core.length, label: 'with full code' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]"
              >
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-2">
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-8">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300">
              <Users size={19} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
              The problem we kept seeing
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Beginners are often handed working code and told to trust it. The syntax compiles, the
              tests pass, but the reasoning stays invisible. When a bug appears, there is no mental
              model to debug against.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Most resources also assume a language or a level. A Python learner drowns in Java
              syntax; a complete beginner drowns in jargon. We wanted one place that adapts to the
              learner instead.
            </p>
          </article>

          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-8">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300">
              <BookOpen size={19} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
              The approach we landed on
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every lesson explains the idea three ways: a real-world analogy, a numbered algorithm,
              and an animation that updates in sync with a narration. Then it shows the code in the
              language you choose and annotates the important lines.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Complexity is translated into plain-English consequences. Use cases connect the
              concept to real software. Nothing is locked behind a signup.
            </p>
          </article>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white/60 py-16 dark:border-white/10 dark:bg-white/[0.015]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
              What we believe
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Four principles behind every page.
            </h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((principle) => (
              <div
                key={principle.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
                  <principle.icon size={17} aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {principle.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {principle.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="roadmap" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
              Language roadmap
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Twenty languages mapped. Seven with full code today.
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              We add languages in order of learner demand. Every algorithm already has a pseudocode
              version, so the idea is never blocked by syntax.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
          >
            Request a language <ArrowRight size={13} />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-5 dark:border-emerald-400/20 dark:bg-emerald-400/5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <CheckCircle2 size={16} className="text-emerald-500" aria-hidden="true" />
              Available now
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {core.map((language) => (
                <span
                  key={language.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: language.color }}
                    aria-hidden="true"
                  />
                  {language.name}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Full, runnable examples with line notes for every available algorithm.
            </p>
          </div>

          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-5 dark:border-white/15 dark:bg-white/[0.02]">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <Sparkles size={16} className="text-indigo-500" aria-hidden="true" />
              On the roadmap
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {upcoming.map((language) => (
                <span
                  key={language.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full opacity-60"
                    style={{ backgroundColor: language.color }}
                    aria-hidden="true"
                  />
                  {language.name}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              C, C#, Rust, PHP, Ruby, Swift, Kotlin, Dart, Scala, Perl, R, MATLAB, SQL and Haskell.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
              Questions
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              A few things learners ask
            </h2>
          </div>

          <div className="mt-7 space-y-3">
            {[
              {
                q: 'Is CodeLearn free?',
                a: 'The current library is free to read and use. No account is needed to explore a lesson, switch languages, or use the visualiser.',
              },
              {
                q: 'Do I need to know a programming language first?',
                a: 'No. Every lesson starts with the idea in plain English. If you are completely new, start with Bubble Sort or Linear Search and follow the animation slowly.',
              },
              {
                q: 'Why do only some languages have full code right now?',
                a: 'Writing accurate, idiomatic code for every language takes care. We ship fewer languages properly rather than many badly. The other languages are mapped and visible in the roadmap.',
              },
              {
                q: 'How does the animation work?',
                a: 'Each visualiser is generated from the same inputs as the algorithm. It records every comparison, swap, stack push, or graph step so the animation and the explanation stay in sync.',
              },
            ].map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]"
              >
                <summary className="cursor-pointer list-none text-sm font-bold text-slate-900 marker:hidden dark:text-white">
                  <span className="flex items-center justify-between gap-3">
                    {item.q}
                    <span className="text-lg font-normal text-slate-400 transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50 via-violet-50 to-fuchsia-50 p-8 text-center dark:border-indigo-400/20 dark:from-indigo-500/10 dark:via-violet-500/10 dark:to-fuchsia-500/10 sm:p-12">
          <Code2 size={28} className="mx-auto text-indigo-500" aria-hidden="true" />
          <h2 className="mx-auto mt-3 max-w-xl text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Ready to see an algorithm move?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Start with a beginner-friendly lesson and follow the steps at your own speed.
          </p>
          <Link
            to="/explore"
            className="group mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Browse the library
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
