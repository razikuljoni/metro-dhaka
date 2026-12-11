import {
  CARD_DISCOUNT,
  FARE_DISCREPANCY,
  MINUTES_PER_STOP,
  OPEN_STATIONS,
  SENIOR_FARES,
  STATIONS,
  TIMETABLE,
  fareByStops,
  type DayType,
  type Direction,
  type Station,
} from "./data/mrt6";

export function stationById(id: string): Station | undefined {
  return STATIONS.find((s) => s.id === id);
}

export function stopsBetween(a: Station, b: Station): number {
  return Math.abs(a.no - b.no);
}

/**
 * Single-journey fare between two open stations.
 * The distance rule, except the one flagged chart discrepancy, which is
 * encoded exactly as printed (60 one way, 50 the other).
 */
export function fareBetween(a: Station, b: Station): number {
  const pair = [a.id, b.id].sort().join("|");
  const flagged = [FARE_DISCREPANCY.a, FARE_DISCREPANCY.b].sort().join("|");
  if (pair === flagged) {
    return a.id === FARE_DISCREPANCY.a ? FARE_DISCREPANCY.chartFareAtoB : FARE_DISCREPANCY.chartFareBtoA;
  }
  return fareByStops(stopsBetween(a, b));
}

export function isFlaggedPair(a: Station, b: Station): boolean {
  const pair = [a.id, b.id].sort().join("|");
  const flagged = [FARE_DISCREPANCY.a, FARE_DISCREPANCY.b].sort().join("|");
  return pair === flagged;
}

/** 10% off — exact for every chart fare (all multiples of ৳10). */
export function cardFare(fare: number): number {
  return Math.round(fare * (1 - CARD_DISCOUNT));
}

/** 25% off table (DMTCL, 25 May 2026). */
export function seniorFare(fare: number): number {
  return SENIOR_FARES[fare] ?? Math.round(fare * 0.75);
}

/** ~2.5 minutes per stop, rounded to the nearest minute. Estimates only. */
export function tripMinutes(stops: number): number {
  return Math.round(stops * MINUTES_PER_STOP);
}

export interface TripPlan {
  from: Station;
  to: Station;
  direction: Direction;
  directionLabel: string;
  stops: number;
  fare: number;
  cardFare: number;
  seniorFare: number;
  minutes: number;
  /** Stations on the ride, in travel order, both ends included. */
  path: Station[];
  flagged: boolean;
}

/** Returns null for same-station, unknown, or not-yet-open stations. */
export function planTrip(fromId: string, toId: string): TripPlan | null {
  const from = stationById(fromId);
  const to = stationById(toId);
  if (!from || !to) return null;
  if (from.status !== "open" || to.status !== "open") return null;
  if (from.id === to.id) return null;

  const southbound = to.no > from.no;
  const stops = stopsBetween(from, to);
  const fare = fareBetween(from, to);
  const path = southbound
    ? OPEN_STATIONS.filter((s) => s.no >= from.no && s.no <= to.no)
    : OPEN_STATIONS.filter((s) => s.no <= from.no && s.no >= to.no).reverse();

  return {
    from,
    to,
    direction: southbound ? "southbound" : "northbound",
    directionLabel: southbound ? "toward Motijheel" : "toward Uttara North",
    stops,
    fare,
    cardFare: cardFare(fare),
    seniorFare: seniorFare(fare),
    minutes: tripMinutes(stops),
    path,
    flagged: isFlaggedPair(from, to),
  };
}

/**
 * Trips to recover the refundable deposit on a pass.
 * The preloaded credit is spendable fare, not a cost — so the break-even
 * counts only the ৳200 deposit against the 10% saving per trip.
 */
export function breakEvenTrips(deposit: number, fare: number): number {
  const saving = fare * CARD_DISCOUNT;
  if (saving <= 0) return Infinity;
  return Math.ceil(deposit / saving);
}

/** "06:30" -> 390 (minutes since midnight). */
export function parseTime(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** 390 -> "06:30". Rounds total minutes first, so minutes never hits 60. */
export function formatTime(minutes: number): string {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * First and last train at a station, for a direction.
 * DMTCL publishes times only at the two termini; per-station times are
 * estimates at ~2.5 min/stop from the terminal departure — always labelled
 * estimated in the UI. Returns null for the terminus in the direction it
 * does not serve (e.g. no southbound train *from* Motijheel).
 */
export function firstLastAtStation(
  station: Station,
  direction: Direction,
  day: DayType = "weekday",
): { first: string; last: string; estimated: true } | null {
  const idx = station.no - 1; // 0-based, 0 = Uttara North
  const table = TIMETABLE[day][direction];
  if (direction === "southbound") {
    if (station.id === "motijheel") return null;
    return {
      first: formatTime(parseTime(table.first) + idx * MINUTES_PER_STOP),
      last: formatTime(parseTime(table.last) + idx * MINUTES_PER_STOP),
      estimated: true,
    };
  }
  if (station.id === "uttara-north") return null;
  const stopsFromMotijheel = 15 - idx;
  return {
    first: formatTime(parseTime(table.first) + stopsFromMotijheel * MINUTES_PER_STOP),
    last: formatTime(parseTime(table.last) + stopsFromMotijheel * MINUTES_PER_STOP),
    estimated: true,
  };
}
