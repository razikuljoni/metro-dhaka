import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MapPin, TriangleAlert } from "lucide-react";
import { KAMALAPUR, OPEN_STATIONS, STATIONS, VERIFIED_ON } from "@/lib/data/mrt6";
import { firstLastAtStation, planTrip, stationById } from "@/lib/fare";

export function generateStaticParams() {
  return STATIONS.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const station = stationById(id);
  if (!station) return { title: "Station not found — Metro Dhaka" };
  return {
    title: `${station.name} station — MRT Line 6 — Metro Dhaka`,
    description: `Fares, first and last trains, and what's nearby at ${station.name} (${station.nameBn}) on Dhaka's MRT Line 6.`,
  };
}

export default async function StationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const station = stationById(id);
  if (!station) notFound();

  const isOpen = station.status === "open";
  const southFirstLast = firstLastAtStation(station, "southbound");
  const northFirstLast = firstLastAtStation(station, "northbound");
  const southFirstLastFri = firstLastAtStation(station, "southbound", "friday");
  const northFirstLastFri = firstLastAtStation(station, "northbound", "friday");

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-14">
      <Link
        href="/#stations"
        className="inline-flex items-center gap-2 font-mono text-sm font-bold text-muted transition-colors hover:text-signal"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All stations
      </Link>

      <p className="mt-8 font-mono text-xs font-bold tracking-[0.3em] text-signal">
        MRT LINE 6 · STOP {String(station.no).padStart(2, "0")} / 17
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink-light md:text-6xl">{station.name}</h1>
      <p className="mt-2 font-bangla text-2xl text-muted">{station.nameBn}</p>
      <p className="mt-4 flex max-w-xl items-start gap-2 leading-relaxed text-muted">
        <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
        {station.landmarks}
      </p>
      {station.interchange && (
        <p className="mt-3 inline-block rounded-[2px] border-2 border-amber bg-amber/10 px-3 py-1.5 font-mono text-xs font-bold text-amber">
          INTERCHANGE (PLANNED): {station.interchange}
        </p>
      )}

      {!isOpen && (
        <div className="mt-8 rounded-[2px] border-2 border-amber bg-amber/10 p-5">
          <p className="flex items-start gap-2 font-mono text-sm font-bold text-amber">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Not open yet — reported target {KAMALAPUR.target}
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Kamalapur is the line&rsquo;s 17th station, 1.16 km past Motijheel next to Kamalapur railway
            station. Civil works were {KAMALAPUR.civilWorksPct}% complete as of {KAMALAPUR.civilWorksAsOf}
            (electrical &amp; mechanical {KAMALAPUR.emWorksPct}%). The July 2027 date is a reported target from
            The Business Standard (Oct 2026) — not a promise. Until it opens, Motijheel is the nearest station.
            Fares are already on the official chart: ৳{KAMALAPUR.fareFromUttaraNorth} from Uttara North, ৳
            {KAMALAPUR.fareFromMotijheel} from Motijheel.
          </p>
        </div>
      )}

      {isOpen && (
        <>
          <section aria-labelledby="times-heading" className="mt-10">
            <h2 id="times-heading" className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink-light">
              <Clock className="h-5 w-5 text-signal" aria-hidden="true" /> First &amp; last trains
            </h2>
            <div className="mt-4 grid gap-px overflow-hidden rounded-[2px] border-2 border-border bg-border md:grid-cols-2">
              {[
                { label: "TOWARD MOTIJHEEL", times: southFirstLast, timesFri: southFirstLastFri },
                { label: "TOWARD UTTARA NORTH", times: northFirstLast, timesFri: northFirstLastFri },
              ].map((d) => (
                <div key={d.label} className="bg-panel p-5">
                  <p className="font-mono text-xs font-bold tracking-widest text-muted">{d.label}</p>
                  {d.times ? (
                    <dl className="mt-3 space-y-2 font-mono text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">First train (Sat–Thu)</dt>
                        <dd className="font-bold text-ink-light">{d.times.first}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">First train (Friday)</dt>
                        <dd className="font-bold text-ink-light">{d.timesFri?.first ?? "—"}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">Last train (every day)</dt>
                        <dd className="font-bold text-ink-light">{d.times.last}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="mt-3 font-mono text-sm text-muted">No trains in this direction from here — this is the terminus.</p>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              DMTCL publishes times only at the two termini; times here are estimates at ~2.5 min/stop from
              the terminal timetable (updated 1 Sep 2026). Arrive a few minutes early, especially for the last
              train. Holidays change the timetable.
            </p>
          </section>

          <section aria-labelledby="fares-heading" className="mt-12">
            <h2 id="fares-heading" className="text-2xl font-bold tracking-tight text-ink-light">
              Fares from {station.name}
            </h2>
            <div className="mt-4 overflow-x-auto rounded-[2px] border-2 border-border">
              <table className="w-full border-collapse font-mono text-sm">
                <caption className="sr-only">Fares from {station.name} to every other station.</caption>
                <thead>
                  <tr className="bg-panel text-left text-xs font-bold tracking-widest text-muted">
                    <th scope="col" className="border-b border-border px-4 py-2">TO</th>
                    <th scope="col" className="border-b border-border px-4 py-2">STOPS</th>
                    <th scope="col" className="border-b border-border px-4 py-2">TIME</th>
                    <th scope="col" className="border-b border-border px-4 py-2">SINGLE</th>
                    <th scope="col" className="border-b border-border px-4 py-2">WITH CARD</th>
                    <th scope="col" className="border-b border-border px-4 py-2">AGE 65+ / DISABILITY</th>
                  </tr>
                </thead>
                <tbody>
                  {OPEN_STATIONS.filter((s) => s.id !== station.id).map((dest) => {
                    const trip = planTrip(station.id, dest.id)!;
                    return (
                      <tr key={dest.id} className="border-b border-border odd:bg-surface/40">
                        <td className="px-4 py-2 font-bold text-ink-light">
                          <Link href={`/station/${dest.id}`} className="hover:text-signal">
                            {dest.name}
                          </Link>
                          {trip.flagged && (
                            <span className="ml-2 rounded-[2px] bg-amber/20 px-1.5 py-0.5 text-[11px] font-bold text-amber">
                              CHART FLAG
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-muted">{trip.stops}</td>
                        <td className="px-4 py-2 text-muted">~{trip.minutes} min</td>
                        <td className="px-4 py-2 font-bold text-ink-light">৳{trip.fare}</td>
                        <td className="px-4 py-2 text-muted">৳{trip.cardFare}</td>
                        <td className="px-4 py-2 text-muted">৳{trip.seniorFare}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              Fares from the DMTCL chart (DTCA notice, 8 Sep 2022), verified {VERIFIED_ON}. Card fares are 10%
              off; age 65+ / disability fares are 25% off per the DMTCL table of 25 May 2026.
            </p>
          </section>
        </>
      )}

      <p className="mt-12 border-t border-border pt-4 font-mono text-xs text-muted">
        <Link href="/method" className="text-signal hover:underline">
          How every number on this page was verified →
        </Link>
      </p>
    </main>
  );
}
