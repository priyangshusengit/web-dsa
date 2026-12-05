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
import {
  MagneticLink,
  RevealBlock,
  SpotlightCard,
} from '../components/motion/ObsidianPrimitives';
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
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#060706]/60 backdrop-blur-md">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#1A3310]/45 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-3 py-1.5 font-mono text-[11px] font-bold text-[#D4FF2B]">
              <Heart size={13} aria-hidden="true" /> Our mission
            </span>
            <h1 className="display-heading mt-5 text-4xl font-extrabold text-[#F5F7F5] sm:text-5xl">
              We teach the{' '}
              <span className="font-editorial-italic text-[1.12em]">thinking</span>, not just the
              syntax.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#9AA39A]">
              CodeLearn exists for the moment a beginner thinks, “I can see it now.” We pair
              plain-English explanations with real code and controllable animations, so algorithms
              stop feeling like magic and start feeling like logic.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <MagneticLink
                to="/explore"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D4FF2B] px-5 text-sm font-bold text-[#060706] shadow-[0_0_24px_rgba(212,255,43,0.22)] transition hover:bg-[#E2FF66]"
              >
                Explore the lessons
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </MagneticLink>
              <Link
                to="/contact"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#101210]/80 px-5 text-sm font-bold text-[#F5F7F5] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B]"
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
              <SpotlightCard key={stat.label} className="rounded-2xl p-4">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#687068]">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-mono text-3xl font-extrabold text-[#D4FF2B]">
                  {stat.value}
                </dd>
              </SpotlightCard>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-2">
          <RevealBlock>
            <SpotlightCard className="h-full rounded-3xl p-6 shadow-lg shadow-black/40 sm:p-8">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-rose-400/25 bg-rose-400/10 text-rose-300">
                <Users size={19} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-[#F5F7F5]">
                The problem we kept seeing
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA39A]">
                Beginners are often handed working code and told to trust it. The syntax compiles, the
                tests pass, but the reasoning stays invisible. When a bug appears, there is no mental
                model to debug against.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA39A]">
                Most resources also assume a language or a level. A Python learner drowns in Java
                syntax; a complete beginner drowns in jargon. We wanted one place that adapts to the
                learner instead.
              </p>
            </SpotlightCard>
          </RevealBlock>

          <RevealBlock delay={70}>
            <SpotlightCard className="h-full rounded-3xl p-6 shadow-lg shadow-black/40 sm:p-8">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]">
                <BookOpen size={19} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-[#F5F7F5]">
                The approach we landed on
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA39A]">
                Every lesson explains the idea three ways: a real-world analogy, a numbered algorithm,
                and an animation that updates in sync with a narration. Then it shows the code in the
                language you choose and annotates the important lines.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA39A]">
                Complexity is translated into plain-English consequences. Use cases connect the
                concept to real software. Nothing is locked behind a signup.
              </p>
            </SpotlightCard>
          </RevealBlock>
        </div>
      </section>

      <section className="border-y border-white/[0.08] bg-[#101210]/40 py-16 backdrop-blur-md">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                What we believe
              </p>
              <h2 className="display-heading mt-2 text-2xl font-extrabold text-[#F5F7F5] sm:text-3xl">
                Four principles{' '}
                <span className="font-editorial-italic text-[1.1em]">behind every page.</span>
              </h2>
            </div>
          </RevealBlock>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((principle, index) => (
              <RevealBlock key={principle.title} delay={index * 60}>
                <SpotlightCard className="h-full rounded-2xl p-5 shadow-lg shadow-black/40">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]">
                    <principle.icon size={17} aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-[#F5F7F5]">
                    {principle.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9AA39A]">
                    {principle.copy}
                  </p>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      <section id="roadmap" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                Language roadmap
              </p>
              <h2 className="display-heading mt-2 text-2xl font-extrabold text-[#F5F7F5] sm:text-3xl">
                Twenty languages mapped. Seven with full code today.
              </h2>
              <p className="mt-2 text-sm text-[#9AA39A]">
                We add languages in order of learner demand. Every algorithm already has a pseudocode
                version, so the idea is never blocked by syntax.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold text-[#D4FF2B] hover:text-[#E2FF66]"
            >
              Request a language <ArrowRight size={13} />
            </Link>
          </div>
        </RevealBlock>

        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          <RevealBlock>
            <SpotlightCard className="h-full rounded-2xl border-[#65A30D]/40 bg-[#1A3310]/25 p-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                <CheckCircle2 size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                Available now
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {core.map((language) => (
                  <span
                    key={language.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210]/90 px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#F5F7F5]"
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
              <p className="mt-4 text-xs leading-relaxed text-[#9AA39A]">
                Full, runnable examples with line notes for every available algorithm.
              </p>
            </SpotlightCard>
          </RevealBlock>

          <RevealBlock delay={70}>
            <div className="obsidian-glass h-full rounded-2xl border-dashed p-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                <Sparkles size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                On the roadmap
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {upcoming.map((language) => (
                  <span
                    key={language.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#9AA39A]"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full opacity-70"
                      style={{ backgroundColor: language.color }}
                      aria-hidden="true"
                    />
                    {language.name}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#687068]">
                C, C#, Rust, PHP, Ruby, Swift, Kotlin, Dart, Scala, Perl, R, MATLAB, SQL and Haskell.
              </p>
            </div>
          </RevealBlock>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <RevealBlock>
            <div className="text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                Questions
              </p>
              <h2 className="display-heading mt-2 text-2xl font-extrabold text-[#F5F7F5] sm:text-3xl">
                A few things learners ask
              </h2>
            </div>
          </RevealBlock>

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
                className="obsidian-glass group rounded-2xl p-5"
              >
                <summary className="cursor-pointer list-none text-sm font-bold text-[#F5F7F5] marker:hidden">
                  <span className="flex items-center justify-between gap-3">
                    {item.q}
                    <span className="font-mono text-lg font-normal text-[#D4FF2B] transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#9AA39A]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <RevealBlock>
        <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#D4FF2B] p-8 text-center text-[#060706] shadow-[0_0_64px_rgba(212,255,43,0.18)] sm:p-12">
            <Code2 size={28} className="mx-auto text-[#060706]" aria-hidden="true" />
            <h2 className="display-heading mx-auto mt-3 max-w-xl text-2xl font-extrabold text-[#060706] sm:text-3xl">
              Ready to see an algorithm move?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm font-medium text-[#060706]/80">
              Start with a beginner-friendly lesson and follow the steps at your own speed.
            </p>
            <MagneticLink
              to="/explore"
              className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#060706] px-6 text-sm font-bold text-[#F5F7F5] transition hover:bg-[#101210]"
            >
              Browse the library
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </MagneticLink>
          </div>
        </section>
      </RevealBlock>
    </div>
  );
}
