import Link from "next/link";
import { STATIONS } from "@/lib/data/mrt6";
import { fareBetween, stationById } from "@/lib/fare";

/** Home-page index of all 16 stations + the coming-soon Kamalapur card. */
export function StationIndex() {
  const uttaraNorth = stationById("uttara-north")!;
  return (
    <section id="stations" aria-labelledby="stations-heading" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <p className="font-mono text-xs font-bold tracking-[0.3em] text-signal">STATION GUIDES · 16 OPEN + 1 COMING</p>
        <h2 id="stations-heading" className="mt-3 text-3xl font-bold tracking-tight text-ink-light md:text-5xl">
          Every stop, on the record.
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          Bangla name, what&rsquo;s nearby, first and last trains, and every fare from that station. Tap a
          station for its full guide.
        </p>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-[2px] border-2 border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {STATIONS.map((s) => {
            const open = s.status === "open";
            const fare = open ? fareBetween(uttaraNorth, s) : null;
            return (
              <li key={s.id} className={open ? "bg-panel" : "bg-panel/60"}>
                <Link
                  href={`/station/${s.id}`}
                  className="block h-full p-5 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-signal"
                >
                  <p className="flex items-center justify-between font-mono text-xs font-bold tracking-widest text-muted">
                    <span>{String(s.no).padStart(2, "0")}</span>
                    {open ? <span>৳{fare} FROM NORTH</span> : <span className="text-amber">COMING 2027</span>}
                  </p>
                  <p className="mt-3 text-lg font-bold leading-tight text-ink-light">{s.name}</p>
                  <p className="font-bangla text-sm text-muted">{s.nameBn}</p>
                  <p className="mt-2 text-sm leading-snug text-muted">{s.landmarks}</p>
                  {s.interchange && (
                    <p className="mt-2 font-mono text-[11px] font-bold text-amber">⇄ {s.interchange}</p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
