/** dog-walk.js — Walking a neighbor's dog: a street that may be too hot, a stranger who wants to pet him, and a leash that slips. */
const dogWalkTrip = (() => {
  "use strict";
  const rounds = ["Before we go", "Can I pet him?", "He runs!"];
  const start = (round = 0) => ({ round, step: ["home", "stranger", "slip"][round] });

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending }) {
    switch (step) {
      case "home":
        return {
          words: "Ray’s foot hurts today. “Would you walk Pickle for me?” he asks. Pickle wags his tail.",
          choices: [
            ["leash", "The leash", "Yes. Take the leash"],
            ["ask", "Ask first", "Ask what Pickle is like on a walk"],
            ["no", "Not today", "Say that I can’t today"]
          ],
          message: "What do I need to know about Pickle?"
        };
      case "asked":
        return {
          words: "“He pulls when he sees a squirrel,” says Ray. “And he’s shy with new people.”",
          choices: [
            ["leash", "The leash", "OK. Take the leash"],
            ["no", "Not today", "Say that I can’t today"]
          ],
          message: "Can you show me how to hold the leash?"
        };
      case "hot":
        return {
          words: "The sun is strong. The street is too hot for Pickle’s paws. Where do you go?",
          choices: [
            ["street", "The street", "Walk on the street"],
            ["grass", "The grass", "Walk on the grass, in the shade"],
            ["evening", "Evening", "Come back this evening"]
          ],
          message: "The street is too hot for his paws."
        };
      case "stranger":
        return {
          words: "“What a cute dog! Can I pet him?” asks Andre. You don’t know him. Pickle stands behind you.",
          choices: [
            ["yes", "Give space", "Wait and let Pickle come over if he wants"],
            ["look", "Look first", "Look at Pickle first"],
            ["no", "No", "No, sorry"]
          ],
          message: "He’s shy. Please give him space. Let him come to you."
        };
      case "shy":
        return {
          words: "His tail is down, and he leans away. That can mean “not now.” What do you tell Andre?",
          choices: [
            ["time", "Wait a bit", "Please give him some time"],
            ["no", "Not now", "Not now, sorry"]
          ],
          message: "Please give him room. Don’t touch him."
        };
      case "sniff":
        return {
          words:
            (how === "time" ? "Andre waits. " : "Andre gives him space. ") +
            "Pickle comes over on his own. He sniffs, relaxes and leans against Andre.",
          choices: [
            ["side", "Shoulder", "You can pet his shoulder"],
            ["enough", "That’s all", "That’s enough for today"]
          ],
          message: "Please be gentle. Stop if he moves away."
        };
      case "slip":
        return {
          words: "A squirrel! Pickle jumps, and the leash slips out of your hand. He runs across the grass.",
          choices: [
            ["call", "Call him", "Stop and call his name"],
            ["chase", "Go after", "Go after him"],
            ["help", "Ask for help", "Ask Omar at the gate for help"]
          ],
          message: "Please help me. The dog got away!"
        };
      case "game":
        return {
          words: "He looks back and runs faster. He thinks it’s a game! What now?",
          choices: [
            ["call", "Call him", "Stop and call his name"],
            ["help", "Ask for help", "Ask Omar at the gate for help"]
          ],
          message: "Please help me. The dog got away!"
        };
      case "near":
        return {
          words:
            (how === "help" ? "Omar closes the gate, so Pickle can’t get to the street. " : "You stay where you are. “Pickle!” ") +
            "He stops and looks at you.",
          choices: [
            ["treat", "A treat", "Hold out a treat"],
            ["slow", "Go slowly", "Go to him slowly"]
          ],
          message: "Please stand still. He’s coming back."
        };
      case "back":
        return {
          words:
            (how === "treat" ? "Crunch! You have the leash again. " : "He waits for you. You have the leash again. ") +
            "Your heart beats fast. And now?",
          choices: [
            ["home", "Go home", "Take Pickle home"],
            ["on", "Walk on", "Hold the leash short and walk on"],
            ["sit", "Sit down", "Sit down together first"]
          ],
          message: "I need a minute. That was scary."
        };
      case "ray":
        return {
          words: "“How was it?” asks Ray. Pickle drinks a whole bowl of water.",
          choices: [
            ["tell", "Tell him", "Tell him that Pickle ran away"],
            ["later", "Later", "Tell him later"]
          ],
          message: "The leash slipped, and he ran. He’s OK."
        };
      case "done":
        return {
          words: {
            no: "“No problem. Thanks for telling me,” says Ray. He asks Mei.",
            grass: "The grass is cool. Pickle rolls in it, with all four feet in the air.",
            evening: "At seven, the street is cool again. Pickle waits at the door for you.",
            refuse: "“OK! Have a nice walk,” says Andre. Pickle walks on, and his tail comes up again.",
            side: "Andre pets his shoulder. Pickle stays close to him.",
            enough: "“Thanks, Pickle!” says Andre. Pickle got to know him, and that’s enough.",
            on: "You hold the leash short. The next squirrel can sit in its tree.",
            sit: "You sit in the shade. Pickle puts his head on your foot.",
            tell: "“He did that to me, too!” says Ray. He shows you how to hold the leash.",
            later: "You’re tired. You can tell him tomorrow, when you bring the leash back."
          }[ending]
        };
    }
  }
  /** One reason in all: a street that hurts a hand hurts paws, too. */
  function choose(state, id) {
    const { step } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } }),
      done = ending => go("done", { ending });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "home":
      case "asked":
        return id === "leash" ? go("hot") : id === "ask" ? go("asked") : done(id);
      case "hot":
        if (id === "street") return { state, note: "Too hot for your hand is too hot for his paws. Try the grass, or go later." };
        return done(id);
      case "stranger":
      case "shy":
        if (id === "look") return go("shy");
        return id === "no" ? done("refuse") : go("sniff", { how: id });
      case "slip":
      case "game":
        return id === "chase" ? go("game") : go("near", { how: id });
      case "near":
        return go("back", { how: id });
      case "back":
        return id === "home" ? go("ray") : done(id);
      default:
        return done(id);
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = dogWalkTrip;
