/** ride-booking.js — Booking a door-to-door ride (roadmap item 128). Times are minutes after midnight. */
const rideBooking = (() => {
  "use strict";
  const WINDOW = 30,
    WAIT = 5;
  const places = Object.freeze([
    ["clinic", "Doctor", 20],
    ["work", "Work", 15],
    ["center", "Recreation center", 10],
    ["store", "Grocery store", 10],
    ["family", "My family", 25]
  ]);
  const needs = Object.freeze([
    ["ramp", "A ramp or lift", "♿"],
    ["door", "Help from my door to the van", "🚪"],
    ["person", "A support person rides with me", "🧑‍🤝‍🧑"],
    ["dog", "My service dog rides with me", "🐕‍🦺"],
    ["quiet", "A quiet ride, please", "🤫"]
  ]);
  /** A time in minutes after midnight, written as 9:30 AM. */
  const clock = m => {
    const h = Math.floor(m / 60) % 24,
      x = h % 12 || 12;
    return x + ":" + String(m % 60).padStart(2, "0") + (h < 12 ? " AM" : " PM");
  };
  /** The half hour when the van can come: early enough to drive there and be 15 minutes early. */
  function pickup(place, arrive) {
    const minutes = places.find(p => p[0] === place)?.[2] ?? 20,
      last = Math.floor((arrive - minutes - 15) / 5) * 5;
    return { from: last - WINDOW, to: last };
  }
  /** Is the van late, on time or not due yet? */
  const status = (now, win) => (now < win.from ? "early" : now <= win.to ? "window" : "late");
  /**
   * What the ride service sends back (532). In practice, its first answer leaves out a ramp or lift that was asked for, so
   * the rider learns to check it. A ride with something missing stays pending until the service adds it.
   * @param {string[]} asked What the rider asked for.
   * @param {boolean} added The rider asked the service to add what was missing.
   */
  function confirmation(asked, added = false) {
    const missing = added ? [] : asked.filter(n => n === "ramp");
    return { listed: asked.filter(n => !missing.includes(n)), missing, status: missing.length ? "pending" : "booked" };
  }
  /** The ride home is its own booking (533). The van comes in the half hour from the time picked. */
  const homeWindow = leave => ({ from: leave, to: leave + WINDOW });
  return { WINDOW, WAIT, places, needs, clock, pickup, status, confirmation, homeWindow };
})();
if (typeof module === "object" && module.exports) module.exports = rideBooking;
