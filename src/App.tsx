import { useLenis } from 'lenis/react';
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { SmoothScrollProvider } from './components/motion/SmoothScroll';
import { LanguageProvider } from './context/LanguageContext';
import { AboutPage } from './pages/AboutPage';
import { AlgorithmPage } from './pages/AlgorithmPage';
import { ContactPage } from './pages/ContactPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { WorkflowPage } from './pages/WorkflowPage';

// CodeMirror is only needed on the compiler route. Lazy-load it so the lesson
// pages stay small and fast on first paint.
const CompilerPage = lazy(() =>
  import('./pages/CompilerPage').then((module) => ({ default: module.CompilerPage })),
);

function CompilerRoute() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4">
          <p
            role="status"
            aria-live="polite"
            className="obsidian-glass rounded-2xl px-5 py-3 font-mono text-xs font-bold text-[#D4FF2B]"
          >
            Loading the compiler…
          </p>
        </div>
      }
    >
      <CompilerPage />
    </Suspense>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        if (lenis) {
          lenis.scrollTo(target, { offset: -76 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
    }
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, lenis]);

  return null;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="compiler" element={<CompilerRoute />} />
        <Route path="algorithms/:id" element={<AlgorithmPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="workflow" element={<WorkflowPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <LanguageProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppRoutes />
        </BrowserRouter>
      </LanguageProvider>
    </SmoothScrollProvider>
  );
}
