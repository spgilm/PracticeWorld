/**
 * elevator.js — Four elevator rides at the player's pace: someone comes out, it is full, it stops, and a ride to parking
 * where plans change (536–540). No clock or score.
 */
const elevatorRides = (() => {
  "use strict";
  /** What is on each floor. The rides start on floors that go both ways, so Up and Down are a real choice. */
  const floors = { 3: "library", 2: "clinic", 1: "lobby", P: "parking" };
  const order = ["P", "1", "2", "3"];
  /**
   * `door`: what someone sees when it opens. `stop`: a floor on the way where it opens for somebody else. `rear`: the door
   * behind the player opens at the end (537). `parking`: one car is closed, only one more person fits, the buttons are out
   * of reach and the lobby goes by on the way (536, 538–540).
   */
  const rides = [
    { title: "Up to the library", from: "1", to: "3", door: "out", stop: "2", rear: true },
    { title: "Down to the lobby", from: "2", to: "1", door: "full" },
    { title: "When it stops", from: "1", to: "2", door: "room", stuck: true },
    { title: "Down to parking", from: "2", to: "P", door: "one", pass: "1", parking: true }
  ];
  const start = (round = 0) => ({ round, step: rides[round].parking ? "cars" : "call" });
  /** Where the elevator is, what the player sees and what the words say. */
  function view(state) {
    const { round, step, fromStop, together, asked, ending } = state;
    // Getting out early is fine. The next car starts here and doesn't repeat the same stop.
    const ride = fromStop ? { ...rides[round], from: rides[round].stop, door: "room", stop: null } : rides[round],
      up = order.indexOf(ride.to) > order.indexOf(ride.from);
    const between = ["stuck", "alarm", "answer", "help"].includes(step),
      floor =
        between || ["reach", "lit"].includes(step)
          ? ""
          : step === "stop"
            ? ride.stop
            : step === "pass"
              ? ride.pass
              : ["arrive", "done"].includes(step)
                ? ride.to
                : ride.from;
    const words = {
      cars: asked
        ? "“The right one works,” says Omar at the desk. “There’s a ramp to parking by the east door, too.”"
        : "You and Kofi are on floor 2. Parking is on floor P. The left elevator has a sign: Closed.",
      call:
        "You’re on floor " +
        ride.from +
        ". " +
        (ride.parking ? "Parking" : "The " + floors[ride.to]) +
        " is on floor " +
        ride.to +
        ". Up or down?",
      door:
        ride.door === "one"
          ? "The door opens. There’s room for one more person. Kofi can’t fit with you."
          : ride.door === "full"
            ? "The door opens. It’s full."
            : "The door opens. People are coming out.",
      room: together
        ? "The next elevator is here. There’s room for you and Kofi."
        : ride.door === "full"
          ? "The next elevator is here. There’s room."
          : "The door is open. There’s room.",
      reach: "The buttons are up high, out of your reach. Mei is next to them.",
      lit: "Mei presses P. Only P lights up.",
      pass: "Floor 1, the lobby. The door opens. Parking is one more floor down.",
      panel: "Press " + ride.to + " for the " + floors[ride.to] + ".",
      stop: "Floor " + ride.stop + ". Someone gets in. The " + floors[ride.to] + " is on floor " + ride.to + ".",
      stuck: "You’re stuck between floors. Stay inside. Press Help to ring the alarm.",
      alarm: "The alarm rings. Practice calling 911. No real call is made.",
      answer: "Tell 911: “I’m stuck in the Maple Center elevator between floors 1 and 2.”",
      help: "Help is coming. It can take a while. Stay inside.",
      arrive: ride.stuck
        ? "A worker opens the door at floor " + ride.to + ". You can get out."
        : ride.rear
          ? "Floor " + ride.to + ". The door behind you opens. This is your floor."
          : "Floor " + ride.to + ". The door opens. This is your floor.",
      done:
        ending === "ramp"
          ? "You and Kofi take the ramp by the east door down to parking."
          : ride.parking
            ? together
              ? "You’re on floor P, in parking, with Kofi."
              : "You’re on floor P, in parking. Kofi comes out of the next elevator, and you meet by the doors."
            : "You’re on floor " + ride.to + ", " + (ride.to === "1" ? "in" : "at") + " the " + floors[ride.to] + "."
    }[step];
    return { ride, up, floor, between, words, goal: floors[ride.to], last: round === rides.length - 1 };
  }
  /** One choice at a time. A choice that doesn't fit gets a reason, and nothing is lost. */
  function choose(state, id) {
    const { step, round } = state,
      { ride, up, words, goal, last } = view(state);
    const go = (step, more) => ({ state: { ...state, step, ...more } }),
      stay = note => ({ state, note });
    if (ride.parking) {
      // 536: the closed car never opens. The working one, or another accessible way, both reach parking.
      if (step === "cars") {
        if (id === "right") return go("call");
        if (id === "left") return stay("That one is closed. It won’t open.");
        if (id === "ask") return go("cars", { asked: true });
        if (id === "ramp" && state.asked) return go("done", { ending: "ramp" });
      }
      // 540: one fits. Go first and meet by the doors on floor P, or wait together for the next one.
      if (step === "door") {
        if (id === "go") return go("room");
        if (id === "together") return go("room", { together: true });
      }
      // 539: the floor is pointed to or asked for, and only that floor lights up.
      if (step === "room" && id === "in") return go("reach");
      if (step === "reach" && (id === "card" || id === "ask")) return go("lit");
      if (step === "lit" && id === "ride") return go("pass");
      // 538: the lobby goes by. Getting out there would end the ride on the wrong floor.
      if (step === "pass") {
        if (id === "stay") return go("arrive");
        if (id === "off") return stay("This is the lobby. Parking is P, one more floor down.");
      }
    }
    if (step === "call" && (id === "up" || id === "down"))
      return (id === "up") === up
        ? go(ride.door === "room" ? "room" : "door")
        : stay("You’re on floor " + ride.from + ". Floor " + ride.to + " is " + (up ? "up" : "down") + ".");
    if (step === "door") {
      if (id === "wait") return go("room");
      if (id === "in") return stay(ride.door === "full" ? "It’s full. Wait for the next one." : "Let them out first. Then get in.");
    }
    if (step === "room" && id === "in") return go("panel");
    if (step === "room" && id === "wait") return stay("You can wait. Get in when you’re ready.");
    if (step === "panel" && order.includes(id)) {
      if (id === ride.to) return go(ride.stuck ? "stuck" : ride.stop ? "stop" : "arrive");
      return stay("Floor " + id + " is the " + floors[id] + ". Press " + ride.to + " for the " + goal + ".");
    }
    if (step === "stop") {
      if (id === "stay") return go("arrive");
      if (id === "off") return { state: { round, step: "call", fromStop: true } };
    }
    if (step === "stuck") {
      if (id === "help") return go("alarm");
      if (id === "pull") return stay("Leave the door closed. It’s safest inside. Press Help.");
    }
    if (step === "alarm" && id === "practice") return go("answer");
    if (step === "answer" && (id === "say" || id === "board")) return go("help");
    if (step === "help" && id === "wait") return go("arrive");
    if (step === "arrive" && id === "off") return go("done");
    if (step === "done" && id === "next") return { state: start(last ? 0 : round + 1) };
    return stay(words);
  }
  return { floors, order, rides, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = elevatorRides;
