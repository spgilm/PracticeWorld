/** camping.js — One night in a tent: three things in a bag that matter later, a noise in the dark, and a fire that has to be cold. */
const campingTrip = (() => {
  "use strict";
  const rounds = ["Three things", "What was that?", "Good night, fire"];
  const start = (round = 0) => (round === 0 ? { round, step: "pack", bag: [] } : { round, step: ["", "noise", "fire"][round] });
  /** What someone can choose from, three at a time. One of each three goes into the bag. */
  const things = [
    [
      ["light", "A light", "Pack a flashlight"],
      ["pillow", "Pillow", "Pack my own pillow"],
      ["cards", "Cards", "Pack a game of cards"]
    ],
    [
      ["jacket", "Jacket", "Pack a warm jacket"],
      ["plugs", "Earplugs", "Pack my earplugs"],
      ["book", "A book", "Pack a book"]
    ],
    [
      ["snack", "Snacks", "Pack snacks for everyone"],
      ["bear", "My bear", "Pack my old bear"],
      ["radio", "Radio", "Pack a little radio"]
    ]
  ];

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, bag = [], how, ending, warm }) {
    const has = thing => bag.includes(thing);
    switch (step) {
      case "pack":
        return {
          words: [
            "You’re going camping with Omar and Nia, for one night. Your bag has room for three things. What’s first?",
            "Two more. What else would you like to have there?",
            "One more, and the bag is full."
          ][bag.length],
          choices: things[bag.length],
          message: "What are you bringing, Omar?"
        };
      case "evening":
        return {
          words:
            "The tent is up. It gets dark and cold. " +
            (has("jacket") ? "Your jacket is warm. " : "Nia gives you a blanket. ") +
            "What would you like to do?",
          choices: [
            ["sit", "The fire", "Sit by the fire"],
            ["path", "Restroom", "Go to the restroom"],
            ["tent", "The tent", "Go into the tent"]
          ],
          message: "I’m cold. Can I have a blanket, please?"
        };
      case "noise":
        return {
          words: "It’s the middle of the night. Crunch, crunch. Something is outside! What do you do?",
          choices: [
            ["listen", "Listen", "Stay still and listen"],
            ["look", "Look", "Look out of the tent"],
            ["wake", "Wake Omar"]
          ],
          message: "Omar, wake up. I heard something."
        };
      case "listen":
        return {
          words: "Crunch. A bag rustles. It sounds small, and it sounds hungry.",
          choices: [
            ["look", "Look", "Look out of the tent"],
            ["wake", "Wake Omar"]
          ],
          message: "Omar, wake up. I heard something."
        };
      case "raccoon":
        return {
          words:
            (how === "wake" ? "“Hm? That’s a raccoon,” says Omar. " : "It’s a raccoon! ") +
            "It sits on the table and eats your bread. What now?",
          choices: [
            ["clap", "Clap", "Clap my hands, from the tent"],
            ["watch", "Watch it", "Watch it from the tent"],
            ["out", "Go out", "Go out and take the bread"]
          ],
          message: "There’s a raccoon on the table!"
        };
      case "gone":
        return {
          words:
            (how === "watch" ? "It eats a roll. Then it leaves." : "It takes a roll and leaves.") +
            " You wait until it’s gone. This camp has a food locker.",
          choices: [
            ["lock", "Lock it up", "Put the food in the camp locker"],
            ["omar", "Ask Omar", "Ask Omar to do it with me"],
            ["car", "The car", "Use the locker, then sleep in the car"]
          ],
          message: "Can you come with me? It’s dark."
        };
      case "fire":
        return {
          words: "Back to bedtime. Everybody is tired. The fire is small, but it’s still red.",
          choices: [
            ["bed", "Go to bed"],
            ["water", "Water", "Pour water on it"],
            ["ask", "Ask Omar", "Ask Omar what to do"]
          ],
          message: "How do we put out the fire?"
        };
      case "hiss":
        return {
          words:
            (how === "ask" ? "“Water, stir, water,” says Omar. He gives you the bucket. " : "") +
            (warm
              ? "More water. You stir it again, and it stops hissing. And now?"
              : "Ssss! Steam comes up. You stir it with a shovel. And now?"),
          choices: [
            ["feel", "Is it cold?", "Check for heat above the ashes without touching them"],
            ...(warm ? [] : [["more", "More water", "Pour more water and stir"]])
          ],
          message: "Is it cold? Please check it with me."
        };
      case "still":
        return {
          words: "You check above the ashes without touching them. Still warm! Too warm to leave.",
          choices: [["more", "More water", "Pour more water and stir"]],
          message: "It’s still warm. We need more water."
        };
      case "out":
        return {
          words: "It’s cold now. The fire is really out, and it’s very dark. Look up!",
          choices: [
            ["stars", "The stars", "Look at the stars"],
            ["sleep", "Sleep", "Go to sleep in the tent"],
            ["home", "Home", "Say that I want to sleep at home"]
          ],
          message: "I tried it, and I’d like to sleep at home."
        };
      case "done":
        return {
          words: {
            sit: has("cards")
              ? "You take out your cards. Nia wins twice, and you win once."
              : has("snack")
                ? "You pass your snacks around. Everybody wants more."
                : has("radio")
                  ? "Your radio plays an old song. Omar knows every word."
                  : "Omar tells a long story about a fish. It gets bigger every time.",
            path: has("light")
              ? "Your flashlight shows you the way there, and back again."
              : "Nia comes with you and brings her light. It’s nicer with two.",
            tent:
              (has("pillow")
                ? "Your own pillow smells like home. "
                : has("bear")
                  ? "Your old bear has the best spot. "
                  : "A rolled-up sweater makes a good pillow. ") +
              (has("plugs")
                ? "With your earplugs in, you don’t hear Omar snore."
                : has("book")
                  ? "You read until your eyes close."
                  : "Omar snores a little."),
            lock: "You put the food in the locker and close the latch. The raccoon has to go shopping.",
            omar: "Omar holds the light. You put the food in the locker and close the latch.",
            car: "The food stays in the closed locker. You sleep in the car. In the morning the windows are all fog.",
            stars: "There are more than you can count. One of them moves. It’s a plane, or maybe it isn’t.",
            sleep: "You hear the wind and one owl. Then it’s morning.",
            home: "“Sure,” says Nia. She drives you. You tried it, and now you know."
          }[ending]
        };
    }
  }
  /** Two reasons: a wild animal gets space, and a fire that is still red isn't left alone. Anything can go into the bag. */
  function choose(state, id) {
    const { step } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "pack": {
        const bag = [...state.bag, id];
        return go(bag.length < things.length ? "pack" : "evening", { bag });
      }
      case "noise":
      case "listen":
        return id === "listen" ? go("listen") : go("raccoon", { how: id });
      case "raccoon":
        if (id === "out") return { state, note: "Stay in the tent. It’s a wild animal, and it can bite." };
        return go("gone", { how: id });
      case "fire":
        if (id === "bed") return { state, note: "Not yet. A red fire can grow again in the wind. Water first." };
        return go("hiss", { how: id });
      case "hiss":
        if (id === "more") return go("hiss", { warm: true, how: "" });
        return state.warm ? go("out") : go("still");
      case "still":
        return go("hiss", { warm: true, how: "" });
      default:
        return go("done", { ending: id });
    }
  }
  return { rounds, things, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = campingTrip;
