/** ride-bus.js — Player-paced bus rides on the Travel training network. No clock or score. */
const rideBus = (() => {
  "use strict";
  const network = typeof module === "object" && module.exports ? require("./travel.js") : travelKit;
  const trips = [
    { route: "7", from: "square", to: "grocery", first: "1" },
    { route: "1", from: "home", to: "clinic", first: "1", taken: true }
  ];
  /** Each destination has a stop after it, so passing it always has a way forward. `wheels`: the player's character uses a wheelchair. */
  function start(round = 0, wheels = false) {
    const trip = trips[round];
    return { round, step: "stop", bus: trip.first, index: network.routes[trip.route].stops.indexOf(trip.from), missed: false, wheels };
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
      right = bus === trip.route;
    const words = {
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
    return { trip, here, next, goal, ready, right, words, route, number: network.routes[bus] };
  }
  /** A bell press requests a stop. Only the rider's next choice moves the bus to it. */
  function choose(state, id) {
    const { step, round, index, missed } = state,
      { trip, ready, right, words, goal } = view(state);
    const go = (step, changes = {}) => ({ state: { ...state, step, ...changes } });
    const stay = note => ({ state, note });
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
  return { start, view, choose, trips };
})();
if (typeof module === "object" && module.exports) module.exports = rideBus;
