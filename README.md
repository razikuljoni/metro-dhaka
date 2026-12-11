# Metro Dhaka — MRT Line 6 Trip Planner

An interactive trip planner for Dhaka's MRT Line 6. Pick two stations on the
line diagram, a train rides the route, and the fare comes straight from the
published DMTCL chart. Dark-first transit-diagram design, GSAP-only motion,
no backend, no API calls — every number is static data, verified by hand.

**Live demo:** none yet — run it locally (`npm run dev`) or deploy the
`next start` build. Canonical URL defaults to `https://metrodhaka.app`
(override with `NEXT_PUBLIC_SITE_URL`).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm test           # Vitest unit tests (fare matrix + planner logic)
npm run test:e2e   # Playwright (desktop 1280px + mobile 360px, axe clean)
```

Node 20+ required. No environment variables, no secrets, no database.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript strict
- Tailwind CSS 4 (`@theme` tokens in `src/app/globals.css`)
- **GSAP only** — `gsap` + `@gsap/react` + `lenis`. No Motion/framer-motion.
- lucide-react icons. Fonts via `next/font/google` (Space Grotesk, JetBrains
  Mono, Hind Siliguri). No raster images — diagram, train and all visuals are
  SVG/CSS.

## What it does

1. **Loader** — the line draws itself (DrawSVG), stations tick on in order.
2. **Hero planner** — the living line diagram is the interface: tap stations
   on the diagram (or use the list pickers), a train rides the SVG path
   between them (MotionPath), fare/stops/time counters tick up in sync.
   Default trip: Mirpur 10 → Motijheel, ৳70, 10 stops, ~25 min.
3. **The Ride** — pinned ScrollTrigger section on desktop: scrolling scrubs
   the train down the full line, station cards crossfade per stop. On mobile:
   tap-to-ride, no pinning.
4. **Fare matrix** — the full 16×16 chart. Tap a station to highlight its
   row and column; toggle card fares (10% off). The one pair the chart prints
   differently in each direction is flagged amber, inline.
5. **Station guides** — all 17 stations (`/station/[id]`): Bangla name,
   landmarks, first/last trains both directions (Fridays included),
   fares-from-here table with card + senior fares.
6. **Rapid Pass calculator** — MRT Pass (৳500) vs Rapid Pass (৳400), 10% off,
   break-even trips counted against the ৳200 refundable deposit only (the
   preloaded credit is spendable fare, not a cost).
7. **Line status** — Kamalapur extension (reported target July 2027, civil
   works 84.85% as of 30 Sep 2026) and the three planned future lines, all
   labelled targets, never promises.
8. **Method page** (`/method`) — every number's source, the "verified on"
   stamp, the chart discrepancy explained, and what to re-check.

Plus: custom 404, `/privacy`, `/terms`, sitemap, robots, OG image, skip link,
axe-clean pages, no overflow at 360px.

## Design system

Dark-first transit diagram. Ground `#0A0D0F`, surface `#12181C`, panel
`#171E24`, paper panels `#F2F0EA`, ink `#0A0D0F` on light / `#EDEDE8` on
dark. Signal accent `#00C2A8`. Alert amber `#FFB020`, danger `#E5484D`
(closed/coming-soon only). **Line colour: DMTCL green `#006747`** — verified
from the DMTCL route map via three agreeing sources. Type: Space Grotesk
(display), JetBrains Mono (all data — fares, times, station codes, tabular
numerals), Hind Siliguri (Bangla station names). Radius 2px (diagrammatic, not
pill-soft). Texture: fine blueprint grid + film grain, restrained. No
stickers, no chunky display font, no bright field colour, no bouncy springs —
motion is mechanical and precise (`power2`/`power3`, short durations).

## GSAP system

One central registration module, `src/lib/gsap.ts`
(`gsap.registerPlugin(ScrollTrigger, useGSAP, DrawSVGPlugin, MotionPathPlugin, SplitText)`).
All animations live inside `useGSAP` with `{ scope }` so Strict Mode
double-mounts clean up via `ctx.revert()`. `gsap.matchMedia()` branches
desktop / mobile / reduced-motion. Lenis is synced to ScrollTrigger on the same
frame (`src/components/LenisProvider.tsx`), skipped under reduced motion, with
`ScrollTrigger.refresh()` after `document.fonts.ready`. Reduced motion: no
train animation, no pins, no reveals — content renders fully and statically.

## Data — verified, not invented

All data lives in one versioned file, `src/lib/data/mrt6.ts`, with
`VERIFIED_ON = "2026-12-11"` and a `SOURCES` list. Fare logic in
`src/lib/fare.ts` is covered by 39 Vitest tests, including all 240 directed
fare pairs checked against the rule.

| Fact | Source (checked 2026-12-11) |
| --- | --- |
| Station order, 16 open + Kamalapur under construction | MetroPoth, RailMateBD, SmartRouteBD, Salmon Developers, mapa-metro |
| Fare rule (20–100 ৳ by stops) + full chart | DTCA fare notice 8 Sep 2022 via MetroPoth + RailMateBD reproductions |
| Line colour green `#006747` | Wikipedia MRT Line 6 infobox, NamuWiki, MetroPoth future-lines page |
| First/last trains (Sat–Thu 06:30/07:15 first, 21:50/22:30 last; Fri from 15:00/15:20) | DMTCL timetable updated 1 Sep 2026, re-confirmed Nov 2026 (MetroPoth schedule page, jagonews24 citing DMTCL) |
| MRT Pass ৳500 (৳200 deposit + ৳300 credit); Rapid Pass ৳400 (৳200 + ৳200) | Official rapidpass.com.bd About page; DMTCL MRT Pass terms |
| 10% card discount; senior/disability 25% off | DMTCL fare table 25 May 2026 |
| Kamalapur target July 2027, civil 84.85% (30 Sep 2026), E&M 58%, 1.16 km | The Business Standard Oct 2026; BSS 17 Oct 2026; Observer BD |
| Future lines 1 / 5 North / 5 South + targets | DMTCL published plans (via MetroPoth) |
| Online card top-up since 25 Nov 2025 | The Daily Star |

**Estimates, labelled as such:** per-station first/last times (~2.5 min/stop
from the terminal departures — DMTCL publishes terminal times only) and all
trip times (stops × 2.5 min). End to end: ~38 min by that estimate;
mapa-metro lists 33 min 36 s as the scheduled runtime — a different number
with a different meaning, noted on the Method page.

**The one discrepancy, flagged everywhere it appears:** Mirpur 11 ↔ Shahbag
is 8 stops, so the rule says ৳60 both ways. RailMateBD's reproduction of the
DMTCL chart prints ৳60 one way and ৳50 the other, with a footnote to check
the station board; MetroPoth's reproduction prints ৳50 both ways. The build
shows the ৳60 rule fare, flags the pair amber, and tells riders to check the
fare board. See `/method`.

**Left out as unverified:** dhakametrorail.org's last-train times (21:30 /
22:10) contradict DMTCL and are not used. A 30% card-discount claim found in
one article is wrong/stale — the current figure is 10%.

**The crowded field, stated honestly:** four trip planners for this line
already exist — MetroPoth (web + apps), Metro Live Dhaka (iOS), MetroX
(Android), MetroGo BD (Android). This site is not the first planner and never
claims to be. What it does differently: the line diagram is the interface, a
train rides the route you pick, the whole journey is a scroll, and the fare
data carries its own integrity story — one versioned data file, 240
unit-tested pairs, and one discrepancy flagged instead of smoothed over.

## Budgets (stated, not yet measured)

Lighthouse 90+, LCP < 2.5 s, CLS < 0.1, INP < 200 ms — measure on the
deployed URL; these numbers have not been measured yet and are not claimed.

## Launch checklist

Sitemap + robots ✓ · Privacy + Terms pages ✓ · Cookie banner N/A (no cookies
or tracking) · No secrets in code ✓ · OG image ✓ · HTTPS (host default) ✓ ·
Mobile responsive ✓ · Meta titles/descriptions ✓ · Custom 404 ✓ · Alt text /
aria labels ✓ · No raster images (all SVG/CSS) ✓ · Contrast check (axe) ✓ ·
Favicon (own line-diagram mark) ✓ · Broken-link check ✓ · Forms N/A (no
forms) · Analytics N/A (none installed).
