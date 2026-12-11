/**
 * MRT Line 6 — single source of truth for every number on the site.
 *
 * VERIFIED ON: 2026-12-11 (checked against the sources listed in SOURCES).
 * Every fare, time and station fact below comes from a cited DMTCL/DTCA
 * publication or a named report of one. Nothing here is invented.
 *
 * HOW TO UPDATE: if DMTCL changes the chart, change this file only, bump
 * VERIFIED_ON, and re-run the unit tests (they check all 240 directed pairs
 * against the rule + the one flagged discrepancy).
 */

export const VERIFIED_ON = "2026-12-11";

export const SOURCES = [
  {
    id: "dtca-fare-notice",
    label: "DTCA fare notice 35.02.0000.016.47.001.19-371 (8 Sep 2022), published by DMTCL",
    url: "https://dmtcl.gov.bd",
    covers: "Fare rule (৳5/km, ৳20 min, ৳100 max) and the full station fare matrix",
  },
  {
    id: "dmtcl-timetable",
    label: "DMTCL metro rail timetable (updated 1 Sep 2026)",
    url: "https://dmtcl.gov.bd",
    covers: "First/last train terminal times, Friday service, headways",
  },
  {
    id: "dmtcl-senior-fare",
    label: "DMTCL fare table for senior citizens and passengers with disabilities (25 May 2026)",
    url: "https://dmtcl.gov.bd",
    covers: "25% discount table (age 65+ / disability)",
  },
  {
    id: "tbs-kamalapur",
    label: "The Business Standard — Motijheel–Kamalapur expected to open in July next year (Oct 2026)",
    url: "https://www.tbsnews.net",
    covers: "Kamalapur July 2027 target (reported, not promised)",
  },
  {
    id: "bss-kamalapur",
    label: "BSS via DMTCL project director (17 Oct 2026)",
    url: "https://www.bssnews.net",
    covers: "Kamalapur civil works 84.85% (30 Sep 2026), E&M 58%",
  },
  {
    id: "railmate-chart",
    label: "RailMate BD — Dhaka Metro Rail fare table (reproduction of the DMTCL chart, Nov 2023)",
    url: "https://railmatebd.com/en/metro",
    covers: "Full 16×16 matrix as printed, incl. the Mirpur 11 ↔ Shahbag directional flag",
  },
  {
    id: "metropoth-chart",
    label: "MetroPoth — Dhaka Metro fare chart 2026 (checked against DMTCL/DTCA, 28 Oct 2026)",
    url: "https://metropoth.com/blog/dhaka-metro-rail-fare-chart",
    covers: "Full matrix reproduction, station order, landmarks, per-station first/last estimates",
  },
  {
    id: "rapidpass-official",
    label: "Rapid Pass (DTCA) — rapidpass.com.bd/about-us",
    url: "https://www.rapidpass.com.bd/en/about-us",
    covers: "Rapid Pass initial cost ৳400 (৳200 issuance + ৳200 credit)",
  },
] as const;

export interface Station {
  id: string;
  no: number;
  name: string;
  nameBn: string;
  landmarks: string;
  interchange?: string;
  status: "open" | "under-construction";
}

export const STATIONS: Station[] = [
  { id: "uttara-north", no: 1, name: "Uttara North", nameBn: "উত্তরা উত্তর", landmarks: "Northern terminal · Diabari depot", status: "open" },
  { id: "uttara-center", no: 2, name: "Uttara Center", nameBn: "উত্তরা সেন্টার", landmarks: "Uttara Model Town", status: "open" },
  { id: "uttara-south", no: 3, name: "Uttara South", nameBn: "উত্তরা দক্ষিণ", landmarks: "Southern Uttara", status: "open" },
  { id: "pallabi", no: 4, name: "Pallabi", nameBn: "পল্লবী", landmarks: "Mirpur residential & commercial area", status: "open" },
  { id: "mirpur-11", no: 5, name: "Mirpur 11", nameBn: "মিরপুর ১১", landmarks: "Residential area · shopping & healthcare", status: "open" },
  { id: "mirpur-10", no: 6, name: "Mirpur 10", nameBn: "মিরপুর ১০", landmarks: "Shah Ali Plaza · major intersection", interchange: "MRT Line 5 North (planned)", status: "open" },
  { id: "kazipara", no: 7, name: "Kazipara", nameBn: "কাজীপাড়া", landmarks: "Mirpur Road residential area", status: "open" },
  { id: "shewrapara", no: 8, name: "Shewrapara", nameBn: "শেওড়াপাড়া", landmarks: "Educational institutes", status: "open" },
  { id: "agargaon", no: 9, name: "Agargaon", nameBn: "আগারগাঁও", landmarks: "BICC · IDB Bhaban · National Museum of Science and Technology", status: "open" },
  { id: "bijoy-sarani", no: 10, name: "Bijoy Sarani", nameBn: "বিজয় সরণি", landmarks: "Novo Theatre · Military Museum · Parliament complex", status: "open" },
  { id: "farmgate", no: 11, name: "Farmgate", nameBn: "ফার্মগেট", landmarks: "Ananda Cinema · bus interchange", status: "open" },
  { id: "karwan-bazar", no: 12, name: "Karwan Bazar", nameBn: "কারওয়ান বাজার", landmarks: "Bashundhara City · Pan Pacific Sonargaon · wholesale market", interchange: "MRT Line 5 South (planned)", status: "open" },
  { id: "shahbag", no: 13, name: "Shahbag", nameBn: "শাহবাগ", landmarks: "National Museum · BSMMU · universities & hospitals", status: "open" },
  { id: "dhaka-university", no: 14, name: "Dhaka University", nameBn: "ঢাকা বিশ্ববিদ্যালয়", landmarks: "TSC · Curzon Hall · Dhaka Medical College", status: "open" },
  { id: "bangladesh-secretariat", no: 15, name: "Bangladesh Secretariat", nameBn: "বাংলাদেশ সচিবালয়", landmarks: "Baitul Mukarram · National Press Club · High Court", status: "open" },
  { id: "motijheel", no: 16, name: "Motijheel", nameBn: "মতিঝিল", landmarks: "Shapla Chattar · Bangladesh Bank · financial district", status: "open" },
  { id: "kamalapur", no: 17, name: "Kamalapur", nameBn: "কমলাপুর", landmarks: "Kamalapur railway station", interchange: "MRT Line 1 (planned)", status: "under-construction" },
];

export const OPEN_STATIONS = STATIONS.filter((s) => s.status === "open");

export const LINE = {
  name: "MRT Line 6",
  nameBn: "এমআরটি লাইন ৬",
  /** Official colour on the DMTCL route map (Wikipedia infobox + NamuWiki + MetroPoth network map all agree). */
  colour: "#006747",
  lengthKmOpen: 20.1,
  lengthKmTotal: 21.26,
  extensionKm: 1.16,
} as const;

/**
 * Fare rule — verified from two sources (DTCA notice via MetroPoth +
 * SmartRoute BD): fares are ৳5/km, minimum ৳20, maximum ৳100.
 * stops = number of stations travelled (difference in station numbers).
 */
export function fareByStops(stops: number): number {
  if (stops <= 0) return 0;
  if (stops <= 2) return 20;
  if (stops <= 4) return 30;
  if (stops <= 6) return 40;
  if (stops === 7) return 50;
  if (stops <= 9) return 60;
  if (stops === 10) return 70;
  if (stops <= 12) return 80;
  if (stops <= 14) return 90;
  return 100;
}

/**
 * KNOWN CHART DISCREPANCY — carry it, don't smooth it.
 * The DMTCL chart as reproduced by RailMate BD prints Mirpur 11 → Shahbag
 * at ৳60 one way and ৳50 the other (8 stops; the distance rule gives ৳60).
 * MetroPoth's reproduction prints ৳50 both ways — the reproductions disagree
 * with each other, which is itself the point. The build shows the rule fare
 * with the flag, and tells riders to check the station board.
 */
export const FARE_DISCREPANCY = {
  a: "mirpur-11",
  b: "shahbag",
  ruleFare: 60,
  chartFareAtoB: 60,
  chartFareBtoA: 50,
  note: "The printed chart shows a different fare each way for this pair — check the station board.",
} as const;

/** 10% off with an MRT Pass or Rapid Pass (DMTCL). Exact for every chart fare. */
export const CARD_DISCOUNT = 0.1;

/** 25% off, age 65+ / disability — DMTCL fare table, 25 May 2026 (rounded to nearest ৳5). */
export const SENIOR_FARES: Record<number, number> = {
  20: 15, 30: 20, 40: 30, 50: 35, 60: 45, 70: 50, 80: 60, 90: 65, 100: 75,
};

/** Travel time: ~2.5 minutes per stop (DMTCL timetable, via MetroPoth). Estimates only. */
export const MINUTES_PER_STOP = 2.5;

/** Terminal times — DMTCL timetable (updated 1 Sep 2026), re-confirmed Nov 2026. */
export const TIMETABLE = {
  weekday: {
    southbound: { first: "06:30", last: "21:50" }, // from Uttara North
    northbound: { first: "07:15", last: "22:30" }, // from Motijheel
  },
  friday: {
    southbound: { first: "15:00", last: "21:50" },
    northbound: { first: "15:20", last: "22:30" },
  },
} as const;

export type DayType = keyof typeof TIMETABLE;
export type Direction = "southbound" | "northbound";

export const PASSES = [
  {
    id: "mrt-pass",
    name: "MRT Pass",
    issuer: "DMTCL",
    upfront: 500,
    deposit: 200,
    credit: 300,
    validityYears: 10,
    note: "Metro only. Sold at station ticket counters with a registration form.",
  },
  {
    id: "rapid-pass",
    name: "Rapid Pass",
    issuer: "DTCA",
    upfront: 400,
    deposit: 200,
    credit: 200,
    validityYears: 10,
    note: "One card for metro, buses and more. Sold at stations, Dutch-Bangla Bank branches and bus counters.",
  },
] as const;

export const KAMALAPUR = {
  target: "July 2027",
  targetStatus: "reported" as const,
  civilWorksPct: 84.85,
  civilWorksAsOf: "30 Sep 2026",
  emWorksPct: 58,
  fareFromUttaraNorth: 100,
  fareFromMotijheel: 20,
} as const;

/** Future lines — DMTCL published plans. Every year is a target, never a promise. */
export const FUTURE_LINES = [
  { line: "MRT Line 1", route: "Airport → Kamalapur (underground)", target: "December 2033", interchange: "Kamalapur" },
  { line: "MRT Line 5 North", route: "Hemayetpur → Bhatara", target: "December 2032", interchange: "Mirpur 10" },
  { line: "MRT Line 5 South", route: "Gabtoli → Dasherkandi", target: "August 2033", interchange: "Karwan Bazar" },
] as const;
