import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center md:px-8">
      <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">404 · NO STATION HERE</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-ink-light md:text-6xl">Lost your train?</h1>
      <p className="mt-4 max-w-md leading-relaxed text-muted">
        This stop is not on MRT Line 6. The line runs Uttara North to Motijheel — 16 stations, no branches,
        no detours.
      </p>
      <svg viewBox="0 0 320 40" className="mt-8 w-64 max-w-[80vw]" aria-hidden="true">
        <line x1="10" y1="20" x2="310" y2="20" stroke="#006747" strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={10 + i * (300 / 7)} cy="20" r="4" fill="#F2F0EA" />
        ))}
      </svg>
      <Link
        href="/"
        className="mt-8 rounded-[2px] bg-signal px-5 py-3 font-mono text-sm font-bold text-ground transition-transform hover:-translate-y-0.5"
      >
        Back to the planner
      </Link>
    </main>
  );
}
