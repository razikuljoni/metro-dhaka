import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy — Metro Dhaka",
  description: "Metro Dhaka collects nothing. No accounts, no cookies, no tracking, no analytics.",
};

export default function PrivacyPage() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-10 md:px-8 md:py-14">
      <h1 className="text-4xl font-bold tracking-tight text-ink-light">Privacy</h1>
      <p className="mt-4 leading-relaxed text-muted">
        Metro Dhaka is a static demo site. It sets no cookies, runs no analytics, and collects no personal
        data. Your from/to picks, trips per week and card choice live only in your browser while the page is
        open — nothing is sent to a server, because there is no server and no API call anywhere on the site.
      </p>
      <p className="mt-4 leading-relaxed text-muted">
        The site links out to DMTCL, DTCA and news sources on the Method page. Those sites have their own
        privacy policies.
      </p>
    </main>
  );
}
