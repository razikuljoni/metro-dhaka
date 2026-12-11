import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms — Metro Dhaka",
  description: "Metro Dhaka is an independent demo. Fares and times are planning aids, not live service information.",
};

export default function TermsPage() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-10 md:px-8 md:py-14">
      <h1 className="text-4xl font-bold tracking-tight text-ink-light">Terms</h1>
      <p className="mt-4 leading-relaxed text-muted">
        Metro Dhaka is an independent demo and is not affiliated with Dhaka Mass Transit Company Limited
        (DMTCL) or the Dhaka Transport Coordination Authority (DTCA). Fares, times and station information
        are planning aids taken from published DMTCL/DTCA documents, verified on the date shown on the Method
        page. Service can change — always check the fare board and timetable at the station, and dmtcl.gov.bd
        for the current schedule, before you travel.
      </p>
      <p className="mt-4 leading-relaxed text-muted">
        The Kamalapur opening date is a reported target, not a promise. Future lines are published plans,
        not open service. Nothing on this site is a ticket, a booking, or a guarantee of service.
      </p>
    </main>
  );
}
