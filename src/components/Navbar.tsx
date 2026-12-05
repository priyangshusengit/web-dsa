import { ArrowRight, ChevronDown, Globe2, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { LANGUAGES } from '../data/languages';
import type { LanguageId } from '../data/types';
import { Logo } from './Logo';
import { MagneticLink } from './motion/ObsidianPrimitives';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/compiler', label: 'Compiler' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#060706]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
                  isActive
                    ? 'border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]'
                    : 'border border-transparent text-[#9AA39A] hover:bg-white/[0.04] hover:text-[#F5F7F5]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <div className="relative">
            <Globe2
              size={15}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#687068]"
              aria-hidden="true"
            />
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as LanguageId)}
              aria-label="Preferred programming language"
              className="h-9 w-[152px] appearance-none rounded-lg border border-white/[0.08] bg-[#101210]/90 py-1 pl-8 pr-8 font-mono text-xs font-semibold text-[#F5F7F5] outline-none transition hover:border-[#D4FF2B]/35 focus:border-[#D4FF2B]/60"
            >
              {LANGUAGES.map((item) => (
                <option key={item.id} value={item.id} className="bg-[#101210] text-[#F5F7F5]">
                  {item.name}
                  {item.status === 'coming-soon' ? ' · soon' : ''}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687068]"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.08] bg-[#101210]/80 text-[#9AA39A] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B]"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Obsidian mode' : 'Classic toggle'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <MagneticLink
            to="/explore"
            className="group inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#D4FF2B] px-3.5 text-xs font-bold text-[#060706] shadow-[0_0_24px_rgba(212,255,43,0.2)] transition-colors hover:bg-[#E2FF66]"
          >
            Start learning
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </MagneticLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/[0.08] bg-[#101210]/80 text-[#F5F7F5] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="animate-fade-in border-t border-white/[0.08] bg-[#060706]/95 px-4 pb-5 pt-4 backdrop-blur-xl lg:hidden"
        >
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]'
                      : 'text-[#9AA39A] hover:text-[#F5F7F5]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-2">
            <div className="relative flex-1">
              <Globe2
                size={15}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#687068]"
                aria-hidden="true"
              />
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value as LanguageId)}
                aria-label="Preferred programming language"
                className="h-10 w-full appearance-none rounded-lg border border-white/[0.08] bg-[#101210] py-1 pl-8 pr-8 font-mono text-sm font-semibold text-[#F5F7F5]"
              >
                {LANGUAGES.map((item) => (
                  <option key={item.id} value={item.id} className="bg-[#101210] text-[#F5F7F5]">
                    {item.name}
                    {item.status === 'coming-soon' ? ' · soon' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687068]"
                aria-hidden="true"
              />
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="grid h-10 w-10 place-items-center rounded-lg border border-white/[0.08] bg-[#101210] text-[#9AA39A]"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
          <Link
            to="/explore"
            onClick={() => setOpen(false)}
            className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D4FF2B] text-sm font-bold text-[#060706] hover:bg-[#E2FF66]"
          >
            Start learning <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </header>
  );
}
