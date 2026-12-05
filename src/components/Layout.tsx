import { Outlet, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';
import { Footer } from './Footer';
import { CursorAura } from './motion/CursorAura';
import { LightStreamBackground } from './motion/LightStreamBackground';
import { LimeRingIntro } from './motion/LimeRingIntro';
import { Navbar } from './Navbar';

export function Layout() {
  const location = useLocation();

  return (
    <div className="relative flex min-h-screen flex-col bg-[#060706] text-[#9AA39A]">
      <LimeRingIntro />
      <LightStreamBackground />
      <CursorAura />
      <div
        aria-hidden="true"
        className="obsidian-vignette pointer-events-none fixed inset-0 z-[2]"
      />
      <div
        aria-hidden="true"
        className="film-grain-overlay pointer-events-none fixed inset-0 z-[3]"
      />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[#D4FF2B] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#060706]"
      >
        Skip to content
      </a>

      <Navbar />
      <main id="main" className="relative z-10 flex-1">
        <ErrorBoundary key={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
