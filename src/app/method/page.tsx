import type { Metadata } from "next";
import Link from "next/link";
import { SOURCES, VERIFIED_ON } from "@/lib/data/mrt6";

export const metadata: Metadata = {
  title: "Method — Metro Dhaka",
  description:
    "Every fare, time and station fact on Metro Dhaka, its source, and what to re-check. The one chart discrepancy, explained.",
};

export default function MethodPage() {
  return (
    <main id="main" className="mx-auto max-w-4xl px-4 py-10 md:px-8 md:py-14">
      <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">METHOD · HOW EVERY NUMBER WAS CHECKED</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink-light md:text-5xl">Show your work.</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Metro Dhaka has no live feed and no API. Every number on the site comes from a published DMTCL or
        DTCA document, or a named report of one, checked on <strong className="text-ink-light">{VERIFIED_ON}</strong>.
        If a fact could not be verified from a cited source, it is labelled estimated or left out.
      </p>

      <section aria-labelledby="sources-heading" className="mt-10">
        <h2 id="sources-heading" className="text-2xl font-bold tracking-tight text-ink-light">Sources</h2>
        <div className="mt-4 overflow-x-auto rounded-[2px] border-2 border-border">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-panel text-left font-mono text-xs font-bold tracking-widest text-muted">
                <th scope="col" className="border-b border-border px-4 py-2">SOURCE</th>
                <th scope="col" className="border-b border-border px-4 py-2">WHAT IT COVERS</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.id} className="border-b border-border align-top odd:bg-surface/40">
                  <td className="px-4 py-3">
                    <a href={s.url} target="_blank" rel="noreferrer" className="font-bold text-signal hover:underline">
                      {s.label}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-muted">{s.covers}</td>
                </tr>
              ))}
              <tr className="border-b border-border align-top odd:bg-surface/40">
                <td className="px-4 py-3">
                  <span className="font-bold text-ink-light">The Daily Star — online recharge for metro rail cards (25 Nov 2025)</span>
                </td>
                <td className="px-4 py-3 text-muted">Online top-up launch date for MRT/Rapid Pass</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="discrepancy-heading" className="mt-12">
        <h2 id="discrepancy-heading" className="text-2xl font-bold tracking-tight text-ink-light">
          The one chart discrepancy
        </h2>
        <p className="mt-3 leading-relaxed text-muted">
          Mirpur 11 and Shahbag are 8 stops apart, so the distance rule (8–9 stops = ৳60) says the fare is
          ৳60 both ways. The printed chart disagrees with itself: RailMate BD&rsquo;s reproduction of the
          DMTCL chart prints ৳60 from Mirpur 11 to Shahbag and ৳50 the other way, with a footnote telling
          riders to check the station board. MetroPoth&rsquo;s reproduction prints ৳50 both ways. Two
          reproductions of the same chart disagree — so the site shows the ৳60 rule fare, flags the pair
          amber everywhere it appears, and tells you to check the fare board at the station. If DMTCL
          reprints the chart, this is the first number to re-check.
        </p>
      </section>

      <section aria-labelledby="times-heading" className="mt-12">
        <h2 id="times-heading" className="text-2xl font-bold tracking-tight text-ink-light">
          Times: what is published, what is estimated
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted">
          <li>
            DMTCL publishes first and last trains only at the two termini (Uttara North 06:30 / 21:50,
            Motijheel 07:15 / 22:30; Fridays from 15:00 / 15:20). Per-station times on this site are estimates
            at ~2.5 minutes per stop from those terminal departures, and are labelled estimated wherever they
            appear.
          </li>
          <li>
            Trip times are the same estimate: stops × 2.5 minutes, rounded. End to end that gives ~38
            minutes. One source (mapa-metro.com) lists 33 minutes 36 seconds as the scheduled runtime — a
            different number with a different meaning (scheduled run time, not the per-stop estimate), so the
            site uses the 2.5-minute rule and says so.
          </li>
          <li>
            One guide site (dhakametrorail.org) lists last trains at 21:30 / 22:10, contradicting DMTCL&rsquo;s
            21:50 / 22:30. Those figures are not used anywhere on this site.
          </li>
        </ul>
      </section>

      <section aria-labelledby="cards-heading" className="mt-12">
        <h2 id="cards-heading" className="text-2xl font-bold tracking-tight text-ink-light">
          Two cards, two prices
        </h2>
        <p className="mt-3 leading-relaxed text-muted">
          The MRT Pass (DMTCL, metro only) costs ৳500: a ৳200 refundable deposit plus ৳300 of credit. The
          Rapid Pass (DTCA, works across metro, buses and more) costs ৳400: a ৳200 deposit plus ৳200 of
          credit. Both take 10% off every trip. Some guides quote ৳500 for the Rapid Pass — that is the MRT
          Pass price, and the site does not repeat the error. One older article claims a 30% card discount;
          DMTCL&rsquo;s current figure is 10%.
        </p>
      </section>

      <section aria-labelledby="field-heading" className="mt-12">
        <h2 id="field-heading" className="text-2xl font-bold tracking-tight text-ink-light">
          The crowded field, stated honestly
        </h2>
        <p className="mt-3 leading-relaxed text-muted">
          Four trip planners for this line already exist: MetroPoth (web + apps), Metro Live Dhaka (iOS),
          MetroX (Android) and MetroGo BD (Android). This site is not the first planner and never claims to
          be. What it does differently: the line diagram is the interface, a train rides the route you pick,
          the whole journey is a scroll, and the fare data carries its own integrity story — one versioned
          data file, 240 unit-tested pairs, and one discrepancy flagged instead of smoothed over.
        </p>
      </section>

      <section aria-labelledby="recheck-heading" className="mt-12">
        <h2 id="recheck-heading" className="text-2xl font-bold tracking-tight text-ink-light">What to re-check</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted">
          <li>Fares, if DMTCL reprints the chart (last change: DTCA notice, 8 Sep 2022).</li>
          <li>First/last trains, if DMTCL retimes the service (current timetable: 1 Sep 2026).</li>
          <li>Kamalapur opening — the July 2027 target has already slipped three times.</li>
          <li>The Mirpur 11 ↔ Shahbag pair, against the station fare board.</li>
        </ul>
        <p className="mt-6 border-t border-border pt-4 font-mono text-xs text-muted">
          <Link href="/" className="text-signal hover:underline">
            ← Back to the planner
          </Link>
        </p>
      </section>
    </main>
  );
}
