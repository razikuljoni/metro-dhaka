"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { OPEN_STATIONS, FARE_DISCREPANCY, VERIFIED_ON } from "@/lib/data/mrt6";
import { cardFare, fareBetween, isFlaggedPair } from "@/lib/fare";

const SHORT: Record<string, string> = {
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

/**
 * The full 16×16 fare matrix from the published DMTCL chart.
 * Tap a station name to highlight its row and column. The one pair the
 * chart prints differently in each direction is flagged amber, inline.
 */
export function FareMatrix() {
  const [highlight, setHighlight] = useState<string | null>(null);
  const [cardMode, setCardMode] = useState(false);

  function toggle(stationId: string) {
    setHighlight((h) => (h === stationId ? null : stationId));
  }

  return (
    <section id="fares" aria-labelledby="fares-heading" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">FARE MATRIX · 16 × 16</p>
        <h2 id="fares-heading" className="mt-3 text-3xl font-bold tracking-tight text-ink-light md:text-5xl">
          Every fare, on one chart.
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          Single-journey fares from the DMTCL chart (DTCA notice, 8 Sep 2022), verified {VERIFIED_ON}. Find
          your boarding station on the left, your destination along the top. Tap a station name to highlight
          its row and column.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={cardMode}
            onClick={() => setCardMode((v) => !v)}
            className="rounded-[2px] border-2 border-border bg-surface px-4 py-2 font-mono text-sm font-bold text-ink-light transition-colors hover:border-signal"
          >
            {cardMode ? "Showing card fares (10% off)" : "Show card fares (10% off)"}
          </button>
          {highlight && (
            <button
              type="button"
              onClick={() => setHighlight(null)}
              className="rounded-[2px] border-2 border-border bg-surface px-4 py-2 font-mono text-sm font-bold text-ink-light transition-colors hover:border-signal"
            >
              Clear highlight
            </button>
          )}
        </div>

        <div className="relative mt-6 overflow-x-auto rounded-[2px] border-2 border-border">
          <table className="w-full border-collapse font-mono text-sm">
            <caption className="sr-only">
              Full MRT Line 6 fare chart. Rows are boarding stations, columns are destinations. Fares in taka.
            </caption>
            <thead>
              <tr className="bg-panel">
                <th scope="col" className="sticky left-0 z-10 border-b border-r border-border bg-panel px-3 py-2 text-left text-xs font-bold tracking-widest text-muted">
                  FROM \ TO
                </th>
                {OPEN_STATIONS.map((s) => (
                  <th key={s.id} scope="col" className="border-b border-border px-1 py-2">
                    <button
                      type="button"
                      onClick={() => toggle(s.id)}
                      aria-pressed={highlight === s.id}
                      className={`block w-full rounded-[2px] px-2 py-1 text-xs font-bold ${
                        highlight === s.id ? "bg-signal text-ground" : "text-ink-light hover:bg-surface"
                      }`}
                    >
                      {SHORT[s.id]}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {OPEN_STATIONS.map((row) => (
                <tr key={row.id} className={highlight === row.id ? "bg-signal/10" : "odd:bg-surface/40"}>
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 border-r border-border px-3 py-2 text-left ${
                      highlight === row.id ? "bg-signal text-ground" : "bg-panel"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggle(row.id)}
                      aria-pressed={highlight === row.id}
                      className={`block w-full rounded-[2px] px-1 py-0.5 text-left text-xs font-bold ${
                        highlight === row.id ? "text-ground" : "text-ink-light hover:text-signal"
                      }`}
                    >
                      {SHORT[row.id]}
                    </button>
                  </th>
                  {OPEN_STATIONS.map((col) => {
                    if (row.id === col.id) {
                      return (
                        <td key={col.id} className="border-b border-border px-2 py-2 text-center text-muted">
                          —
                        </td>
                      );
                    }
                    const fare = fareBetween(row, col);
                    const flagged = isFlaggedPair(row, col);
                    const inHighlight = highlight === row.id || highlight === col.id;
                    return (
                      <td
                        key={col.id}
                        className={`border-b border-border px-2 py-2 text-center font-bold ${
                          flagged
                            ? "bg-amber/20 text-amber"
                            : inHighlight
                              ? "bg-signal/15 text-ink-light"
                              : "text-ink-light"
                        }`}
                        title={
                          flagged
                            ? "Chart prints a different fare each way for this pair — check the station board."
                            : `${row.name} → ${col.name}: ৳${cardMode ? cardFare(fare) : fare}`
                        }
                      >
                        {cardMode ? cardFare(fare) : fare}
                        {flagged && <span className="sr-only"> (chart discrepancy — see note below)</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-[2px] border-2 border-amber bg-amber/10 px-4 py-3 font-mono text-sm text-amber">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            One pair disagrees with itself: the printed chart shows Mirpur 11 → Shahbag at ৳
            {FARE_DISCREPANCY.chartFareAtoB} and Shahbag → Mirpur 11 at ৳{FARE_DISCREPANCY.chartFareBtoA},
            while the distance rule gives ৳{FARE_DISCREPANCY.ruleFare} both ways. {FARE_DISCREPANCY.note}
          </span>
        </p>
        <p className="mt-3 font-mono text-xs text-muted">
          Kamalapur fares are already on the official chart (৳100 from Uttara North, ৳20 from Motijheel) but
          the station is not open yet — it is not in this matrix.
        </p>
      </div>
    </section>
  );
}
