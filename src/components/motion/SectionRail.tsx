import { useLenis } from 'lenis/react';
import { useEffect, useState } from 'react';

export interface RailSection {
  id: string;
  label: string;
}

export function SectionRail({ sections }: { sections: RailSection[] }) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');
  const lenis = useLenis(({ scroll }) => {
    if (sections.length === 0) return;
    const mid = scroll + window.innerHeight * 0.4;
    let current = sections[0].id;
    for (const sec of sections) {
      const el = document.getElementById(sec.id);
      if (!el) continue;
      const top = el.getBoundingClientRect().top + scroll;
      if (top <= mid) {
        current = sec.id;
      }
    }
    setActiveId(current);
  }, [sections]);

  useEffect(() => {
    if (sections.length === 0) return;

    const updateActive = () => {
      const scrollY = window.scrollY;
      const mid = scrollY + window.innerHeight * 0.4;
      let current = sections[0].id;
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY;
        if (top <= mid) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('resize', updateActive, { passive: true });
    if (!lenis) {
      window.addEventListener('scroll', updateActive, { passive: true });
    }
    return () => {
      window.removeEventListener('resize', updateActive);
      window.removeEventListener('scroll', updateActive);
    };
  }, [sections, lenis]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenis && !reduce) {
      lenis.scrollTo(el, { offset: -76, duration: 1.05 });
      return;
    }
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Page sections"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
    >
      {sections.map((section) => {
        const isActive = activeId === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => jumpTo(section.id)}
            aria-label={section.label}
            title={section.label}
            className="group flex items-center gap-2 py-1 outline-none"
          >
            <span
              className={`pointer-events-none font-mono text-[9px] font-bold uppercase tracking-[0.18em] transition-all duration-300 ${
                isActive
                  ? 'translate-x-0 text-[#D4FF2B] opacity-100'
                  : 'translate-x-1 text-[#687068] opacity-0 group-hover:translate-x-0 group-hover:text-[#F5F7F5] group-hover:opacity-100'
              }`}
            >
              {section.label}
            </span>
            <span
              aria-hidden="true"
              className={`block h-px transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isActive
                  ? 'w-6 bg-[#D4FF2B] shadow-[0_0_8px_rgba(212,255,43,0.7)]'
                  : 'w-3.5 bg-white/25 group-hover:w-5 group-hover:bg-[#F5F7F5]'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
