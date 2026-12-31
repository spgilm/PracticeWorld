/**
 * ride-bus.js — Player-paced bus rides on the Travel training network. No clock or score. The third ride is Route 7 again,
 * on a day when things change (521–525): the stop has moved, a 7 comes the other way, the chair spaces can be full, the
 * sign inside is dark and someone else rings first.
 */
const rideBus = (() => {
  "use strict";
  const network = typeof module === "object" && module.exports ? require("./travel.js") : travelKit;
  const trips = [
    { route: "7", from: "square", to: "grocery", first: "1" },
    { route: "1", from: "home", to: "clinic", first: "1", taken: true },
    { route: "7", from: "square", to: "grocery", first: "7", changes: true }
  ];
  /** On the day things change, the first 7 to come goes the other way, toward Bank. */
  const ends = { bank: false, jobs: true };
  /** Each destination has a stop after it, so passing it always has a way forward. `wheels`: the player's character uses a wheelchair. */
  function start(round = 0, wheels = false) {
    const trip = trips[round],
      index = network.routes[trip.route].stops.indexOf(trip.from);
    if (trip.changes) return { round, step: "moved", bus: "7", toward: "bank", index, missed: false, wheels, roomy: !wheels };
    return { round, step: "stop", bus: trip.first, index, missed: false, wheels };
  }
  /** One part of the first ride, for the picture steps of My day (716): getting on at the stop, or getting off at the goal. */
  function startAt(part, wheels = false) {
    const from = start(0, wheels),
      { route, to } = trips[0];
    if (part !== "off") return from;
    return { ...from, bus: route, step: "ride", position: wheels ? "usual" : "seat", index: network.routes[route].stops.indexOf(to) - 1 };
  }
  /** All stop names and route numbers use the same data as the trip planner. */
  function view(state) {
    const { round, index, bus, step, missed, wheels } = state,
      trip = trips[round],
      stops = network.stops,
      route = network.routes[trip.route];
    const here = stops[route.stops[index]],
      next = stops[route.stops[index + 1]],
      goal = stops[trip.to];
    const ready = missed || next === goal,
      right = bus === trip.route && (!state.toward || ends[state.toward]),
      end = state.toward && stops[network.toward(bus, ends[state.toward])],
      full = right && !state.roomy;
    // The day things change has its own words. The other two rides say what they always said.
    const changed =
      trip.changes &&
      {
        moved: state.asked
          ? "A driver says, “Route 7 stops at the corner today. Wait by the orange sign.”"
          : "You’re at Town Square. A sign says Route 7 stops at the corner today.",
        stop: state.waited
          ? "You let the bus go. Look for the next 7 to " + stops.jobs + " when you’re ready."
          : "You’re at the corner stop. Look for bus 7 to " + stops.jobs + ".",
        board: !right
          ? "Bus 7 is here. Its sign says " + end + ". You need the 7 to " + stops.jobs + "."
          : full
            ? state.asked
              ? "The driver says the next 7 has room. Both chair spaces stay taken on this one."
              : "Bus 7 to " + stops.jobs + " is here. Both chair spaces are taken. Ask, or wait."
            : "Bus 7 to " + stops.jobs + " is here. This is your bus.",
        ride: "The sign inside is dark. The driver says, “Next stop, " + goal + ".” Someone else rings."
      }[step];
    const words =
      changed ||
      {
        stop: state.waited
          ? "You let bus " + bus + " go. Look for the next one when you’re ready."
          : "You’re at " + here + ". Look for bus " + trip.route + " to " + goal + ".",
        board: "Bus " + bus + " is here. " + (right ? "This is your bus." : "You need bus " + trip.route + "."),
        pay: "Tap your card on the reader.",
        settle: wheels
          ? trip.taken
            ? "Your usual place is taken. Pick another place for your chair."
            : "Pick a place for your chair."
          : trip.taken
            ? "Your usual seat is taken. Choose a free seat or hold the pole."
            : "Pick a free seat or hold the pole.",
        ride: missed
          ? "That was " + goal + ", your stop. It’s OK. Ring now, and get off at the next one."
          : ready
            ? "Next is " + next + ". Press the red button to ring for your stop."
            : "Next is " + next + ". Your stop is " + goal + ".",
        rang: "The driver knows. Go on to " + next + ".",
        door: "The bus has stopped at " + here + ". Get off by the door.",
        done: missed ? "You got off at " + here + ". You can try the missed stop story." : "You got off at " + here + "."
      }[step];
    return { trip, here, next, goal, ready, right, full, end, words, route, number: network.routes[bus] };
  }
  /** A bell press requests a stop. Only the rider's next choice moves the bus to it. */
  function choose(state, id) {
    const { step, round, index, missed } = state,
      { trip, ready, right, full, words, goal } = view(state);
    const go = (step, changes = {}) => ({ state: { ...state, step, ...changes } });
    const stay = note => ({ state, note });
    if (trip.changes) {
      // 521: the bus only stops at the corner today, so the old stop never has a bus to get on.
      if (step === "moved") {
        if (id === "follow") return go("stop", { asked: false });
        if (id === "ask") return go("moved", { asked: true });
        if (id === "watch") return stay("Route 7 doesn’t stop here today. Follow the sign to the corner.");
      }
      if (step === "board") {
        // 522: a 7 going the other way can pass, and the goal stays Grocery Store.
        if (!right && id === "wait") return go("board", { toward: "jobs", asked: false });
        if (!right && id === "board") return stay("This 7 goes the other way, to Bank. Let it go.");
        // 524: the chair spaces on this bus stay taken. Asking or waiting are the ways on.
        if (full && id === "board") return stay("Both chair spaces are taken on this bus. The next 7 has room.");
        if (full && id === "ask") return go("board", { asked: true });
        if (full && id === "wait") return go("stop", { waited: true, roomy: true, asked: false });
      }
      // 525: the stop is already requested, so the rider gets ready without pressing again.
      if (step === "ride") {
        if (id === "ready") return go("door", { index: index + 1, lit: true });
        if (id === "ring") return stay("“Stop requested” is already lit. The bus will stop at " + goal + ".");
        if (id === "ride") return stay("The bus stops at " + goal + " for the other rider. You can get off there too.");
      }
    }
    if (step === "stop" && id === "watch") return go("board", { waited: false });
    if (step === "board") {
      if (id === "board") return right ? go("pay") : stay("You need bus " + trip.route + ". Let this one go.");
      // Passing the right bus leaves the rider at the stop. Only Look brings the next one.
      if (id === "wait") return right ? go("stop", { waited: true }) : go("board", { bus: trip.route });
    }
    if (step === "pay" && id === "pay") return go("settle");
    if (step === "settle") {
      if (id === "usual" && trip.taken)
        return stay(state.wheels ? "Someone is here. Try another place." : "Someone is sitting here. Try the free seat or the pole.");
      if (["usual", "seat", "pole"].includes(id)) return go("ride", { position: id });
    }
    if (step === "ride") {
      if (id === "ring") return ready ? go("rang") : stay("Your stop is later. Ring when " + goal + " is next.");
      if (id === "ride" && !missed) return go("ride", { index: index + 1, missed: ready });
    }
    if (step === "rang" && id === "ride") return go("door", { index: index + 1 });
    if (step === "door" && id === "off") return go("done");
    if (step === "done" && id === "next") return { state: start((round + 1) % trips.length, state.wheels) };
    return stay(words);
  }
  return { start, startAt, view, choose, trips };
})();
if (typeof module === "object" && module.exports) module.exports = rideBus;
