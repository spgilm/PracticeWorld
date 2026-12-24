/** cross-street.js — Four untimed crossings. Only the player's choices move the signal, people or car. */
const crossStreet = (() => {
  "use strict";
  const rounds = ["A quiet corner", "Other people go", "A turning car", "A new signal"];
  const finish = "This is practice. On a real street, go with someone you trust until you both feel ready.";
  const start = (round = 0) => ({ round, step: "curb" });
  // The first action is the one that moves on. The other targets stay available for exploring.
  const steps = {
    curb: ["stop", "pole", "At the corner, stop at the curb."],
    pole: ["press", "hand", "Press the button on the pole."],
    hand: ["wait", "left", "The hand is lit. Wait for the walking person."],
    left: ["left", "right", "The walking person is lit. Look left."],
    right: ["right", "again", "Now look right."],
    again: ["left", "turn", "Look left again."],
    turn: ["check", "clear", "Check the corner for turning cars."],
    car: ["wait", "clear", "A car is turning. Wait for it to stop."],
    clear: ["go", "midLeft", "The way is clear. Start to cross on the stripes."],
    midLeft: ["left", "midRight", "Keep looking as you cross. Look left."],
    midRight: ["right", "midAgain", "Look right as you cross."],
    midAgain: ["left", "far", "Look left again as you cross."],
    far: ["go", "done", "Still clear. Go to the other side."],
    done: ["next", "curb", "You are on the other side."]
  };
  /** What can be seen and what the player hears at this point. */
  function view({ round, step }) {
    const [action, , prompt] = steps[step];
    const walk = step === "curb" ? round === 3 : !["pole", "hand"].includes(step);
    const crowd = round === 1 && step === "hand";
    const car = round !== 2 || !walk ? "none" : ["left", "right", "again", "turn", "car"].includes(step) ? "turning" : "stopped";
    const across = step === "done",
      last = round === rounds.length - 1;
    const words = crowd
      ? "Other people go. The hand is lit. We wait."
      : step === "pole" && round === 3
        ? "It changed to the hand. Press for the next signal."
        : step === "clear" && car === "stopped"
          ? "The car has stopped. The way is clear. Start to cross."
          : across && last
            ? finish
            : prompt;
    return { action, walk, car, crowd, across, last, words, midway: step.startsWith("mid") || step === "far" };
  }
  /** A premature tap leaves the player in place and gives the reason, without a penalty. */
  function choose(state, id) {
    const { round, step } = state,
      { action, walk, car, last, words } = view(state);
    if (id !== action) {
      const note =
        id !== "go"
          ? words
          : step === "hand"
            ? "The hand is lit. We wait."
            : !walk
              ? "The hand is lit. We wait. " + words
              : step === "curb"
                ? "Stop at the curb first."
                : car === "turning" && step !== "car"
                  ? "A car is turning. " + words
                  : words;
      return { state, note };
    }
    if (step === "done") return { state: start(last ? 0 : round + 1) };
    return { state: { round, step: step === "turn" && car === "turning" ? "car" : steps[step][1] } };
  }
  return { rounds, finish, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = crossStreet;
