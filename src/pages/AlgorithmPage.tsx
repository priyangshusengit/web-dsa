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
  Beginner:
    'bg-emerald-50 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  Intermediate:
    'bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
  Advanced:
    'bg-rose-50 text-rose-700 ring-rose-200/70 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20',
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
      <section className="relative overflow-hidden border-b border-slate-200 bg-white/60 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-600/10"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <Link to="/explore" className="transition hover:text-indigo-600 dark:hover:text-indigo-300">
              Library
            </Link>
            <ChevronRight size={12} aria-hidden="true" />
            <Link
              to={`/explore?category=${algorithm.category}`}
              className="transition hover:text-indigo-600 dark:hover:text-indigo-300"
            >
              {category.label}
            </Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span className="text-slate-600 dark:text-slate-300">{algorithm.title}</span>
          </nav>

          {compilerState?.fromCompiler && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200/70 bg-indigo-50/70 px-3 py-2 dark:border-indigo-400/20 dark:bg-indigo-400/10">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-900/80 dark:text-indigo-100/80">
                <Sparkles size={13} className="shrink-0 text-indigo-500" aria-hidden="true" />
                Opened from your Compiler run. This lesson animates the algorithm detected in that
                code.
              </p>
              <Link
                to="/compiler"
                state={{ code: compilerState.code, language: compilerState.language }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-bold text-indigo-700 shadow-sm ring-1 ring-inset ring-indigo-200 transition hover:bg-indigo-50 dark:bg-white/10 dark:text-indigo-200 dark:ring-indigo-400/20"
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
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${DIFFICULTY_STYLES[algorithm.difficulty]}`}
                >
                  {algorithm.difficulty}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-400/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                  <Sparkles size={11} aria-hidden="true" /> Animated lesson
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
                {algorithm.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                {algorithm.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <Clock size={12} className="text-indigo-500" aria-hidden="true" />
                  Average {algorithm.complexity.average}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <HardDrive size={12} className="text-emerald-500" aria-hidden="true" />
                  Space {algorithm.complexity.space}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <Languages size={12} className="text-violet-500" aria-hidden="true" />
                  {supported.length} languages with full code
                </span>
                <a
                  href="#lab"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                >
                  <PlayCircle size={12} aria-hidden="true" /> Jump to animation
                </a>
              </div>
            </div>

            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white lg:self-end"
            >
              <ArrowLeft size={14} /> Back to library
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Lab: visualiser + code */}
        <div id="lab" className="grid scroll-mt-24 gap-5 lg:grid-cols-2">
          <section className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/10">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <PlayCircle size={16} className="text-indigo-500" aria-hidden="true" />
                  Live visualiser
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                  Play, pause, or step through the algorithm
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20">
                Interactive
              </span>
            </div>
            <AlgorithmVisualizer algorithm={algorithm} />
          </section>

          <section className="flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-white/5"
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
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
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
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <ListOrdered size={13} aria-hidden="true" /> Pseudocode
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/about#roadmap"
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
                >
                  {supported.length} of 20 languages <ArrowRight size={11} aria-hidden="true" />
                </Link>
                <Link
                  to={`/compiler?algorithm=${algorithm.id}&language=${activeLanguageId}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-indigo-200"
                >
                  <Terminal size={11} aria-hidden="true" /> Open in Compiler
                </Link>
              </div>
            </div>

            {tab === 'code' && (
              <>
                {!isSupported && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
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
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-bold ring-1 ring-inset transition ${
                          active
                            ? 'bg-slate-900 text-white ring-slate-900 dark:bg-white dark:text-slate-900 dark:ring-white'
                            : 'bg-white text-slate-600 ring-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10 dark:hover:bg-white/10'
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: active ? 'currentColor' : item.color }}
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

            <p className="mt-2.5 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
              {tab === 'code'
                ? 'Click a highlighted line or a note below the code to connect each statement with the idea.'
                : 'Pseudocode removes language syntax so you can focus on the algorithm itself.'}
            </p>
          </section>
        </div>

        <div className="mt-6">
          <CodeCoachPanel
            algorithm={algorithm}
            languageId={activeLanguageId}
            code={tab === 'code' ? implementation?.code ?? algorithm.pseudocode : algorithm.pseudocode}
          />
        </div>

        {/* Explanation */}
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <BookOpen size={18} className="text-indigo-500" aria-hidden="true" />
                The idea in plain English
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {algorithm.howItWorks}
              </p>
              <div className="mt-5 rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-4 dark:border-indigo-400/20 dark:bg-indigo-400/10">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
                  <Lightbulb size={13} aria-hidden="true" /> Everyday analogy
                </p>
                <p className="mt-2 text-sm leading-relaxed text-indigo-900/80 dark:text-indigo-100/80">
                  {algorithm.analogy}
                </p>
              </div>
            </article>

            <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <ListOrdered size={18} className="text-indigo-500" aria-hidden="true" />
                Step by step
              </h2>
              <ol className="mt-4 space-y-3">
                {algorithm.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-indigo-50 text-[10px] font-extrabold text-indigo-600 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-400/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                      {index + 1}
                    </span>
                    <p className="pt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </article>

            <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <Code2 size={18} className="text-indigo-500" aria-hidden="true" />
                What the code is doing
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {algorithm.walkthrough.map((item, index) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      Part {index + 1}
                    </p>
                    <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <aside className="space-y-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <Gauge size={16} className="text-indigo-500" aria-hidden="true" />
                Complexity
              </h2>
              <dl className="mt-4 space-y-2">
                {[
                  ['Best case', algorithm.complexity.best],
                  ['Average case', algorithm.complexity.average],
                  ['Worst case', algorithm.complexity.worst],
                  ['Space', algorithm.complexity.space],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-white/5"
                  >
                    <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {label}
                    </dt>
                    <dd className="font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {algorithm.complexity.note}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <Target size={16} className="text-indigo-500" aria-hidden="true" />
                Where it is used
              </h2>
              <ul className="mt-4 space-y-2.5">
                {algorithm.useCases.map((useCase) => (
                  <li
                    key={useCase}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400"
                  >
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                    {useCase}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <Sparkles size={16} className="text-indigo-500" aria-hidden="true" />
                Try this next
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Run the animation once at 1×. Then replay it at 0.5× and predict the next move
                before pressing “Next step”.
              </p>
              <button
                type="button"
                onClick={() => document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth' })}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-indigo-500"
              >
                <PlayCircle size={13} aria-hidden="true" /> Back to the visualiser
              </button>
            </div>
          </aside>
        </div>

        {/* Related */}
        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
                Keep going
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Learn something nearby
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
            >
              All lessons <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <AlgorithmCard key={item.id} algorithm={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
