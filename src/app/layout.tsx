import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/LenisProvider";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const bangla = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://metrodhaka.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Metro Dhaka — MRT Line 6 Trip Planner",
  description:
    "Plan a trip on Dhaka's MRT Line 6. Pick two stations on the diagram, watch the train ride the route, get the real fare, stops and time from the published DMTCL chart.",
  openGraph: {
    title: "Metro Dhaka — MRT Line 6 Trip Planner",
    description:
      "Pick two stations on the line diagram, watch the train ride the route, get the real fare from the published DMTCL chart.",
    type: "website",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Metro Dhaka — MRT Line 6 Trip Planner",
    description:
      "Pick two stations on the line diagram, watch the train ride the route, get the real fare from the published DMTCL chart.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${bangla.variable}`}>
      <body className="grain min-h-screen bg-ground text-ink-light antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-signal focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:font-bold focus:text-ground"
        >
          Skip to content
        </a>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
