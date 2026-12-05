import { ArrowRight, FilterX, Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlgorithmCard } from '../components/AlgorithmCard';
import { CATEGORY_STYLES, CategoryIcon } from '../components/CategoryIcon';
import { ALGORITHMS } from '../data/algorithms';
import { CATEGORIES, LANGUAGES } from '../data/languages';
import type { CategoryId, Difficulty, LanguageId } from '../data/types';
import { filterAlgorithms } from '../lib/algorithms';

const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];
const CORE_LANGUAGES = LANGUAGES.filter((language) => language.status === 'core');

function validateCategory(value: string | null): CategoryId | 'all' {
  return CATEGORIES.some((category) => category.id === value) ? (value as CategoryId) : 'all';
}

function validateDifficulty(value: string | null): Difficulty | 'all' {
  return DIFFICULTIES.includes(value as Difficulty) ? (value as Difficulty) : 'all';
}

function validateLanguage(value: string | null): LanguageId | 'all' {
  return CORE_LANGUAGES.some((language) => language.id === value)
    ? (value as LanguageId)
    : 'all';
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const category = validateCategory(searchParams.get('category'));
  const difficulty = validateDifficulty(searchParams.get('difficulty'));
  const language = validateLanguage(searchParams.get('language'));

  const filtered = filterAlgorithms(ALGORITHMS, { query, category, difficulty, language });
  const hasFilters =
    query.trim().length > 0 || category !== 'all' || difficulty !== 'all' || language !== 'all';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 bg-white/60 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-600/10"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400">
            The library
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Every algorithm, one calm explanation.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Search by name or idea, filter by difficulty, and pick the language whose code you want
            to read.
          </p>

          <div className="relative mt-6 max-w-2xl">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
              placeholder="Search sorting, recursion, graph, stack…"
              aria-label="Search algorithms"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-11 text-sm font-medium text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:placeholder:text-slate-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateParam('q', '')}
                className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[236px_minmax(0,1fr)]">
          {/* Desktop filters */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                  <SlidersHorizontal size={13} aria-hidden="true" /> Filters
                </h2>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Category
                </h3>
                <div className="mt-2 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => updateParam('category', 'all')}
                    aria-pressed={category === 'all'}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                      category === 'all'
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>All topics</span>
                    <span className="text-[10px] opacity-70">{ALGORITHMS.length}</span>
                  </button>
                  {CATEGORIES.map((item) => {
                    const count = ALGORITHMS.filter((algorithm) => algorithm.category === item.id).length;
                    const active = category === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateParam('category', item.id)}
                        aria-pressed={active}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                          active
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300'
                            : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <CategoryIcon category={item.id} size={13} />
                          {item.name}
                        </span>
                        <span className="text-[10px] opacity-70">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="difficulty-filter"
                  className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Difficulty
                </label>
                <select
                  id="difficulty-filter"
                  value={difficulty}
                  onChange={(event) => updateParam('difficulty', event.target.value)}
                  className="mt-2 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <option value="all">Any difficulty</option>
                  {DIFFICULTIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="language-filter"
                  className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Code language
                </label>
                <select
                  id="language-filter"
                  value={language}
                  onChange={(event) => updateParam('language', event.target.value)}
                  className="mt-2 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <option value="all">All languages</option>
                  {CORE_LANGUAGES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-white/5 dark:text-slate-400">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {filtered.length} lesson{filtered.length === 1 ? '' : 's'}
                </span>{' '}
                match your filters. {LANGUAGES.length} languages are mapped overall.
              </div>
            </div>
          </aside>

          <div>
            {/* Mobile filters */}
            <div className="mb-6 space-y-3 lg:hidden">
              <div className="scrollbar-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
                <button
                  type="button"
                  onClick={() => updateParam('category', 'all')}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 ring-inset transition ${
                    category === 'all'
                      ? 'bg-slate-900 text-white ring-slate-900 dark:bg-white dark:text-slate-900 dark:ring-white'
                      : 'bg-white text-slate-600 ring-slate-200 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10'
                  }`}
                >
                  All
                </button>
                {CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateParam('category', item.id)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 ring-inset transition ${
                      category === item.id
                        ? 'bg-slate-900 text-white ring-slate-900 dark:bg-white dark:text-slate-900 dark:ring-white'
                        : 'bg-white text-slate-600 ring-slate-200 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <select
                  value={difficulty}
                  onChange={(event) => updateParam('difficulty', event.target.value)}
                  aria-label="Filter by difficulty"
                  className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <option value="all">Any difficulty</option>
                  {DIFFICULTIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <select
                  value={language}
                  onChange={(event) => updateParam('language', event.target.value)}
                  aria-label="Filter by code language"
                  className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <option value="all">All languages</option>
                  {CORE_LANGUAGES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-300"
                    aria-label="Reset filters"
                  >
                    <FilterX size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Showing{' '}
                <span className="font-extrabold text-slate-900 dark:text-white">{filtered.length}</span>{' '}
                of {ALGORITHMS.length} lessons
                {query && (
                  <span>
                    {' '}
                    for “<span className="text-slate-800 dark:text-slate-200">{query}</span>”
                  </span>
                )}
              </p>
              {category !== 'all' && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${
                    CATEGORY_STYLES[category].chip
                  }`}
                >
                  <CategoryIcon category={category} size={11} />
                  {CATEGORY_STYLES[category].label}
                </span>
              )}
            </div>

            {filtered.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((algorithm) => (
                  <AlgorithmCard key={algorithm.id} algorithm={algorithm} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/15 dark:bg-white/[0.02]">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-slate-500">
                  <SearchX size={22} aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  No lessons match those filters
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  Try a shorter search term, a different category, or reset everything and start
                  again.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
                >
                  Reset filters <ArrowRight size={14} />
                </button>
              </div>
            )}

            <div className="mt-10 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50 to-violet-50 p-5 sm:flex sm:items-center sm:justify-between dark:border-indigo-400/20 dark:from-indigo-500/10 dark:to-violet-500/10">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Missing a language you use?
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Tell us which one and we will add it to the roadmap.
                </p>
              </div>
              <Link
                to="/contact"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-800 sm:mt-0 dark:text-indigo-300"
              >
                Request a language <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
