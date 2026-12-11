import { describe, expect, it } from "vitest";
import {
  breakEvenTrips,
  cardFare,
  fareBetween,
  firstLastAtStation,
  isFlaggedPair,
  planTrip,
  seniorFare,
  stationById,
  stopsBetween,
  tripMinutes,
} from "./fare";
import { FARE_DISCREPANCY, OPEN_STATIONS, STATIONS, fareByStops } from "./data/mrt6";

describe("fare rule (DTCA notice, 8 Sep 2022)", () => {
  it.each([
    [0, 0],
    [1, 20],
    [2, 20],
    [3, 30],
    [4, 30],
    [5, 40],
    [6, 40],
    [7, 50],
    [8, 60],
    [9, 60],
    [10, 70],
    [11, 80],
    [12, 80],
    [13, 90],
    [14, 90],
    [15, 100],
    [16, 100],
  ])("%i stops -> ৳%i", (stops, fare) => {
    expect(fareByStops(stops)).toBe(fare);
  });
});

describe("all 240 directed pairs against the chart", () => {
  const pairs: Array<[string, string]> = [];
  for (const a of OPEN_STATIONS) {
    for (const b of OPEN_STATIONS) {
      if (a.id !== b.id) pairs.push([a.id, b.id]);
    }
  }
  it("has exactly 240 directed pairs", () => {
    expect(pairs).toHaveLength(240);
  });

  it("matches the distance rule everywhere except the flagged pair", () => {
    for (const [fromId, toId] of pairs) {
      const a = stationById(fromId)!;
      const b = stationById(toId)!;
      if (isFlaggedPair(a, b)) continue;
      expect(fareBetween(a, b)).toBe(fareByStops(stopsBetween(a, b)));
    }
  });

  it("is symmetric everywhere except the flagged pair", () => {
    for (const [fromId, toId] of pairs) {
      const a = stationById(fromId)!;
      const b = stationById(toId)!;
      if (isFlaggedPair(a, b)) continue;
      expect(fareBetween(a, b)).toBe(fareBetween(b, a));
    }
  });

  it("encodes the flagged discrepancy exactly as printed", () => {
    const m11 = stationById("mirpur-11")!;
    const shahbag = stationById("shahbag")!;
    expect(isFlaggedPair(m11, shahbag)).toBe(true);
    expect(fareBetween(m11, shahbag)).toBe(FARE_DISCREPANCY.chartFareAtoB); // 60
    expect(fareBetween(shahbag, m11)).toBe(FARE_DISCREPANCY.chartFareBtoA); // 50
    expect(FARE_DISCREPANCY.ruleFare).toBe(60);
  });

  it("fares stay within ৳20–৳100", () => {
    for (const [fromId, toId] of pairs) {
      const fare = fareBetween(stationById(fromId)!, stationById(toId)!);
      expect(fare).toBeGreaterThanOrEqual(20);
      expect(fare).toBeLessThanOrEqual(100);
    }
  });
});

describe("discounts", () => {
  it("card fare is exactly 10% off every chart fare", () => {
    for (const fare of [20, 30, 40, 50, 60, 70, 80, 90, 100]) {
      expect(cardFare(fare)).toBe(fare * 0.9);
    }
    expect(cardFare(100)).toBe(90);
  });

  it("senior fare matches the DMTCL table of 25 May 2026", () => {
    expect(seniorFare(20)).toBe(15);
    expect(seniorFare(30)).toBe(20);
    expect(seniorFare(40)).toBe(30);
    expect(seniorFare(50)).toBe(35);
    expect(seniorFare(60)).toBe(45);
    expect(seniorFare(70)).toBe(50);
    expect(seniorFare(80)).toBe(60);
    expect(seniorFare(90)).toBe(65);
    expect(seniorFare(100)).toBe(75);
  });
});

describe("planTrip", () => {
  it("returns null for the same station", () => {
    expect(planTrip("mirpur-10", "mirpur-10")).toBeNull();
  });

  it("returns null for unknown stations", () => {
    expect(planTrip("mirpur-10", "nope")).toBeNull();
    expect(planTrip("nope", "mirpur-10")).toBeNull();
  });

  it("returns null for Kamalapur (not open yet)", () => {
    expect(planTrip("motijheel", "kamalapur")).toBeNull();
    expect(planTrip("kamalapur", "uttara-north")).toBeNull();
  });

  it("adjacent stations: 1 stop, ৳20, ~3 min", () => {
    const trip = planTrip("mirpur-10", "mirpur-11")!;
    expect(trip.stops).toBe(1);
    expect(trip.fare).toBe(20);
    expect(trip.cardFare).toBe(18);
    expect(trip.minutes).toBe(3);
    expect(trip.direction).toBe("northbound");
    expect(trip.path.map((s) => s.id)).toEqual(["mirpur-10", "mirpur-11"]);
  });

  it("termini: 15 stops, ৳100, ~38 min, southbound", () => {
    const trip = planTrip("uttara-north", "motijheel")!;
    expect(trip.stops).toBe(15);
    expect(trip.fare).toBe(100);
    expect(trip.cardFare).toBe(90);
    expect(trip.seniorFare).toBe(75);
    expect(trip.minutes).toBe(38);
    expect(trip.direction).toBe("southbound");
    expect(trip.directionLabel).toBe("toward Motijheel");
    expect(trip.path).toHaveLength(16);
    expect(trip.path[0].id).toBe("uttara-north");
    expect(trip.path[15].id).toBe("motijheel");
  });

  it("Mirpur 10 → Shahbag: 7 stops, ৳50", () => {
    const trip = planTrip("mirpur-10", "shahbag")!;
    expect(trip.stops).toBe(7);
    expect(trip.fare).toBe(50);
  });

  it("flags the Mirpur 11 ↔ Shahbag pair in the trip", () => {
    expect(planTrip("mirpur-11", "shahbag")!.flagged).toBe(true);
    expect(planTrip("shahbag", "mirpur-11")!.flagged).toBe(true);
    expect(planTrip("mirpur-10", "shahbag")!.flagged).toBe(false);
  });
});

describe("trip time", () => {
  it("is ~2.5 min per stop, rounded", () => {
    expect(tripMinutes(1)).toBe(3);
    expect(tripMinutes(2)).toBe(5);
    expect(tripMinutes(14)).toBe(35);
    expect(tripMinutes(15)).toBe(38);
  });
});

describe("stations", () => {
  it("has 16 open stations in order plus Kamalapur under construction", () => {
    expect(OPEN_STATIONS).toHaveLength(16);
    expect(STATIONS).toHaveLength(17);
    expect(OPEN_STATIONS[0].id).toBe("uttara-north");
    expect(OPEN_STATIONS[15].id).toBe("motijheel");
    expect(STATIONS[16].id).toBe("kamalapur");
    expect(STATIONS[16].status).toBe("under-construction");
  });

  it("has a Bangla name for every station", () => {
    for (const s of STATIONS) {
      expect(s.nameBn.length).toBeGreaterThan(0);
    }
  });
});

describe("first/last trains (DMTCL timetable, 1 Sep 2026)", () => {
  it("terminal times match DMTCL on weekdays", () => {
    const un = stationById("uttara-north")!;
    const mj = stationById("motijheel")!;
    expect(firstLastAtStation(un, "southbound")!.first).toBe("06:30");
    expect(firstLastAtStation(un, "southbound")!.last).toBe("21:50");
    expect(firstLastAtStation(mj, "northbound")!.first).toBe("07:15");
    expect(firstLastAtStation(mj, "northbound")!.last).toBe("22:30");
  });

  it("Friday starts in the afternoon", () => {
    const un = stationById("uttara-north")!;
    const mj = stationById("motijheel")!;
    expect(firstLastAtStation(un, "southbound", "friday")!.first).toBe("15:00");
    expect(firstLastAtStation(mj, "northbound", "friday")!.first).toBe("15:20");
    expect(firstLastAtStation(un, "southbound", "friday")!.last).toBe("21:50");
  });

  it("no southbound service boards at Motijheel, no northbound at Uttara North", () => {
    expect(firstLastAtStation(stationById("motijheel")!, "southbound")).toBeNull();
    expect(firstLastAtStation(stationById("uttara-north")!, "northbound")).toBeNull();
  });

  it("per-station times are estimates at ~2.5 min/stop", () => {
    // Mirpur 10 is 5 stops from Uttara North: first southbound ≈ 06:30 + 12.5 min.
    const m10 = stationById("mirpur-10")!;
    const t = firstLastAtStation(m10, "southbound")!;
    expect(t.estimated).toBe(true);
    expect(t.first).toBe("06:43"); // 06:30 + 12.5 -> 06:42.5 rounds to 06:43
    expect(t.last).toBe("22:03"); // 21:50 + 12.5 -> 22:02.5 rounds to 22:03
  });
});

describe("pass break-even (deposit only — credit is spendable)", () => {
  it("recovers the ৳200 deposit from the 10% saving", () => {
    expect(breakEvenTrips(200, 60)).toBe(34); // saves ৳6/trip
    expect(breakEvenTrips(200, 100)).toBe(20); // saves ৳10/trip
    expect(breakEvenTrips(200, 20)).toBe(100); // saves ৳2/trip
  });
});
