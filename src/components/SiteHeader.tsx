import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-ground/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <svg viewBox="0 0 64 32" className="h-6 w-12" aria-hidden="true">
            <line x1="4" y1="16" x2="60" y2="16" stroke="#006747" strokeWidth="4" strokeLinecap="round" />
            <circle cx="12" cy="16" r="4" fill="#0A0D0F" stroke="#F2F0EA" strokeWidth="2" />
            <circle cx="32" cy="16" r="4" fill="#00C2A8" />
            <circle cx="52" cy="16" r="4" fill="#0A0D0F" stroke="#F2F0EA" strokeWidth="2" />
          </svg>
          <span className="font-mono text-sm font-bold tracking-[0.25em] text-ink-light">
            METRO DHAKA
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-4 font-mono text-xs font-bold tracking-widest md:flex md:gap-6 md:text-sm">
          <Link href="#ride" className="text-muted transition-colors hover:text-signal">
            THE RIDE
          </Link>
          <Link href="#fares" className="text-muted transition-colors hover:text-signal">
            FARES
          </Link>
          <Link href="#stations" className="text-muted transition-colors hover:text-signal">
            STATIONS
          </Link>
          <Link href="/method" className="text-muted transition-colors hover:text-signal">
            METHOD
          </Link>
        </nav>
      </div>
    </header>
  );
}
