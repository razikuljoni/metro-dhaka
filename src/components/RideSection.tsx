"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight, MapPin } from "lucide-react";
import { LINE, OPEN_STATIONS } from "@/lib/data/mrt6";
import { fareBetween, firstLastAtStation, stationById } from "@/lib/fare";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";

const TRACK = { y0: 48, y1: 752 };
const TRACK_LEN = TRACK.y1 - TRACK.y0;

function stationY(index: number): number {
  return TRACK.y0 + (index * TRACK_LEN) / (OPEN_STATIONS.length - 1);
}

/**
 * The Ride — scroll down the whole line.
 * Desktop: pinned ScrollTrigger scrub; the train rides Uttara North →
 * Motijheel as you scroll, station cards crossfade per stop.
 * Mobile: no pinning — tap "Next stop" to ride station by station.
 * Reduced motion: no animation; every station card is listed statically.
 */
export function RideSection() {
  const rootRef = useRef<HTMLElement>(null);
  const trainRef = useRef<SVGGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const station = OPEN_STATIONS[active];
  const uttaraNorth = stationById("uttara-north")!;
  const fareFromNorth = fareBetween(uttaraNorth, station);
  const firstLast = firstLastAtStation(station, "southbound");

  function setActiveIndex(i: number) {
    const clamped = Math.max(0, Math.min(OPEN_STATIONS.length - 1, i));
    if (clamped !== activeRef.current) {
      activeRef.current = clamped;
      setActive(clamped);
    }
  }

  // Desktop pinned scrub + mobile tap-to-ride share one train position.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        if (reduced) return;
        const st = ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top top",
          end: "+=2200",
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(OPEN_STATIONS.length - 1, Math.floor(self.progress * OPEN_STATIONS.length));
            setActiveIndex(idx);
            gsap.set(trainRef.current, { y: stationY(idx) });
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleY(${self.progress})`;
            }
          },
        });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  // Crossfade the station card whenever the active stop changes.
  useEffect(() => {
    const card = cardRef.current;
    if (!card || reduced) return;
    gsap.fromTo(card, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
  }, [active, reduced]);

  function rideTo(index: number) {
    setActiveIndex(index);
    if (reduced) return;
    gsap.to(trainRef.current, { y: stationY(index), duration: 0.9, ease: "power2.inOut" });
  }

  if (reduced) {
    return (
      <section id="ride" aria-labelledby="ride-heading" className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 id="ride-heading" className="text-3xl font-bold tracking-tight text-ink-light md:text-5xl">
            The ride, stop by stop.
          </h2>
          <p className="mt-3 max-w-xl text-muted">
            All 16 stations, north to south. Reduced motion is on, so the journey is listed, not animated.
          </p>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-[2px] border-2 border-border bg-border md:grid-cols-2">
            {OPEN_STATIONS.map((s) => (
              <li key={s.id} className="bg-panel p-5">
                <p className="font-mono text-xs font-bold tracking-widest text-signal">
                  {String(s.no).padStart(2, "0")} · ৳{fareBetween(uttaraNorth, s)} FROM UTTARA NORTH
                </p>
                <p className="mt-2 text-xl font-bold text-ink-light">
                  {s.name} <span className="font-bangla text-muted">{s.nameBn}</span>
                </p>
                <p className="mt-1 text-sm text-muted">{s.landmarks}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section id="ride" ref={rootRef} aria-labelledby="ride-heading" className="relative overflow-hidden border-b border-border">
      <div className="flex min-h-screen flex-col justify-center py-10 md:h-screen md:py-0">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">THE RIDE · SCROLL TO TRAVEL</p>
          <h2 id="ride-heading" className="mt-3 text-3xl font-bold tracking-tight text-ink-light md:text-5xl">
            Uttara North → Motijheel, one scroll.
          </h2>

          <div className="mt-8 grid items-start gap-8 md:grid-cols-[320px_1fr]">
            {/* Vertical diagram with the train. */}
            <div className="relative mx-auto w-full max-w-[300px] md:mx-0">
              <svg viewBox="0 0 320 800" className="h-[62vh] w-full md:h-[68vh]" aria-hidden="true">
                <line x1="40" y1={TRACK.y0} x2="40" y2={TRACK.y1} stroke={LINE.colour} strokeWidth="5" strokeLinecap="round" />
                <line x1="40" y1={TRACK.y0} x2="40" y2={TRACK.y1} stroke="#00C2A8" strokeWidth="5" strokeLinecap="round" opacity="0.14" />
                {OPEN_STATIONS.map((s, i) => (
                  <g key={s.id}>
                    <circle
                      cx="40"
                      cy={stationY(i)}
                      r={i === active ? 8 : 5}
                      fill={i === active ? "#00C2A8" : "#0A0D0F"}
                      stroke={i === active ? "#00C2A8" : "#F2F0EA"}
                      strokeWidth="2"
                    />
                    <text x="60" y={stationY(i) + 4} fontSize="12" fontFamily="JetBrains Mono, monospace" className={i === active ? "fill-signal" : "fill-ink-light"}>
                      {s.name}
                    </text>
                  </g>
                ))}
                <g ref={trainRef} transform={`translate(0, ${stationY(0)})`}>
                  <g transform="translate(40, 0)">
                    <rect x="-10" y="-20" width="20" height="40" rx="2" fill="#00C2A8" stroke="#0A0D0F" strokeWidth="2" />
                    <rect x="-5" y="-14" width="10" height="7" rx="1" fill="#0A0D0F" />
                    <rect x="-5" y="-3" width="10" height="7" rx="1" fill="#0A0D0F" />
                    <rect x="-5" y="8" width="10" height="7" rx="1" fill="#0A0D0F" />
                  </g>
                </g>
              </svg>
              {/* Progress rail — matches the SVG track (y 48–752 of 800). */}
              <div className="absolute left-[12.5%] top-[6%] h-[88%] w-[2px] -translate-x-1/2 bg-border" aria-hidden="true">
                <div ref={progressRef} className="h-full w-full origin-top bg-signal" style={{ transform: "scaleY(0)" }} />
              </div>
              {/* Tap targets (mobile + desktop). */}
              {OPEN_STATIONS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => rideTo(i)}
                  aria-label={`Go to ${s.name}`}
                  className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-signal"
                  style={{ left: `${(40 / 320) * 100}%`, top: `${(stationY(i) / 800) * 100}%` }}
                >
                  <span className="sr-only">{s.name}</span>
                </button>
              ))}
            </div>

            {/* Active station card. */}
            <div>
              <div ref={cardRef} key={station.id} className="rounded-[2px] border-2 border-border bg-panel p-6 md:p-8">
                <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-signal">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  STOP {String(station.no).padStart(2, "0")} / 16 · {active === 0 ? "START" : active === 15 ? "END OF THE LINE" : `${station.no - 1} STOPS FROM UTTARA NORTH`}
                </p>
                <p className="mt-4 text-3xl font-bold tracking-tight text-ink-light md:text-5xl">
                  {station.name}
                </p>
                <p className="mt-1 font-bangla text-xl text-muted">{station.nameBn}</p>
                <p className="mt-4 max-w-lg leading-relaxed text-muted">{station.landmarks}</p>
                <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-5 font-mono text-sm">
                  <div>
                    <dt className="text-xs font-bold tracking-widest text-muted">FARE FROM NORTH</dt>
                    <dd className="mt-1 text-xl font-bold text-ink-light">৳{fareFromNorth}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold tracking-widest text-muted">FIRST TRAIN ↓</dt>
                    <dd className="mt-1 text-xl font-bold text-ink-light">{firstLast?.first ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold tracking-widest text-muted">LAST TRAIN ↓</dt>
                    <dd className="mt-1 text-xl font-bold text-ink-light">{firstLast?.last ?? "—"}</dd>
                  </div>
                </dl>
                <p className="mt-3 font-mono text-xs text-muted">First/last are estimates from the terminal timetable (~2.5 min/stop).</p>
              </div>

              {/* Mobile tap-to-ride. */}
              <div className="mt-4 flex gap-3 md:hidden">
                <button
                  type="button"
                  onClick={() => rideTo(active + 1)}
                  disabled={active >= OPEN_STATIONS.length - 1}
                  className="flex flex-1 items-center justify-center gap-2 rounded-[2px] bg-signal px-4 py-3 font-mono text-sm font-bold text-ground disabled:opacity-40"
                >
                  Next stop <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => rideTo(0)}
                  className="rounded-[2px] border-2 border-border bg-surface px-4 py-3 font-mono text-sm font-bold text-ink-light"
                >
                  Back to start
                </button>
              </div>
              <p className="mt-4 hidden font-mono text-xs text-muted md:block">
                Scroll to ride. Tap any station dot to jump there.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
