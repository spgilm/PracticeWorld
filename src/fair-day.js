/** fair-day.js — A day at the fair: rides that can stop, four tickets to spend, and an evening that two friends end in their own way. */
const fairDayTrip = (() => {
  "use strict";
  const rounds = ["Which ride?", "Four tickets", "The lights go on"];
  /** Where each round of the fair starts: the second round (1) at the booth with four tickets and six cans, the others at the rides or in the evening. */
  const start = (round = 0) =>
    round === 1 ? { round, step: "booth", tickets: 4, cans: 6 } : { round, step: ["rides", "", "evening"][round] };

  /** `wheels` is true for a player in their own wheelchair, who rides in it. */
  function view({ step, how, ending, tickets, cans, animal }, wheels = false) {
    switch (step) {
      case "rides":
        return {
          words: "You’re at the fair with Kwame. “You pick first!” he says. What would you like?",
          choices: [
            ["wheel", "Big wheel", "Ride the big wheel"],
            ["carousel", "Carousel", "Ride the carousel"],
            ["watch", "Watch", "Watch from here"]
          ],
          message: "I want to watch first."
        };
      case "top":
        return {
          words: (wheels ? "Your chair is locked in place. " : "") + "The wheel stops at the top. It swings a little. What do you do?",
          choices: [
            ["look", "Look", "Look around"],
            ["hold", "Hold on", "Hold on to the bar"],
            ["down", "Down", "Tell the worker I want to get off"]
          ],
          message: "I want to get off now, please."
        };
      case "animals":
        return {
          words: wheels
            ? "The floor is flat, and there’s room for your chair next to each animal. Who do you ride with?"
            : "Up and down, around and around. Who do you ride on?",
          choices: [
            ["horse", "Horse", wheels ? "Ride next to the horse" : "Ride on the horse"],
            ["dragon", "Dragon", wheels ? "Ride next to the dragon" : "Ride on the dragon"]
          ],
          message: "Please stop the ride. I want to get off."
        };
      case "around":
        return {
          words: "The music plays. Kwame waves from the " + (animal === "horse" ? "dragon" : "horse") + ". The ride stops. One more time?",
          choices: [
            ["more", "Again", "Ride one more time"],
            ["off", "Get off"]
          ],
          message: "That’s enough for me."
        };
      case "watching":
        return {
          words: "Kwame goes up on the big wheel. You see him every time he comes around.",
          choices: [
            ["wave", "Wave", "Wave to Kwame"],
            ["photo", "A picture", "Take a picture of the wheel"],
            ["try", "Try one", "Go on a ride now"]
          ],
          message: "I like watching. You go!"
        };
      case "booth":
        return {
          words: "You have four tickets. Knock down the cans and win a prize! It costs two tickets.",
          choices: [
            ["play", "Play", "Play for two tickets"],
            ["nia", "Nia plays", "Give Nia two tickets to play"],
            ["snack", "A snack", "Look at the snacks first"]
          ],
          message: "How many tickets is it?"
        };
      case "throw":
        return {
          words: cans === 6 ? "You get one ball. Where do you throw?" : "Three cans are still up. Where do you throw?",
          choices: [
            ["top", "High", "Throw high"],
            ["low", "Low", "Throw low"]
          ],
          message: "Can I throw from closer, please?"
        };
      case "some":
        return {
          words: "Three cans fall, and three stay up. Another ball costs your last two tickets. A lemonade costs two, too.",
          choices: [
            ["more", "One more", "Throw one more ball"],
            ["snack", "Snacks", "See what I can get with two tickets"]
          ],
          message: "I need a minute to decide."
        };
      case "prize":
        return {
          words:
            (how === "nia"
              ? "Nia throws, and all the cans fall! “You pick the prize,” she says."
              : "All the cans are down! You win a prize.") + " Which one?",
          choices: [
            ["bear", "The bear"],
            ["kite", "The kite"]
          ],
          message: "Can I see that one, please?"
        };
      case "snacks":
        return {
          words: "You have " + (tickets === 4 ? "four" : "two") + " tickets. A lemonade or popcorn is two tickets. What would you like?",
          choices: [
            ["lemonade", "Lemonade"],
            ["popcorn", "Popcorn"],
            ["keep", "Nothing", "Keep my tickets"]
          ],
          message: "What’s in it, please?"
        };
      case "evening":
        return {
          words: "It’s getting dark. You’re tired. “Let’s stay for the fireworks!” says Kwame.",
          choices: [
            ["stay", "Stay", "Stay for the fireworks"],
            ["home", "Go home"],
            ["rest", "A break", "Take a break in the quiet tent"]
          ],
          message: "I’m tired. I need a break."
        };
      case "tent":
        return {
          words: "The tent is cool and quiet. You can stay here. What would you like?",
          choices: [
            ["stay", "Fireworks", "Go back for the fireworks"],
            ["quiet", "Stay here", "Stay in the quiet tent"],
            ["home", "Go home"]
          ],
          message: "I want to stay here a little longer."
        };
      case "boom":
        return {
          words: "BOOM! Red, green and gold. It’s beautiful, and it’s very loud.",
          choices: [
            ["ears", "My ears", "Cover my ears"],
            ["back", "Move back", "Watch from farther away"],
            ["home", "Go home"]
          ],
          message: "It’s too loud for me here."
        };
      case "leaving":
        return {
          words: "“I’d like to stay,” says Kwame. “Is that OK?” You want to go. How do you get home?",
          choices: [
            ["nia", "With Nia", "Go home with Nia"],
            ["bus", "The bus", "Take the bus"],
            ["wait", "Ask Kwame", "Ask Kwame to come with me"]
          ],
          message: "You can stay. I’m going home now."
        };
      case "done":
        return {
          words: {
            look: "You see the lake, the library and your own street. It all looks so small!",
            hold: "You hold the bar. Kwame tells you about his cat until the wheel moves again.",
            down: "The worker brings you down. “Thanks for telling me,” she says. Kwame gets off with you.",
            more: "Around you go again. You know the song by now.",
            off: "You get off, and the ground is still turning. Kwame laughs. He feels it, too.",
            wave: "You wave, and Kwame waves back with both hands.",
            photo: "It’s a good one. Kwame wants it, too.",
            bear:
              how === "nia" ? "You take the bear. “Good pick!” says Nia." : "The bear is as big as your arm. It’s coming home with you.",
            kite: how === "nia" ? "You take the kite. “Let’s fly it on Sunday!” says Nia." : "A red kite! Now you need some wind.",
            lemonade: "It’s cold and sour. Just right." + (tickets ? " You still have two tickets." : ""),
            popcorn: "It’s warm and salty. Nia gets some, too." + (tickets ? " You still have two tickets." : ""),
            keep: "You keep your tickets. The fair is here all week.",
            quiet: "You stay in the tent. Kwame watches the fireworks. He’ll meet you here afterward.",
            ears: "That’s better. You see every color, and the boom is soft now.",
            back: "By the gate, it’s only a little pop. You can still see it all.",
            nia: "“I’m tired, too,” says Nia. You see the fireworks from the road.",
            bus: "You take the bus. On the way, Kwame sends you a picture of the last one.",
            wait: "“Sure,” says Kwame. “Let’s go.” You go home together."
          }[ending]
        };
    }
  }
  /** Nothing gets a reason here, because nothing is a mistake. Tickets that are spent stay spent. */
  function choose(state, id) {
    const { step, tickets } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } }),
      done = (ending, extra) => go("done", { ending, ...extra });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "rides":
        return go({ wheel: "top", carousel: "animals", watch: "watching" }[id]);
      case "animals":
        return go("around", { animal: id });
      case "watching":
        return id === "try" ? go("rides") : done(id);
      case "booth":
        if (id === "snack") return go("snacks");
        return id === "play" ? go("throw", { tickets: tickets - 2 }) : go("prize", { tickets: tickets - 2, cans: 0, how: "nia" });
      case "throw":
        // The first ball takes three cans wherever it goes, and the second one takes the rest.
        return state.cans === 6 ? go("some", { cans: 3, aim: id }) : go("prize", { cans: 0 });
      case "some":
        return id === "more" ? go("throw", { tickets: tickets - 2 }) : go("snacks");
      case "snacks":
        return done(id, id === "keep" ? {} : { tickets: tickets - 2 });
      case "evening":
      case "tent":
      case "boom":
        if (id === "stay") return go("boom");
        if (id === "rest") return go("tent");
        return id === "home" ? go("leaving") : done(id);
      default:
        return done(id);
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = fairDayTrip;
