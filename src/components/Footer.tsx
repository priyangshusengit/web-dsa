import { ArrowUpRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LANGUAGES } from '../data/languages';
import { Logo } from './Logo';

export function Footer() {
  const coreLanguages = LANGUAGES.filter((language) => language.status === 'core');

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-white/10 dark:bg-[#050810]">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Learn algorithms by seeing them think. Plain-English explanations, real code in your
            language, and step-by-step animations built for beginners.
          </p>
          <div className="mt-5 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
            <span className="inline-flex items-center gap-1">
              Built with <Heart size={12} className="text-rose-400" aria-hidden="true" /> for curious
              beginners
            </span>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Learn
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link
                to="/explore"
                className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                All algorithms
              </Link>
            </li>
            <li>
              <Link
                to="/algorithms/bubble-sort"
                className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                Bubble Sort
              </Link>
            </li>
            <li>
              <Link
                to="/algorithms/binary-search"
                className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                Binary Search
              </Link>
            </li>
            <li>
              <Link
                to="/algorithms/breadth-first-search"
                className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                Breadth-First Search
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Languages
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
            {coreLanguages.map((language) => (
              <li key={language.id}>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: language.color }}
                    aria-hidden="true"
                  />
                  {language.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Company
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link
                to="/about"
                className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                About CodeLearn
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                Contact & feedback
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                Request a language <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link
                to="/about#roadmap"
                className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                Language roadmap
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 dark:text-slate-500">
          <p>© {new Date().getFullYear()} CodeLearn. All rights reserved.</p>
          <p>Understand the idea. Read the code. Watch it run.</p>
        </div>
      </div>
    </footer>
  );
}
