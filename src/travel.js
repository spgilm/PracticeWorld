"use strict";
/** Travel training: a small fictional bus network with two routes, timetables and a trip planner. Pure functions. */
const travelKit = (() => {
  const stops = {
    home: "Maple Street",
    library: "Library",
    square: "Town Square",
    clinic: "Clinic",
    park: "Riverside Park",
    bank: "Bank",
    grocery: "Grocery Store",
    jobs: "Job Center"
  };
  const routes = {
    1: {
      name: "Route 1",
      color: "#c0392b",
      stops: ["home", "library", "square", "clinic", "park"],
      first: 420,
      every: 30,
      last: 1080,
      gap: 5
    },
    7: { name: "Route 7", color: "#2e6fb3", stops: ["bank", "square", "grocery", "jobs"], first: 430, every: 20, last: 1090, gap: 4 }
  };
  const map = {
    home: [60, 230],
    library: [175, 180],
    square: [300, 150],
    clinic: [430, 110],
    park: [560, 70],
    bank: [300, 40],
    grocery: [420, 230],
    jobs: [560, 285]
  };
  const TRANSFER = 2;
  /** "7:05 AM" style clock text for minutes after midnight. */
  function clock(min) {
    const h = Math.floor(min / 60) % 24,
      m = min % 60;
    return ((h + 11) % 12) + 1 + ":" + String(m).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM");
  }
  /** Last stop in the direction of travel. */
  const toward = (id, forward) => {
    const s = routes[id].stops;
    return forward ? s[s.length - 1] : s[0];
  };
  /** Departure times at a stop for one direction. */
  function departures(id, stop, forward) {
    const r = routes[id],
      i = r.stops.indexOf(stop);
    if (i < 0) return [];
    const offset = (forward ? i : r.stops.length - 1 - i) * r.gap,
      out = [];
    // Every bus from the first to the last of the day, `every` minutes apart, moved on by how far this stop is along the route.
    for (let t = r.first; t <= r.last; t += r.every) out.push(t + offset);
    return out;
  }
  const nextBus = (id, stop, forward, time) => departures(id, stop, forward).find(t => t >= time) ?? null;
  /** One bus ride on route `id` from one stop to another, leaving at or after `time`, or null. */
  function leg(id, from, to, time) {
    const s = routes[id].stops,
      a = s.indexOf(from),
      b = s.indexOf(to),
      forward = b > a;
    const depart = nextBus(id, from, forward, time);
    if (depart === null) return null;
    const count = Math.abs(b - a);
    return { route: id, from, to, forward, toward: toward(id, forward), depart, stops: count, arrive: depart + count * routes[id].gap };
  }
  /**
   * Plan a trip, with a transfer at a shared stop when needed.
   * @param {number} [transfer] Minutes to change buses (526). More time can mean the next second bus instead.
   * @param {boolean} [partial] When no second bus is left today, keep the first leg and say which one is missing (529).
   * @returns {{legs:object[], arrive:number, wait:number, missing?:object}|null} null when there is no trip (same stop, or
   *   no more buses today).
   */
  function plan(from, to, time, transfer = TRANSFER, partial = false) {
    if (from === to || !stops[from] || !stops[to]) return null;
    // Look for one route that stops at both places; if there is one, no change of bus is needed.
    for (const id of Object.keys(routes)) {
      const s = routes[id].stops;
      if (s.includes(from) && s.includes(to)) {
        const one = leg(id, from, to, time);
        return one ? { legs: [one], arrive: one.arrive, wait: 0 } : null;
      }
    }
    const a = Object.keys(routes).find(id => routes[id].stops.includes(from)),
      b = Object.keys(routes).find(id => routes[id].stops.includes(to));
    const hub = routes[a].stops.find(s => routes[b].stops.includes(s));
    const first = leg(a, from, hub, time);
    if (!first) return null;
    const second = leg(b, hub, to, first.arrive + transfer);
    if (!second)
      return partial
        ? { legs: [first], arrive: null, wait: 0, missing: { route: b, from: hub, to, after: first.arrive + transfer } }
        : null;
    return { legs: [first, second], arrive: second.arrive, wait: second.depart - first.arrive };
  }
  /** This trip and the one after it, side by side (527). Each keeps its own legs, so the one picked is the one shown. */
  function choices(from, to, time, transfer = TRANSFER) {
    const first = plan(from, to, time, transfer);
    if (!first) return [];
    const later = plan(from, to, first.legs[0].depart + 1, transfer);
    return later ? [first, later] : [first];
  }
  /**
   * The connection was missed (528). The first leg is done and stays done; only the second leg starts again, from the time
   * the rider is really at the transfer stop. If no bus is left, the missing leg is marked as in plan().
   */
  function missed(trip, at) {
    const [done, was] = trip.legs,
      again = leg(was.route, was.from, was.to, at);
    if (!again)
      return { legs: [done], arrive: null, wait: 0, done: 1, missing: { route: was.route, from: was.from, to: was.to, after: at } };
    return { legs: [done, again], arrive: again.arrive, wait: again.depart - at, done: 1 };
  }
  /** The way back from where a trip ends to where it began, from a chosen time (530). The trip there is not changed. */
  const back = (trip, time, transfer = TRANSFER) => plan(trip.legs.at(-1).to, trip.legs[0].from, time, transfer, true);
  /** Plain-language steps for a plan. A leg already ridden is said once, as done. A missing leg says so. */
  function steps(trip) {
    const done = trip.done || 0,
      out = done ? [] : ["Walk to the " + stops[trip.legs[0].from] + " bus stop."];
    /** Each ride of the trip in words: done ones once, then where to get on, which way, how long and where to get off. */
    trip.legs.forEach((l, i) => {
      if (i < done) return out.push("Done: you rode " + routes[l.route].name + " to " + stops[l.to] + ".");
      out.push((i ? "Transfer: take " : "Take ") + routes[l.route].name + " toward " + stops[l.toward] + " at " + clock(l.depart) + ".");
      out.push(
        "Ride " +
          l.stops +
          " stop" +
          (l.stops === 1 ? "" : "s") +
          ". Ring the bell and get off at " +
          stops[l.to] +
          " at " +
          clock(l.arrive) +
          "."
      );
    });
    const m = trip.missing;
    if (m)
      out.push(
        "No " + routes[m.route].name + " bus is left today from " + stops[m.from] + " to " + stops[m.to] + " after " + clock(m.after) + "."
      );
    return out;
  }
  /** Three timetable questions: when does the next bus leave this stop? The right time comes with the buses just before and after it. */
  function quiz() {
    return [
      ["1", "home", true, 490],
      ["7", "square", true, 545],
      ["1", "square", false, 605]
    ].map(([id, stop, forward, now]) => {
      const right = nextBus(id, stop, forward, now),
        times = departures(id, stop, forward),
        i = times.indexOf(right);
      const wrong = [times[i - 1], times[i + 1]].filter(t => t !== undefined);
      return {
        question:
          "It is " +
          clock(now) +
          ". When does the next " +
          routes[id].name +
          " toward " +
          stops[toward(id, forward)] +
          " leave " +
          stops[stop] +
          "?",
        options: [right, ...wrong].map(clock),
        correct: 0,
        route: id,
        stop,
        forward
      };
    });
  }
  return { stops, routes, map, clock, toward, departures, nextBus, plan, choices, missed, back, steps, quiz, TRANSFER };
})();
if (typeof module === "object" && module.exports) module.exports = travelKit;
globalThis.travelKit = travelKit;
