import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  Gauge,
  HardDrive,
  Languages,
  Lightbulb,
  ListOrdered,
  PlayCircle,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlgorithmCard } from '../components/AlgorithmCard';
import { CATEGORY_STYLES, CategoryIcon } from '../components/CategoryIcon';
import { CodeBlock } from '../components/CodeBlock';
import { CodeCoachPanel } from '../components/CodeCoachPanel';
import {
  MagneticAnchor,
  RevealBlock,
  SpotlightCard,
  TelemetryRadialGauge,
} from '../components/motion/ObsidianPrimitives';
import { AlgorithmVisualizer } from '../components/visualizer/AlgorithmVisualizer';
import { useLanguage } from '../context/LanguageContext';
import { getLanguage } from '../data/languages';
import type { LanguageId } from '../data/types';
import {
  getAlgorithm,
  hasImplementation,
  relatedAlgorithms,
  supportedLanguages,
} from '../lib/algorithms';
import { NotFoundPage } from './NotFoundPage';

const DIFFICULTY_STYLES = {
  Beginner: 'border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]',
  Intermediate: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Advanced: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
};

export function AlgorithmPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const compilerState = location.state as
    | { fromCompiler?: boolean; code?: string; language?: LanguageId }
    | null;
  const algorithm = id ? getAlgorithm(id) : undefined;
  const { language, setLanguage } = useLanguage();
  const [tab, setTab] = useState<'code' | 'pseudocode'>('code');

  useEffect(() => {
    setTab('code');
  }, [id]);

  if (!algorithm) {
    return <NotFoundPage />;
  }

  const supported = supportedLanguages(algorithm);
  const isSupported = hasImplementation(algorithm, language);
  const activeLanguageId: LanguageId = isSupported ? language : supported[0]?.id ?? 'python';
  const activeLanguage = getLanguage(activeLanguageId);
  const selectedLanguage = getLanguage(language);
  const category = CATEGORY_STYLES[algorithm.category];
  const related = relatedAlgorithms(algorithm);
  const implementation = algorithm.implementations[activeLanguageId];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#060706]/60 backdrop-blur-md">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#D4FF2B]/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#687068]">
            <Link to="/explore" className="transition hover:text-[#D4FF2B]">
              Library
            </Link>
            <ChevronRight size={12} aria-hidden="true" />
            <Link
              to={`/explore?category=${algorithm.category}`}
              className="transition hover:text-[#D4FF2B]"
            >
              {category.label}
            </Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span className="text-[#F5F7F5]">{algorithm.title}</span>
          </nav>

          {compilerState?.fromCompiler && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4FF2B]/25 bg-[#D4FF2B]/[0.07] px-3 py-2">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#F5F7F5]">
                <Sparkles size={13} className="shrink-0 text-[#D4FF2B]" aria-hidden="true" />
                Opened from your Compiler run. This lesson animates the algorithm detected in that
                code.
              </p>
              <Link
                to="/compiler"
                state={{ code: compilerState.code, language: compilerState.language }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#D4FF2B] px-2.5 py-1.5 text-[10px] font-bold text-[#060706] transition hover:bg-[#E2FF66]"
              >
                <Terminal size={11} aria-hidden="true" /> Back to my code
              </Link>
            </div>
          )}

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${category.chip}`}
                >
                  <CategoryIcon category={algorithm.category} size={12} />
                  {category.label}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold ${DIFFICULTY_STYLES[algorithm.difficulty]}`}
                >
                  {algorithm.difficulty}
                </span>
                {algorithm.coTag && (
                  <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 font-mono text-[10px] font-bold text-sky-300">
                    {algorithm.coTag}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#D4FF2B]">
                  <Sparkles size={11} aria-hidden="true" /> Animated lesson
                </span>
              </div>

              <h1 className="display-heading mt-3 text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl lg:text-5xl">
                {algorithm.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA39A] sm:text-base">
                {algorithm.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210]/80 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#F5F7F5]">
                  <Clock size={12} className="text-[#D4FF2B]" aria-hidden="true" />
                  Average {algorithm.complexity.average}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210]/80 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#F5F7F5]">
                  <HardDrive size={12} className="text-[#65A30D]" aria-hidden="true" />
                  Space {algorithm.complexity.space}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101210]/80 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#F5F7F5]">
                  <Languages size={12} className="text-[#D4FF2B]" aria-hidden="true" />
                  {supported.length} languages with full code
                </span>
                <MagneticAnchor
                  href="#lab"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4FF2B] px-3 py-1.5 text-[11px] font-bold text-[#060706] shadow-[0_0_20px_rgba(212,255,43,0.2)] transition-colors hover:bg-[#E2FF66]"
                >
                  <PlayCircle size={12} aria-hidden="true" /> Jump to animation
                </MagneticAnchor>
              </div>
            </div>

            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-white/[0.08] bg-[#101210]/80 px-3 py-2 text-xs font-bold text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#F5F7F5] lg:self-end"
            >
              <ArrowLeft size={14} /> Back to library
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Lab: visualiser + code */}
        <div id="lab" className="grid scroll-mt-24 gap-5 lg:grid-cols-2">
          <section className="obsidian-glass flex min-w-0 flex-col overflow-hidden rounded-3xl shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                  <PlayCircle size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                  Live visualiser
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-[#687068]">
                  Play, pause, or step through the algorithm
                </p>
              </div>
              <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
                Interactive
              </span>
            </div>
            <AlgorithmVisualizer algorithm={algorithm} />
          </section>

          <section className="obsidian-glass flex min-w-0 flex-col rounded-3xl p-4 shadow-2xl shadow-black/40 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-lg border border-white/[0.08] bg-[#060706]/80 p-1"
                role="tablist"
                aria-label="Code or pseudocode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'code'}
                  onClick={() => setTab('code')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold transition ${
                    tab === 'code'
                      ? 'bg-[#D4FF2B] text-[#060706]'
                      : 'text-[#9AA39A] hover:text-[#F5F7F5]'
                  }`}
                >
                  <Code2 size={13} aria-hidden="true" /> Code
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'pseudocode'}
                  onClick={() => setTab('pseudocode')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold transition ${
                    tab === 'pseudocode'
                      ? 'bg-[#D4FF2B] text-[#060706]'
                      : 'text-[#9AA39A] hover:text-[#F5F7F5]'
                  }`}
                >
                  <ListOrdered size={13} aria-hidden="true" /> Pseudocode
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/about#roadmap"
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#D4FF2B] hover:text-[#E2FF66]"
                >
                  {supported.length} of 20 languages <ArrowRight size={11} aria-hidden="true" />
                </Link>
                <Link
                  to={`/compiler?algorithm=${algorithm.id}&language=${activeLanguageId}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[10px] font-bold text-[#F5F7F5] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B]"
                >
                  <Terminal size={11} aria-hidden="true" /> Open in Compiler
                </Link>
              </div>
            </div>

            {tab === 'code' && (
              <>
                {!isSupported && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-[11px] font-medium text-amber-200">
                    <span>
                      <strong>{selectedLanguage.name}</strong> code is on the roadmap. Showing{' '}
                      <strong>{activeLanguage.name}</strong> for this lesson.
                    </span>
                    <Link to="/about#roadmap" className="font-bold underline underline-offset-2">
                      View roadmap
                    </Link>
                  </div>
                )}

                <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose code language">
                  {supported.map((item) => {
                    const active = item.id === activeLanguageId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLanguage(item.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 font-mono text-[10px] font-bold transition ${
                          active
                            ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                            : 'border-white/[0.08] bg-white/[0.03] text-[#9AA39A] hover:border-white/20 hover:text-[#F5F7F5]'
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: active ? '#060706' : item.color }}
                          aria-hidden="true"
                        />
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <CodeBlock
              code={tab === 'code' ? implementation?.code ?? algorithm.pseudocode : algorithm.pseudocode}
              language={tab === 'code' ? activeLanguageId : undefined}
              filename={
                tab === 'code'
                  ? `${algorithm.id.replaceAll('-', '_')}${activeLanguage.extension}`
                  : `${algorithm.id.replaceAll('-', '_')}.pseudo`
              }
              notes={tab === 'code' ? implementation?.notes : []}
              label={`${algorithm.title} ${tab === 'code' ? activeLanguage.name : 'pseudocode'}`}
            />

            <p className="mt-2.5 text-[10px] leading-relaxed text-[#687068]">
              {tab === 'code'
                ? 'Click a highlighted line or a note below the code to connect each statement with the idea.'
                : 'Pseudocode removes language syntax so you can focus on the algorithm itself.'}
            </p>
          </section>
        </div>

        <RevealBlock className="mt-6">
          <CodeCoachPanel
            algorithm={algorithm}
            languageId={activeLanguageId}
            code={tab === 'code' ? implementation?.code ?? algorithm.pseudocode : algorithm.pseudocode}
          />
        </RevealBlock>

        {/* Explanation */}
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <RevealBlock>
              <article className="obsidian-spotlight rounded-3xl p-6 shadow-lg shadow-black/40">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#F5F7F5]">
                  <BookOpen size={18} className="text-[#D4FF2B]" aria-hidden="true" />
                  The idea in plain English
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#9AA39A]">
                  {algorithm.howItWorks}
                </p>
                <div className="mt-5 rounded-2xl border border-[#D4FF2B]/25 bg-[#D4FF2B]/[0.06] p-4">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4FF2B]">
                    <Lightbulb size={13} aria-hidden="true" /> Everyday analogy
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#F5F7F5]">
                    {algorithm.analogy}
                  </p>
                </div>
              </article>
            </RevealBlock>

            <RevealBlock delay={60}>
              <article className="obsidian-spotlight rounded-3xl p-6 shadow-lg shadow-black/40">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#F5F7F5]">
                  <ListOrdered size={18} className="text-[#D4FF2B]" aria-hidden="true" />
                  Step by step
                </h2>
                <ol className="mt-4 space-y-3">
                  {algorithm.steps.map((step, index) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 font-mono text-[10px] font-extrabold text-[#D4FF2B]">
                        {index + 1}
                      </span>
                      <p className="pt-0.5 text-sm leading-relaxed text-[#9AA39A]">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              </article>
            </RevealBlock>

            <RevealBlock delay={100}>
              <article className="obsidian-spotlight rounded-3xl p-6 shadow-lg shadow-black/40">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#F5F7F5]">
                  <Code2 size={18} className="text-[#D4FF2B]" aria-hidden="true" />
                  What the code is doing
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {algorithm.walkthrough.map((item, index) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5"
                    >
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-[#687068]">
                        Part {index + 1}
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#F5F7F5]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </RevealBlock>

            {algorithm.sampleInput !== undefined && algorithm.expectedOutput !== undefined && (
              <RevealBlock delay={120}>
                <article className="obsidian-spotlight rounded-3xl p-6 shadow-lg shadow-black/40">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#F5F7F5]">
                    <Terminal size={18} className="text-[#D4FF2B]" aria-hidden="true" />
                    Sample run
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#9AA39A]">
                    Choose <strong className="text-[#F5F7F5]">Open in Compiler</strong> and press Run — this input is
                    filled into the <strong className="text-[#F5F7F5]">Standard input (stdin)</strong> box for you.
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/[0.08] bg-[#060706]/80 p-3.5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-[#687068]">
                        Input (stdin)
                      </p>
                      <pre className="scrollbar-thin mt-2 max-h-56 overflow-auto whitespace-pre-wrap font-mono text-xs leading-6 text-[#F5F7F5]">
                        {algorithm.sampleInput}
                      </pre>
                    </div>
                    <div className="rounded-xl border border-[#D4FF2B]/20 bg-[#D4FF2B]/[0.04] p-3.5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-[#D4FF2B]">
                        Expected output (stdout)
                      </p>
                      <pre className="scrollbar-thin mt-2 max-h-56 overflow-auto whitespace-pre-wrap font-mono text-xs leading-6 text-[#F5F7F5]">
                        {algorithm.expectedOutput}
                      </pre>
                    </div>
                  </div>
                </article>
              </RevealBlock>
            )}
          </div>

          <aside className="space-y-5">
            <RevealBlock>
              <SpotlightCard className="rounded-3xl p-5 shadow-lg shadow-black/40">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                    <Gauge size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                    Complexity
                  </h2>
                  <TelemetryRadialGauge percent={78} size={28} />
                </div>
                <dl className="mt-4 space-y-2">
                  {[
                    ['Best case', algorithm.complexity.best],
                    ['Average case', algorithm.complexity.average],
                    ['Worst case', algorithm.complexity.worst],
                    ['Space', algorithm.complexity.space],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2"
                    >
                      <dt className="text-[11px] font-semibold text-[#9AA39A]">
                        {label}
                      </dt>
                      <dd className="font-mono text-xs font-extrabold text-[#D4FF2B]">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-xs leading-relaxed text-[#9AA39A]">
                  {algorithm.complexity.note}
                </p>
              </SpotlightCard>
            </RevealBlock>

            <RevealBlock delay={60}>
              <SpotlightCard className="rounded-3xl p-5 shadow-lg shadow-black/40">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                  <Target size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                  Where it is used
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {algorithm.useCases.map((useCase) => (
                    <li
                      key={useCase}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#9AA39A]"
                    >
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-[#D4FF2B]"
                        aria-hidden="true"
                      />
                      {useCase}
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            </RevealBlock>

            <RevealBlock delay={100}>
              <SpotlightCard className="rounded-3xl p-5 shadow-lg shadow-black/40">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#F5F7F5]">
                  <Sparkles size={16} className="text-[#D4FF2B]" aria-hidden="true" />
                  Try this next
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#9AA39A]">
                  Run the animation once at 1×. Then replay it at 0.5× and predict the next move
                  before pressing “Next step”.
                </p>
                <button
                  type="button"
                  onClick={() => document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth' })}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#D4FF2B] px-3 py-2 text-[11px] font-bold text-[#060706] transition hover:bg-[#E2FF66]"
                >
                  <PlayCircle size={13} aria-hidden="true" /> Back to the visualiser
                </button>
              </SpotlightCard>
            </RevealBlock>
          </aside>
        </div>

        {/* Related */}
        <section className="mt-12">
          <RevealBlock>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
                  Keep going
                </p>
                <h2 className="display-heading mt-1 text-xl font-extrabold text-[#F5F7F5]">
                  Learn something nearby
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-bold text-[#D4FF2B] hover:text-[#E2FF66]"
              >
                All lessons <ArrowRight size={13} />
              </Link>
            </div>
          </RevealBlock>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <RevealBlock key={item.id} delay={index * 65}>
                <AlgorithmCard algorithm={item} />
              </RevealBlock>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
