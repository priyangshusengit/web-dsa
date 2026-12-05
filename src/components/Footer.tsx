import { ArrowUpRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LANGUAGES } from '../data/languages';
import { Logo } from './Logo';

export function Footer() {
  const coreLanguages = LANGUAGES.filter((language) => language.status === 'core');

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#060706]/90 backdrop-blur-xl">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-[#9AA39A]">
            Learn algorithms by seeing them think. Plain-English explanations, real code in your
            language, and step-by-step animations built for beginners.
          </p>
          <div className="mt-5 flex items-center gap-2 font-mono text-xs text-[#687068]">
            <span className="inline-flex items-center gap-1">
              Built with <Heart size={12} className="text-[#D4FF2B]" aria-hidden="true" /> for curious
              beginners
            </span>
          </div>
        </div>

        <div>
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#687068]">
            Learn
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link
                to="/explore"
                className="text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                All algorithms
              </Link>
            </li>
            <li>
              <Link
                to="/algorithms/bubble-sort"
                className="text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                Bubble Sort
              </Link>
            </li>
            <li>
              <Link
                to="/algorithms/binary-search"
                className="text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                Binary Search
              </Link>
            </li>
            <li>
              <Link
                to="/algorithms/breadth-first-search"
                className="text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                Breadth-First Search
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#687068]">
            Languages
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
            {coreLanguages.map((language) => (
              <li key={language.id}>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1.5 text-[#9AA39A] transition hover:text-[#D4FF2B]"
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
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#687068]">
            Company
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link
                to="/about"
                className="text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                About CodeLearn
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                Contact & feedback
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                Request a language <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link
                to="/about#roadmap"
                className="text-[#9AA39A] transition hover:text-[#D4FF2B]"
              >
                Language roadmap
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.08]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 font-mono text-xs text-[#687068] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CodeLearn. All rights reserved.</p>
          <p>Understand the idea. Read the code. Watch it run.</p>
        </div>
      </div>
    </footer>
  );
}
