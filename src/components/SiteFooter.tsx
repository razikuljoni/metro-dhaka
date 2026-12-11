import Link from "next/link";
import { VERIFIED_ON } from "@/lib/data/mrt6";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-mono text-sm font-bold tracking-[0.25em] text-ink-light">METRO DHAKA</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              An interactive trip planner for Dhaka&rsquo;s MRT Line 6. Every fare, time and station fact comes
              from the published DMTCL/DTCA chart — see the Method page for sources.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-2 font-mono text-sm">
            <Link href="/method" className="text-muted transition-colors hover:text-signal">
              Method &amp; sources
            </Link>
            <Link href="/privacy" className="text-muted transition-colors hover:text-signal">
              Privacy
            </Link>
            <Link href="/terms" className="text-muted transition-colors hover:text-signal">
              Terms
            </Link>
          </nav>
        </div>
        <p className="mt-8 border-t border-border pt-4 font-mono text-xs text-muted">
          Fares and times verified {VERIFIED_ON} against DMTCL/DTCA sources. Service times change — check
          dmtcl.gov.bd before a late trip. Metro Dhaka is an independent demo, not affiliated with DMTCL.
        </p>
      </div>
    </footer>
  );
}
