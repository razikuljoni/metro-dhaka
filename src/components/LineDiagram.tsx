"use client";

import { useEffect, useRef } from "react";
import { OPEN_STATIONS, LINE } from "@/lib/data/mrt6";
import type { Station } from "@/lib/data/mrt6";
import { gsap } from "@/lib/gsap";

/** Short labels for the diagram — full names live in selects and station pages. */
const SHORT_LABELS: Record<string, string> = {
  "uttara-north": "Uttara N.",
  "uttara-center": "Uttara C.",
  "uttara-south": "Uttara S.",
  pallabi: "Pallabi",
  "mirpur-11": "Mirpur 11",
  "mirpur-10": "Mirpur 10",
  kazipara: "Kazipara",
  shewrapara: "Shewrapara",
  agargaon: "Agargaon",
  "bijoy-sarani": "Bijoy Sarani",
  farmgate: "Farmgate",
  "karwan-bazar": "Karwan Bazar",
  shahbag: "Shahbag",
  "dhaka-university": "Dhaka Univ.",
  "bangladesh-secretariat": "Secretariat",
  motijheel: "Motijheel",
};

export interface LineDiagramProps {
  fromId: string | null;
  toId: string | null;
  onSelect: (station: Station) => void;
  orientation: "horizontal" | "vertical";
  /** When false (e.g. before the loader finishes) the train stays parked. */
  animate: boolean;
}

const H = { w: 960, h: 240, y: 120, x0: 40, x1: 920 };
const V = { w: 360, h: 920, x: 60, y0: 40, y1: 880 };

function frac(index: number): number {
  return index / (OPEN_STATIONS.length - 1);
}

/**
 * The living line diagram — the interface itself.
 * One SVG per orientation (horizontal on desktop, vertical on mobile);
 * the hidden one never animates. Stations are real HTML buttons overlaid
 * on the SVG, so the diagram is keyboard-operable and the SVG stays visual.
 */
export function LineDiagram({ fromId, toId, onSelect, orientation, animate }: LineDiagramProps) {
  const trainRef = useRef<SVGGElement>(null);
  const segmentRef = useRef<SVGLineElement | SVGPathElement>(null);
  const isH = orientation === "horizontal";

  const fromIdx = OPEN_STATIONS.findIndex((s) => s.id === fromId);
  const toIdx = OPEN_STATIONS.findIndex((s) => s.id === toId);
  const hasTrip = fromIdx >= 0 && toIdx >= 0 && fromIdx !== toIdx;
  const lo = hasTrip ? Math.min(fromIdx, toIdx) : -1;
  const hi = hasTrip ? Math.max(fromIdx, toIdx) : -1;

  // Train rides the segment whenever the trip changes (MotionPath).
  useEffect(() => {
    const train = trainRef.current;
    if (!train || !animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(train, { x: 0, y: 0, opacity: 1 });
      return;
    }
    const pathId = isH ? "#track-h" : "#track-v";
    const start = hasTrip ? frac(fromIdx) : frac(fromIdx >= 0 ? fromIdx : 0);
    const end = hasTrip ? frac(toIdx) : start;
    const tween = gsap.to(train, {
      duration: hasTrip ? 1.4 : 0.01,
      ease: "power2.inOut",
      motionPath: {
        path: pathId,
        align: pathId,
        alignOrigin: [0.5, 0.5],
        start,
        end,
      },
    });
    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromId, toId, animate, isH]);

  // Selected segment draws itself (DrawSVG) whenever the trip changes.
  useEffect(() => {
    const seg = segmentRef.current;
    if (!seg) return;
    if (!hasTrip) {
      gsap.set(seg, { drawSVG: "0%" });
      return;
    }
    gsap.fromTo(seg, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.2, ease: "power2.inOut" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromId, toId, isH]);

  if (isH) {
    const x = (i: number) => H.x0 + (i * (H.x1 - H.x0)) / (OPEN_STATIONS.length - 1);
    return (
      <div className="relative" role="group" aria-label="MRT Line 6 diagram — pick two stations">
        <svg viewBox={`0 0 ${H.w} ${H.h}`} className="h-auto w-full" aria-hidden="true">
          {/* base track */}
          <path id="track-h" d={`M ${H.x0} ${H.y} L ${H.x1} ${H.y}`} stroke={LINE.colour} strokeWidth="5" strokeLinecap="round" fill="none" />
          <line x1={H.x0} y1={H.y} x2={H.x1} y2={H.y} stroke="#00C2A8" strokeWidth="5" strokeLinecap="round" opacity="0.14" />
          {/* selected segment */}
          {hasTrip && (
            <line
              ref={segmentRef as React.RefObject<SVGLineElement>}
              x1={x(lo)}
              y1={H.y}
              x2={x(hi)}
              y2={H.y}
              stroke="#00C2A8"
              strokeWidth="5"
              strokeLinecap="round"
            />
          )}
          {/* Kamalapur — dashed, coming soon */}
          <line x1={H.x1} y1={H.y} x2={H.x1 + 28} y2={H.y} stroke={LINE.colour} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 8" opacity="0.55" />
          <text x={H.x1 + 28} y={H.y - 14} textAnchor="middle" className="fill-muted" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Kamalapur · 2027
          </text>
          <circle cx={H.x1 + 28} cy={H.y} r="5" fill="none" stroke="#FFB020" strokeWidth="2" strokeDasharray="2 3" />
          {/* stations */}
          {OPEN_STATIONS.map((s, i) => {
            const selected = s.id === fromId || s.id === toId;
            const inSegment = hasTrip && i >= lo && i <= hi;
            const above = i % 2 === 0;
            return (
              <g key={s.id}>
                <circle
                  cx={x(i)}
                  cy={H.y}
                  r={selected ? 8 : 6}
                  fill={inSegment ? "#00C2A8" : "#0A0D0F"}
                  stroke={selected ? "#00C2A8" : "#F2F0EA"}
                  strokeWidth="2"
                />
                <text
                  x={x(i)}
                  y={above ? H.y - 22 : H.y + 34}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  className={selected ? "fill-signal" : "fill-ink-light"}
                >
                  {SHORT_LABELS[s.id]}
                </text>
                <text
                  x={x(i)}
                  y={above ? H.y - 8 : H.y + 48}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="Hind Siliguri, sans-serif"
                  className="fill-muted"
                >
                  {s.nameBn}
                </text>
              </g>
            );
          })}
          {/* train */}
          <g ref={trainRef} opacity={animate ? 1 : 0}>
            <rect x="-19" y="-9" width="38" height="18" rx="2" fill="#00C2A8" stroke="#0A0D0F" strokeWidth="2" />
            <rect x="-13" y="-5" width="7" height="10" rx="1" fill="#0A0D0F" />
            <rect x="-3" y="-5" width="7" height="10" rx="1" fill="#0A0D0F" />
            <rect x="7" y="-5" width="7" height="10" rx="1" fill="#0A0D0F" />
          </g>
        </svg>
        {/* Real buttons over the diagram — the accessible interface. */}
        {OPEN_STATIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(s)}
            aria-label={`${s.name} (${s.nameBn}) — ${s.id === fromId ? "from station, selected" : s.id === toId ? "to station, selected" : "select station"}`}
            aria-pressed={s.id === fromId || s.id === toId}
            className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-signal"
            style={{ left: `${(x(i) / H.w) * 100}%`, top: `${(H.y / H.h) * 100}%` }}
          >
            <span className="sr-only">{s.name}</span>
          </button>
        ))}
      </div>
    );
  }

  // Vertical (mobile) diagram.
  const y = (i: number) => V.y0 + (i * (V.y1 - V.y0)) / (OPEN_STATIONS.length - 1);
  return (
    <div className="relative" role="group" aria-label="MRT Line 6 diagram — pick two stations">
      <svg viewBox={`0 0 ${V.w} ${V.h}`} className="h-auto w-full" aria-hidden="true">
        <path id="track-v" d={`M ${V.x} ${V.y0} L ${V.x} ${V.y1}`} stroke={LINE.colour} strokeWidth="5" strokeLinecap="round" fill="none" />
        <line x1={V.x} y1={V.y0} x2={V.x} y2={V.y1} stroke="#00C2A8" strokeWidth="5" strokeLinecap="round" opacity="0.14" />
        {hasTrip && (
          <line
            ref={segmentRef as React.RefObject<SVGLineElement>}
            x1={V.x}
            y1={y(lo)}
            x2={V.x}
            y2={y(hi)}
            stroke="#00C2A8"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
        <line x1={V.x} y1={V.y1} x2={V.x} y2={V.y1 + 28} stroke={LINE.colour} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 8" opacity="0.55" />
        <text x={V.x + 14} y={V.y1 + 32} fontSize="10" fontFamily="JetBrains Mono, monospace" className="fill-muted">
          Kamalapur · 2027
        </text>
        <circle cx={V.x} cy={V.y1 + 28} r="5" fill="none" stroke="#FFB020" strokeWidth="2" strokeDasharray="2 3" />
        {OPEN_STATIONS.map((s, i) => {
          const selected = s.id === fromId || s.id === toId;
          const inSegment = hasTrip && i >= lo && i <= hi;
          return (
            <g key={s.id}>
              <circle
                cx={V.x}
                cy={y(i)}
                r={selected ? 8 : 6}
                fill={inSegment ? "#00C2A8" : "#0A0D0F"}
                stroke={selected ? "#00C2A8" : "#F2F0EA"}
                strokeWidth="2"
              />
              <text x={V.x + 18} y={y(i) - 1} fontSize="12" fontFamily="JetBrains Mono, monospace" className={selected ? "fill-signal" : "fill-ink-light"}>
                {s.name}
              </text>
              <text x={V.x + 18} y={y(i) + 13} fontSize="10" fontFamily="Hind Siliguri, sans-serif" className="fill-muted">
                {s.nameBn}
              </text>
            </g>
          );
        })}
        <g ref={trainRef} opacity={animate ? 1 : 0}>
          <rect x="-9" y="-19" width="18" height="38" rx="2" fill="#00C2A8" stroke="#0A0D0F" strokeWidth="2" />
          <rect x="-5" y="-13" width="10" height="7" rx="1" fill="#0A0D0F" />
          <rect x="-5" y="-3" width="10" height="7" rx="1" fill="#0A0D0F" />
          <rect x="-5" y="7" width="10" height="7" rx="1" fill="#0A0D0F" />
        </g>
      </svg>
      {OPEN_STATIONS.map((s, i) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onSelect(s)}
          aria-label={`${s.name} (${s.nameBn}) — ${s.id === fromId ? "from station, selected" : s.id === toId ? "to station, selected" : "select station"}`}
          aria-pressed={s.id === fromId || s.id === toId}
          className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-signal"
          style={{ left: `${(V.x / V.w) * 100}%`, top: `${(y(i) / V.h) * 100}%` }}
        >
          <span className="sr-only">{s.name}</span>
        </button>
      ))}
    </div>
  );
}
