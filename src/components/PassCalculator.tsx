"use client";

import { useState } from "react";
import { OPEN_STATIONS, PASSES } from "@/lib/data/mrt6";
import { breakEvenTrips, cardFare, planTrip } from "@/lib/fare";

/**
 * Rapid Pass / MRT Pass calculator.
 * Honest math: the preloaded credit is spendable fare, not a cost — so the
 * break-even counts only the refundable ৳200 deposit against the 10% saving.
 */
export function PassCalculator() {
  const [passId, setPassId] = useState<string>("mrt-pass");
  const [fromId, setFromId] = useState("mirpur-10");
  const [toId, setToId] = useState("motijheel");
  const [tripsPerWeek, setTripsPerWeek] = useState(10);

  const pass = PASSES.find((p) => p.id === passId)!;
  const trip = planTrip(fromId, toId);
  const fare = trip?.fare ?? 0;
  const savingPerTrip = fare - cardFare(fare);
  const monthlySaving = Math.round(tripsPerWeek * 4.33 * savingPerTrip);
  const breakEven = breakEvenTrips(pass.deposit, fare);
  const breakEvenWeeks = savingPerTrip > 0 ? Math.ceil(breakEven / Math.max(tripsPerWeek, 1)) : 0;

  return (
    <section id="pass" aria-labelledby="pass-heading" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">RAPID PASS CALCULATOR</p>
        <h2 id="pass-heading" className="mt-3 text-3xl font-bold tracking-tight text-ink-light md:text-5xl">
          Is a card worth it for you?
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          Both cards take 10% off every trip. The honest maths: the preloaded credit is money you spend on
          fares anyway — only the ৳200 deposit is a real cost, and it is refundable.
        </p>

        <div className="mt-8 grid gap-px overflow-hidden rounded-[2px] border-2 border-border bg-border md:grid-cols-2">
          <div className="bg-panel p-6">
            <fieldset>
              <legend className="font-mono text-xs font-bold tracking-widest text-muted">PICK A CARD</legend>
              <div className="mt-3 space-y-2">
                {PASSES.map((p) => (
                  <label
                    key={p.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-[2px] border-2 p-4 ${
                      passId === p.id ? "border-signal bg-surface" : "border-border bg-surface/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pass"
                      value={p.id}
                      checked={passId === p.id}
                      onChange={() => setPassId(p.id)}
                      className="mt-1 accent-[#00C2A8]"
                    />
                    <span>
                      <span className="block font-bold text-ink-light">
                        {p.name} · ৳{p.upfront}
                      </span>
                      <span className="mt-1 block font-mono text-sm text-muted">
                        {p.issuer} · ৳{p.deposit} refundable deposit + ৳{p.credit} credit · valid {p.validityYears} years
                      </span>
                      <span className="mt-1 block text-sm text-muted">{p.note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <label>
                <span className="mb-1 block font-mono text-xs font-bold tracking-widest text-muted">YOUR USUAL TRIP — FROM</span>
                <select
                  value={fromId}
                  onChange={(e) => setFromId(e.target.value)}
                  className="w-full rounded-[2px] border-2 border-border bg-surface px-3 py-2.5 font-mono text-sm text-ink-light"
                >
                  {OPEN_STATIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="mb-1 block font-mono text-xs font-bold tracking-widest text-muted">TO</span>
                <select
                  value={toId}
                  onChange={(e) => setToId(e.target.value)}
                  className="w-full rounded-[2px] border-2 border-border bg-surface px-3 py-2.5 font-mono text-sm text-ink-light"
                >
                  {OPEN_STATIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="mt-6 block">
              <span className="mb-1 flex justify-between font-mono text-xs font-bold tracking-widest text-muted">
                <span>TRIPS PER WEEK</span>
                <span className="text-ink-light">{tripsPerWeek}</span>
              </span>
              <input
                type="range"
                min={1}
                max={14}
                value={tripsPerWeek}
                onChange={(e) => setTripsPerWeek(Number(e.target.value))}
                className="w-full accent-[#00C2A8]"
                aria-label="Trips per week"
              />
              <span className="mt-1 flex justify-between font-mono text-[11px] text-muted">
                <span>1 (once a week)</span>
                <span>14 (twice a day)</span>
              </span>
            </label>
          </div>

          <div className="bg-panel p-6" aria-live="polite">
            {trip ? (
              <>
                <p className="font-mono text-xs font-bold tracking-widest text-muted">YOUR TRIP</p>
                <p className="mt-2 text-xl font-bold text-ink-light">
                  {trip.from.name} → {trip.to.name}
                </p>
                <p className="mt-1 font-mono text-sm text-muted">
                  ৳{trip.fare} single · {trip.stops} stops · ~{trip.minutes} min
                </p>
                <dl className="mt-6 space-y-4 border-t border-border pt-5">
                  <div className="flex justify-between gap-4 font-mono">
                    <dt className="text-muted">You save per trip</dt>
                    <dd className="text-xl font-bold text-signal">৳{savingPerTrip}</dd>
                  </div>
                  <div className="flex justify-between gap-4 font-mono">
                    <dt className="text-muted">You save per month</dt>
                    <dd className="text-xl font-bold text-signal">~৳{monthlySaving}</dd>
                  </div>
                  <div className="flex justify-between gap-4 font-mono">
                    <dt className="text-muted">Deposit recovered after</dt>
                    <dd className="text-xl font-bold text-ink-light">{breakEven} trips</dd>
                  </div>
                  <div className="flex justify-between gap-4 font-mono">
                    <dt className="text-muted">That is about</dt>
                    <dd className="text-xl font-bold text-ink-light">
                      {breakEvenWeeks} {breakEvenWeeks === 1 ? "week" : "weeks"}
                    </dd>
                  </div>
                </dl>
                <p className="mt-5 text-sm leading-relaxed text-muted">
                  After that, every trip is 10% cheaper for the card&rsquo;s {pass.validityYears}-year life —
                  and you can hand the card back for the ৳{pass.deposit} deposit. Online top-up has been
                  available since 25 November 2025 (register at rapidpass.com.bd, then tap the card on a
                  station machine).
                </p>
              </>
            ) : (
              <p className="font-mono text-sm text-muted">Pick two different stations to see the maths.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
