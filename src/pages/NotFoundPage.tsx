import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MagneticLink } from '../components/motion/ObsidianPrimitives';

export function NotFoundPage() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]">
          <Compass size={30} aria-hidden="true" />
        </span>
        <p className="mt-6 font-mono text-sm font-bold text-[#D4FF2B]">
          404 / not found
        </p>
        <h1 className="display-heading mt-2 text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
          This page ran off the graph.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9AA39A]">
          The lesson or page you are looking for does not exist. Head back to the library and pick a
          different starting point.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <MagneticLink
            to="/explore"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D4FF2B] px-5 text-sm font-bold text-[#060706] transition hover:bg-[#E2FF66]"
          >
            Browse lessons
          </MagneticLink>
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#101210]/80 px-5 text-sm font-bold text-[#F5F7F5] transition hover:border-[#D4FF2B]/35"
          >
            <ArrowLeft size={15} /> Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
