"use client";

import { useRef } from "react";
import { FUTURE_LINES, KAMALAPUR, LINE } from "@/lib/data/mrt6";
import { gsap, useGSAP } from "@/lib/gsap";

/** Kamalapur extension status + the future lines, all labelled as reported targets. */
export function LineStatus() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".status-bar-fill", {
        width: 0,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.15,
        scrollTrigger: { trigger: rootRef.current, start: "top 75%" },
      });
    },
    { scope: rootRef },
  );

  return (
    <section id="status" ref={rootRef} aria-labelledby="status-heading" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">LINE STATUS · WHAT&rsquo;S NEXT</p>
        <h2 id="status-heading" className="mt-3 text-3xl font-bold tracking-tight text-ink-light md:text-5xl">
          One station to go.
        </h2>

        <div className="mt-8 grid gap-px overflow-hidden rounded-[2px] border-2 border-border bg-border md:grid-cols-[1.4fr_1fr]">
          <div className="bg-panel p-6">
            <p className="flex flex-wrap items-center gap-2 font-mono text-sm font-bold">
              <span className="text-ink-light">KAMALAPUR · STATION 17</span>
              <span className="rounded-[2px] bg-amber/20 px-2 py-0.5 text-xs font-bold text-amber">
                REPORTED TARGET: {KAMALAPUR.target.toUpperCase()}
              </span>
            </p>
            <p className="mt-3 max-w-xl leading-relaxed text-muted">
              The final 1.16 km from Motijheel, next to Kamalapur railway station. When it opens the line
              reaches {LINE.lengthKmTotal} km and 17 stations — and connects the metro to intercity trains.
              The July 2027 date was reported by The Business Standard in October 2026 after several slips
              (June 2025, then January 2027, then April–May). Treat it as a target, never a promise.
            </p>
            <div className="mt-6 space-y-4 font-mono text-sm">
              <div>
                <p className="flex justify-between">
                  <span className="text-muted">Civil works</span>
                  <span className="font-bold text-ink-light">{KAMALAPUR.civilWorksPct}% · as of {KAMALAPUR.civilWorksAsOf}</span>
                </p>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-[2px] bg-border">
                  <div className="status-bar-fill h-full bg-signal" style={{ width: `${KAMALAPUR.civilWorksPct}%` }} />
                </div>
              </div>
              <div>
                <p className="flex justify-between">
                  <span className="text-muted">Electrical &amp; mechanical works</span>
                  <span className="font-bold text-ink-light">{KAMALAPUR.emWorksPct}%</span>
                </p>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-[2px] bg-border">
                  <div className="status-bar-fill h-full bg-signal" style={{ width: `${KAMALAPUR.emWorksPct}%` }} />
                </div>
              </div>
            </div>
            <p className="mt-4 font-mono text-sm text-muted">
              Fares are already on the official chart: ৳{KAMALAPUR.fareFromUttaraNorth} from Uttara North, ৳
              {KAMALAPUR.fareFromMotijheel} from Motijheel.
            </p>
          </div>
          <div className="bg-panel p-6">
            <p className="font-mono text-xs font-bold tracking-widest text-muted">AFTER LINE 6 · PLANNED LINES</p>
            <ul className="mt-4 space-y-4">
              {FUTURE_LINES.map((f) => (
                <li key={f.line} className="border-l-2 border-signal pl-4">
                  <p className="font-bold text-ink-light">{f.line}</p>
                  <p className="text-sm text-muted">{f.route}</p>
                  <p className="mt-1 font-mono text-xs text-muted">
                    Target {f.target} · meets Line 6 at {f.interchange}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-5 font-mono text-xs leading-relaxed text-muted">
              Every year above is a DMTCL target, not a promise — Line 1 has already slipped from 2026 to
              2033. Interchanges are planned, not open.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
