"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, RotateCcw, TriangleAlert } from "lucide-react";
import { LineDiagram } from "./LineDiagram";
import { OPEN_STATIONS, VERIFIED_ON } from "@/lib/data/mrt6";
import type { Station } from "@/lib/data/mrt6";
import { firstLastAtStation, planTrip } from "@/lib/fare";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";

function useTickingNumber(value: number, duration = 1.2): React.RefObject<HTMLSpanElement | null> {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = String(value);
      prev.current = value;
      return;
    }
    const obj = { v: prev.current };
    const tween = gsap.to(obj, {
      v: value,
      duration,
      ease: "power2.inOut",
      onUpdate: () => {
        if (ref.current) ref.current.textContent = String(Math.round(obj.v));
      },
    });
    prev.current = value;
    return () => {
      tween.kill();
    };
  }, [value, duration]);
  return ref;
}

export function TripPlanner({ animate }: { animate: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const [fromId, setFromId] = useState<string | null>("mirpur-10");
  const [toId, setToId] = useState<string | null>("motijheel");

  const trip = fromId && toId ? planTrip(fromId, toId) : null;
  const from = OPEN_STATIONS.find((s) => s.id === fromId) ?? null;
  const to = OPEN_STATIONS.find((s) => s.id === toId) ?? null;

  const fareRef = useTickingNumber(trip?.fare ?? 0);
  const stopsRef = useTickingNumber(trip?.stops ?? 0);
  const minutesRef = useTickingNumber(trip?.minutes ?? 0);

  // SplitText headline reveal (line-by-line mask). Reduced motion: skip.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const split = new SplitText(".hero-headline", { type: "lines", mask: "lines" });
      gsap.from(split.lines, { yPercent: 110, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.1 });
      return () => split.revert();
    },
    { scope: rootRef },
  );

  function onSelect(station: Station) {
    if (!fromId) {
      setFromId(station.id);
      return;
    }
    if (!toId) {
      if (station.id === fromId) return;
      setToId(station.id);
      return;
    }
    // Third pick starts a new trip from the clicked station.
    setFromId(station.id);
    setToId(null);
  }

  function swap() {
    setFromId(toId);
    setToId(fromId);
  }

  function clear() {
    setFromId(null);
    setToId(null);
  }

  const firstLast = from && trip ? firstLastAtStation(from, trip.direction) : null;

  return (
    <section ref={rootRef} aria-labelledby="planner-heading" className="blueprint-grid relative border-b border-border">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 md:px-8 md:pt-16">
        <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">
          MRT LINE 6 · DHAKA · 16 STATIONS · 20.1 KM
        </p>
        <h1 id="planner-heading" className="hero-headline mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-ink-light md:text-6xl">
          Where are you going?
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
          Pick two stations on the diagram. The train rides the route and the fare comes straight from the
          published DMTCL chart — verified {VERIFIED_ON}.
        </p>

        {/* Diagram — horizontal on desktop, vertical on mobile. */}
        <div className="mt-10 hidden md:block">
          <LineDiagram fromId={fromId} toId={toId} onSelect={onSelect} orientation="horizontal" animate={animate} />
        </div>
        <div className="mt-8 md:hidden">
          <LineDiagram fromId={fromId} toId={toId} onSelect={onSelect} orientation="vertical" animate={animate} />
        </div>

        {/* Accessible alternative: list pickers. */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="mb-1 block font-mono text-xs font-bold tracking-widest text-muted">FROM</span>
            <select
              value={fromId ?? ""}
              onChange={(e) => setFromId(e.target.value || null)}
              className="w-full rounded-[2px] border-2 border-border bg-surface px-3 py-2.5 font-mono text-sm text-ink-light"
            >
              <option value="">Pick a station…</option>
              {OPEN_STATIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.no}. {s.name} — {s.nameBn}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={swap}
            disabled={!fromId || !toId}
            aria-label="Swap from and to stations"
            className="shrink-0 rounded-[2px] border-2 border-border bg-surface p-2.5 text-ink-light transition-colors hover:border-signal disabled:opacity-40"
          >
            <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <label className="flex-1">
            <span className="mb-1 block font-mono text-xs font-bold tracking-widest text-muted">TO</span>
            <select
              value={toId ?? ""}
              onChange={(e) => setToId(e.target.value || null)}
              className="w-full rounded-[2px] border-2 border-border bg-surface px-3 py-2.5 font-mono text-sm text-ink-light"
            >
              <option value="">Pick a station…</option>
              {OPEN_STATIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.no}. {s.name} — {s.nameBn}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={clear}
            className="shrink-0 rounded-[2px] border-2 border-border bg-surface px-3 py-2.5 font-mono text-sm font-bold text-ink-light transition-colors hover:border-signal"
          >
            <span className="inline-flex items-center gap-2">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
            </span>
          </button>
        </div>

        {/* Trip result. */}
        <div aria-live="polite" className="mt-8">
          {trip && from && to ? (
            <div className="grid gap-px overflow-hidden rounded-[2px] border-2 border-border bg-border md:grid-cols-[1.4fr_1fr_1fr_1fr]" data-testid="trip-result">
              <div className="bg-panel p-5">
                <p className="font-mono text-xs font-bold tracking-widest text-muted">SINGLE JOURNEY</p>
                <p className="mt-2 font-mono text-5xl font-bold text-ink-light">
                  ৳<span ref={fareRef} data-testid="fare-value">{trip.fare}</span>
                </p>
                <p className="mt-2 font-mono text-sm text-muted">
                  with a card ৳{trip.cardFare} · age 65+ / disability ৳{trip.seniorFare}
                </p>
              </div>
              <div className="bg-panel p-5">
                <p className="font-mono text-xs font-bold tracking-widest text-muted">STOPS</p>
                <p className="mt-2 font-mono text-4xl font-bold text-ink-light">
                  <span ref={stopsRef} data-testid="stops-value">{trip.stops}</span>
                </p>
                <p className="mt-2 font-mono text-sm text-muted">{trip.directionLabel}</p>
              </div>
              <div className="bg-panel p-5">
                <p className="font-mono text-xs font-bold tracking-widest text-muted">TIME</p>
                <p className="mt-2 font-mono text-4xl font-bold text-ink-light">
                  ~<span ref={minutesRef} data-testid="minutes-value">{trip.minutes}</span> min
                </p>
                <p className="mt-2 font-mono text-sm text-muted">estimated, ~2.5 min/stop</p>
              </div>
              <div className="bg-panel p-5">
                <p className="font-mono text-xs font-bold tracking-widest text-muted">FIRST / LAST TRAIN</p>
                <p className="mt-2 font-mono text-lg font-bold leading-snug text-ink-light">
                  {firstLast ? `${firstLast.first} / ${firstLast.last}` : "—"}
                </p>
                <p className="mt-2 font-mono text-sm text-muted">
                  at {from.name}, {trip.directionLabel} · estimated
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-[2px] border-2 border-dashed border-border bg-panel p-5">
              <p className="font-mono text-sm text-muted">
                Pick a from and a to station — on the diagram above or from the lists — and the fare, stops and
                time appear here.
              </p>
            </div>
          )}
          {trip?.flagged && (
            <p className="mt-3 flex items-start gap-2 rounded-[2px] border-2 border-amber bg-amber/10 px-4 py-3 font-mono text-sm text-amber">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Chart discrepancy: the printed chart shows ৳60 one way and ৳50 the other for Mirpur 11 ↔
                Shahbag. This result uses the ৳60 rule fare — check the fare board at the station.
              </span>
            </p>
          )}
          {trip && (
            <div className="mt-6">
              <a
                href="#ride"
                className="inline-flex items-center gap-2 rounded-[2px] bg-signal px-5 py-3 font-mono text-sm font-bold text-ground transition-transform hover:-translate-y-0.5"
              >
                Ride this trip ↓
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
