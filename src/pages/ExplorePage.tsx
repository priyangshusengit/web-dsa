import { ArrowRight, ChevronDown, ChevronUp, FilterX, Search, SearchX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlgorithmCard } from '../components/AlgorithmCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { RevealBlock, SpotlightCard } from '../components/motion/ObsidianPrimitives';
import { ALGORITHMS } from '../data/algorithms';
import { CATEGORIES, LANGUAGES } from '../data/languages';
import type { CategoryId, Difficulty, LanguageId } from '../data/types';
import { filterAlgorithms } from '../lib/algorithms';

const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];
const CORE_LANGUAGES = LANGUAGES.filter((language) => language.status === 'core');
const PAGE_SIZE = 6;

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

function categoryDisplayName(id: CategoryId, fallback: string): string {
  return id === 'recursion' ? 'Recursion' : fallback;
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const query = searchParams.get('q') ?? '';
  const category = validateCategory(searchParams.get('category'));
  const difficulty = validateDifficulty(searchParams.get('difficulty'));
  const language = validateLanguage(searchParams.get('language'));

  const filtered = filterAlgorithms(ALGORITHMS, { query, category, difficulty, language });
  const visibleLessons = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const canShowLess = filtered.length > PAGE_SIZE && visibleCount >= filtered.length;

  const hasFilters =
    query.trim().length > 0 || category !== 'all' || difficulty !== 'all' || language !== 'all';

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, difficulty, language, query]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setVisibleCount(PAGE_SIZE);
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#060706]/60 backdrop-blur-md">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D4FF2B]/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
            The library
          </p>
          <h1 className="display-heading mt-2 max-w-2xl text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
            Every algorithm,{' '}
            <span className="font-editorial-italic text-[1.1em]">one calm explanation.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9AA39A]">
            Search by name or idea, filter by difficulty, and pick the language whose code you want
            to read.
          </p>

          <div className="relative mt-6 max-w-2xl">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#687068]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
              placeholder="Search sorting, recursion, graph, stack…"
              aria-label="Search algorithms"
              className="h-12 w-full rounded-xl border border-white/[0.08] bg-[#101210]/90 pl-11 pr-11 text-sm font-medium text-[#F5F7F5] placeholder:text-[#687068] outline-none transition focus:border-[#D4FF2B]/50 focus:ring-2 focus:ring-[#D4FF2B]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateParam('q', '')}
                className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-[#687068] transition hover:bg-white/[0.08] hover:text-[#F5F7F5]"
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
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5 rounded-2xl border border-white/[0.05] bg-[#101210]/60 p-4 backdrop-blur-md">
              <div>
                <div className="flex items-center justify-between px-2.5">
                  <h2 className="text-xs font-medium text-[#687068]">Categories</h2>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-[11px] font-medium text-[#D4FF2B] transition-colors duration-150 hover:text-[#E2FF66]"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="mt-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => updateParam('category', 'all')}
                    aria-pressed={category === 'all'}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-150 ${
                      category === 'all'
                        ? 'bg-[#D4FF2B]/10 text-[#D4FF2B]'
                        : 'text-[#9AA39A] hover:bg-white/[0.04] hover:text-[#F5F7F5]'
                    }`}
                  >
                    <span className="truncate">All topics</span>
                    <span
                      className={`ml-auto shrink-0 text-[11px] tabular-nums ${
                        category === 'all' ? 'text-[#D4FF2B]' : 'text-[#687068]'
                      }`}
                    >
                      {ALGORITHMS.length}
                    </span>
                  </button>

                  {CATEGORIES.map((item) => {
                    const count = ALGORITHMS.filter((algorithm) => algorithm.category === item.id).length;
                    const active = category === item.id;
                    const label = categoryDisplayName(item.id, item.name);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateParam('category', item.id)}
                        aria-pressed={active}
                        className={`group flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-[#D4FF2B]/10 text-[#D4FF2B]'
                            : 'text-[#9AA39A] hover:bg-white/[0.04] hover:text-[#F5F7F5]'
                        }`}
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
                          <CategoryIcon
                            category={item.id}
                            size={13}
                            className={`shrink-0 transition-colors duration-150 ${
                              active ? 'text-[#D4FF2B]' : 'text-[#687068] group-hover:text-[#D4FF2B]'
                            }`}
                          />
                          <span className="truncate">{label}</span>
                        </span>
                        <span
                          className={`ml-auto shrink-0 text-[11px] tabular-nums ${
                            active ? 'text-[#D4FF2B]' : 'text-[#687068]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/[0.06] pt-4">
                <label
                  htmlFor="difficulty-filter"
                  className="block px-1 text-xs font-medium text-[#687068]"
                >
                  Difficulty
                </label>
                <select
                  id="difficulty-filter"
                  value={difficulty}
                  onChange={(event) => updateParam('difficulty', event.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-white/[0.08] bg-[#060706]/80 px-2.5 text-xs font-medium text-[#F5F7F5] outline-none transition focus:border-[#D4FF2B]/50"
                >
                  <option value="all" className="bg-[#101210]">
                    Any difficulty
                  </option>
                  {DIFFICULTIES.map((item) => (
                    <option key={item} value={item} className="bg-[#101210]">
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="language-filter"
                  className="block px-1 text-xs font-medium text-[#687068]"
                >
                  Code language
                </label>
                <select
                  id="language-filter"
                  value={language}
                  onChange={(event) => updateParam('language', event.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-white/[0.08] bg-[#060706]/80 px-2.5 text-xs font-medium text-[#F5F7F5] outline-none transition focus:border-[#D4FF2B]/50"
                >
                  <option value="all" className="bg-[#101210]">
                    All languages
                  </option>
                  {CORE_LANGUAGES.map((item) => (
                    <option key={item.id} value={item.id} className="bg-[#101210]">
                      {item.name}
                    </option>
                  ))}
                </select>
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
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                    category === 'all'
                      ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                      : 'border-white/[0.08] bg-[#101210] text-[#9AA39A]'
                  }`}
                >
                  All
                </button>
                {CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateParam('category', item.id)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                      category === item.id
                        ? 'border-[#D4FF2B] bg-[#D4FF2B] text-[#060706]'
                        : 'border-white/[0.08] bg-[#101210] text-[#9AA39A]'
                    }`}
                  >
                    {categoryDisplayName(item.id, item.name)}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <select
                  value={difficulty}
                  onChange={(event) => updateParam('difficulty', event.target.value)}
                  aria-label="Filter by difficulty"
                  className="h-9 flex-1 rounded-lg border border-white/[0.08] bg-[#101210] px-2.5 text-xs font-semibold text-[#F5F7F5]"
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
                  className="h-9 flex-1 rounded-lg border border-white/[0.08] bg-[#101210] px-2.5 text-xs font-semibold text-[#F5F7F5]"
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
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-[#101210] text-[#9AA39A]"
                    aria-label="Reset filters"
                  >
                    <FilterX size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] font-normal text-[#9AA39A]">
                Showing {visibleLessons.length} of {filtered.length} lessons
                {query && (
                  <span>
                    {' '}
                    for “<span className="text-[#D4FF2B]">{query}</span>”
                  </span>
                )}
              </p>
              {category !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4FF2B]/25 bg-[#D4FF2B]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#D4FF2B]">
                  <CategoryIcon category={category} size={11} className="text-[#D4FF2B]" />
                  {categoryDisplayName(
                    category,
                    CATEGORIES.find((c) => c.id === category)?.name ?? category,
                  )}
                </span>
              )}
            </div>

            {filtered.length > 0 ? (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleLessons.map((algorithm) => (
                    <div key={algorithm.id} className="animate-fade-in h-full">
                      <AlgorithmCard algorithm={algorithm} />
                    </div>
                  ))}
                </div>

                {(hasMore || canShowLess) && (
                  <div className="mt-8 flex justify-center">
                    {hasMore ? (
                      <button
                        type="button"
                        onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#D4FF2B]/40 bg-transparent px-5 text-xs font-semibold text-[#D4FF2B] transition-colors duration-200 hover:bg-[#D4FF2B]/10 focus-visible:ring-2 focus-visible:ring-[#D4FF2B]/40"
                      >
                        See more
                        <ChevronDown size={14} aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setVisibleCount(PAGE_SIZE)}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#D4FF2B]/40 bg-transparent px-5 text-xs font-semibold text-[#D4FF2B] transition-colors duration-200 hover:bg-[#D4FF2B]/10 focus-visible:ring-2 focus-visible:ring-[#D4FF2B]/40"
                      >
                        Show less
                        <ChevronUp size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="obsidian-glass rounded-2xl border-dashed px-6 py-16 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-[#D4FF2B]">
                  <SearchX size={22} aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-[#F5F7F5]">
                  No lessons match those filters
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-sm text-[#9AA39A]">
                  Try a shorter search term, a different category, or reset everything and start
                  again.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D4FF2B] px-4 py-2 text-xs font-bold text-[#060706] transition hover:bg-[#E2FF66]"
                >
                  Reset filters <ArrowRight size={14} />
                </button>
              </div>
            )}

            <RevealBlock>
              <SpotlightCard className="mt-10 rounded-2xl p-5 sm:flex sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#F5F7F5]">
                    Missing a language you use?
                  </h2>
                  <p className="mt-1 text-xs text-[#9AA39A]">
                    Tell us which one and we will add it to the roadmap.
                  </p>
                </div>
                <Link
                  to="/contact"
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#D4FF2B] hover:text-[#E2FF66] sm:mt-0"
                >
                  Request a language <ArrowRight size={13} />
                </Link>
              </SpotlightCard>
            </RevealBlock>
          </div>
        </div>
      </div>
    </div>
  );
}
