/** elevator.js — Three elevator rides at the player's pace: someone comes out, it is full, and it stops. No clock or score. */
const elevatorRides = (() => {
  "use strict";
  /** What is on each floor. The rides start on floors that go both ways, so Up and Down are a real choice. */
  const floors = { 3: "library", 2: "clinic", 1: "lobby", P: "parking" };
  const order = ["P", "1", "2", "3"];
  /** `door`: what someone sees when it opens. `stop`: a floor on the way where it opens for somebody else. */
  const rides = [
    { title: "Up to the library", from: "1", to: "3", door: "out", stop: "2" },
    { title: "Down to the lobby", from: "2", to: "1", door: "full" },
    { title: "When it stops", from: "1", to: "2", door: "room", stuck: true }
  ];
  const start = (round = 0) => ({ round, step: "call" });
  /** Where the elevator is, what the player sees and what the words say. */
  function view({ round, step }) {
    const ride = rides[round],
      up = order.indexOf(ride.to) > order.indexOf(ride.from);
    const between = ["stuck", "answer", "help"].includes(step),
      floor = between ? "" : step === "stop" ? ride.stop : ["arrive", "done"].includes(step) ? ride.to : ride.from;
    const words = {
      call: "You’re on floor " + ride.from + ". The " + floors[ride.to] + " is on floor " + ride.to + ". Up or down?",
      door: ride.door === "full" ? "The door opens. It’s full." : "The door opens. People are coming out.",
      room: (ride.door === "room" ? "The door opens. There’s room." : "There’s room now.") + " You can get in.",
      panel: "Press the number for the " + floors[ride.to] + ".",
      stop: "Floor " + ride.stop + ". Someone gets in. The " + floors[ride.to] + " is on floor " + ride.to + ".",
      stuck: "It stopped, and the door is closed. It’s OK. What now?",
      answer: "Someone answers: “Where are you?”",
      help: "Help is coming. It can take a while. Stay inside.",
      arrive: ride.stuck
        ? "A worker opened the door. You’re on floor " + ride.to + ". You can get out."
        : "Floor " + ride.to + ". The door opens. This is your floor.",
      done: "You’re on floor " + ride.to + ", " + (ride.to === "1" ? "in" : "at") + " the " + floors[ride.to] + "."
    }[step];
    return { ride, up, floor, between, words, goal: floors[ride.to], last: round === rides.length - 1 };
  }
  /** One choice at a time. A choice that doesn't fit gets a reason, and nothing is lost. */
  function choose(state, id) {
    const { step, round } = state,
      { ride, up, words, goal, last } = view(state);
    const go = step => ({ state: { ...state, step } }),
      stay = note => ({ state, note });
    if (step === "call" && (id === "up" || id === "down"))
      return (id === "up") === up
        ? go(ride.door === "room" ? "room" : "door")
        : stay("You’re on floor " + ride.from + ". Floor " + ride.to + " is " + (up ? "up" : "down") + ".");
    if (step === "door") {
      if (id === "wait") return go("room");
      if (id === "in") return stay(ride.door === "full" ? "It’s full. Wait for the next one." : "Let them out first. Then get in.");
    }
    if (step === "room" && id === "in") return go("panel");
    if (step === "panel" && floors[id]) {
      if (id === ride.to) return go(ride.stuck ? "stuck" : ride.stop ? "stop" : "arrive");
      return stay("Floor " + id + " is the " + floors[id] + ". Press " + ride.to + " for the " + goal + ".");
    }
    if (step === "stop") {
      if (id === "stay") return go("arrive");
      if (id === "off") return stay("This is floor " + ride.stop + ", the " + floors[ride.stop] + ". Stay in for the " + goal + ".");
    }
    if (step === "stuck") {
      if (id === "help") return go("answer");
      if (id === "pull") return stay("Leave the door closed. It’s safest inside. Press Help.");
    }
    if (step === "answer" && (id === "say" || id === "board")) return go("help");
    if (step === "help" && id === "wait") return go("arrive");
    if (step === "arrive" && id === "off") return go("done");
    if (step === "done" && id === "next") return { state: start(last ? 0 : round + 1) };
    return stay(words);
  }
  return { floors, order, rides, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = elevatorRides;
