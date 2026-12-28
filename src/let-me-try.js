/**
 * let-me-try.js — Help that is too much: a friend takes over, a stranger takes an arm, and a neighbor does more than was asked.
 * Kwame can show how on another jar while the sauce stays with the player, and a bag handed over can be swapped back. No choice is wrong.
 */
const letMeTryTrip = (() => {
  "use strict";
  const rounds = ["The tight jar", "Someone takes my arm", "Just one bag"];
  const start = (round = 0) => ({ round, step: ["jar", "arm", "bags"][round] });

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending }) {
    switch (step) {
      case "jar":
        return {
          words: "You’re making pasta. The jar of sauce is hard to open. Kwame reaches for it. “Let me do that!”",
          choices: [
            ["try", "Me first", "Say I want to try first"],
            ["both", "Together", "Ask him to hold the jar while I turn"],
            ["him", "Kwame", "Let Kwame open it"]
          ],
          message: "Let me try first. I’ll ask if I need help."
        };
      case "try":
        return {
          words: "Kwame puts his hands down and waits. You turn the lid. It doesn’t move.",
          choices: [
            ["towel", "A towel", "Dry the lid and try with a towel"],
            ["show", "Show me", "Ask Kwame to show me on another jar"],
            ["him", "Kwame", "Ask Kwame to open it"]
          ],
          message: "I’m not done yet. Please wait."
        };
      case "shown":
        return {
          words:
            "Kwame takes a jar of pickles. He taps the edge of the lid on the counter, then turns it with a towel. Pop! Your sauce is still in your hands.",
          choices: [
            ["copy", "My turn", "Try it his way myself"],
            ["both", "Together", "Ask him to hold the jar while I turn"],
            ["him", "Kwame", "Ask Kwame to open it"]
          ],
          message: "Can you show me on another jar?"
        };
      case "pot":
        return {
          words:
            {
              towel: "Pop! You did it with the towel. ",
              copy: "You tap the lid and turn it with the towel. Pop! You did it his way. ",
              both: "Kwame holds the jar, and you turn. Pop! ",
              him: "Kwame opens it. “You made it loose!” he says. "
            }[how] + "Then he takes your spoon and stirs your sauce.",
          choices: [
            ["back", "My spoon", "Ask for my spoon back"],
            ["job", "A job", "Give him something else to do"],
            ["stir", "Let him", "Let him stir"]
          ],
          message: "I’m the cook today. Can you set the table?"
        };
      case "arm":
        return {
          words: "You’re waiting to cross the street. Someone you don’t know takes your arm. “I’ll help you!” she says.",
          choices: [
            ["stop", "Stop", "Say or show stop"],
            ["step", "Move back", "Move away from her"],
            ["okay", "It’s OK", "Say it’s OK"]
          ],
          message: "Please let go of my arm."
        };
      case "step":
        return {
          words: "You move back, and she lets go. She holds out her hand again.",
          choices: [
            ["stop", "Stop", "Say or show stop"],
            ["leave", "Bookstore", "Go into the bookstore"]
          ],
          message: "No, thank you. I’m fine."
        };
      case "okay":
        return {
          words: "She holds your arm and talks fast. The light still says wait. You can change your mind.",
          choices: [
            ["stop", "Stop", "Ask her to let go"],
            ["beside", "Near me", "Ask her to stand next to me and not hold me"]
          ],
          message: "Please don’t hold my arm. You can stand next to me."
        };
      case "stop":
        return {
          words: "She lets go. “Oh! I only wanted to help,” she says. You don’t have to explain.",
          choices: [
            ["ask", "Ask first", "Tell her to ask first"],
            ["beside", "Near me", "Tell her she can wait next to me"],
            ["done", "Nothing", "Say nothing and look at the light"]
          ],
          message: "Please ask me before you touch me."
        };
      case "bags":
        return {
          words: "You come home with two heavy bags. “Do you want some help?” asks Omar. He waits for your answer.",
          choices: [
            ["one", "One bag", "Give him one bag"],
            ["door", "The door", "Ask him to hold the door"],
            ["none", "No, thanks", "Carry both bags myself"]
          ],
          message: "Can you take one bag, please? I’ll take the other."
        };
      case "which":
        return {
          words: "Omar picks up the bag with your new phone in it. You’d rather carry that one yourself.",
          choices: [
            ["swap", "Swap bags", "Ask to swap bags"],
            ["fine", "That’s fine", "Let him carry it"]
          ],
          message: "Can I take that one? You take the other."
        };
      case "inside":
        return {
          words:
            {
              fine: "You each carry one bag. ",
              swap: "“Sure,” says Omar, and you swap. He carries the food, and you carry your phone. ",
              door: "Omar holds the door, and you carry the bags. "
            }[how] + "In your kitchen, he asks, “Shall I put it all away?”",
          choices: [
            ["cold", "Cold food", "Only the cold things"],
            ["all", "Yes", "Yes, all of it"],
            ["enough", "Enough", "Say that’s enough help"]
          ],
          message: "Only the cold things, please. I’ll do the rest."
        };
      case "cups":
        return {
          words:
            (how === "all" ? "Omar puts it all away. " : "Omar puts the milk away. ") +
            "Then he moves your cups to the top shelf. “That looks better!” You didn’t ask for that.",
          choices: [
            ["return", "Put back", "Ask him to put the cups back"],
            ["why", "Tell why", "Tell him I can’t reach up there"],
            ["keep", "Keep it", "Leave the cups there"]
          ],
          message: "Please don’t move my things. I need them where they were."
        };
      case "done":
        return {
          words: {
            back: "“Sorry,” says Kwame, and gives you the spoon. The sauce is just how you like it.",
            job: "“On it!” says Kwame. He sets the table. You finish the sauce.",
            stir: "He stirs, and you cook the pasta. You can ask for the spoon any time.",
            ask: "“Please ask me first.” She steps back. “I’ll ask next time,” she says. Now she knows.",
            beside: "She stands next to you with her hands down. You both wait for the light.",
            done: "She steps back. You wait for the light by yourself.",
            leave: "You go into the bookstore. When you come out, she’s gone.",
            none: "You carry one bag, and then the other. “I’m next door if you need me,” says Omar.",
            enough: "“Sure,” says Omar on his way out. “See you tomorrow!” You put everything where you like it.",
            return: "“Of course,” says Omar. He puts the cups back where they were.",
            why: "“Oh, I didn’t think of that!” says Omar. He puts them back on the low shelf.",
            keep: "You leave the cups there for now. It’s your kitchen. You can move them any time."
          }[ending]
        };
    }
  }

  /** Every choice leads on. A yes to one thing is never a yes to the next one, so the person is asked again. */
  function choose(state, id) {
    const { step } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "jar":
      case "try":
      case "shown":
        if (id === "show") return go("shown");
        return id === "try" ? go("try") : go("pot", { how: id });
      case "arm":
        return go(id);
      case "step":
      case "okay":
        if (id === "stop") return go("stop");
        break;
      case "bags":
        if (id === "one") return go("which");
        if (id !== "none") return go("inside", { how: id });
        break;
      case "which":
        return go("inside", { how: id });
      case "inside":
        if (id !== "enough") return go("cups", { how: id });
        break;
    }
    return go("done", { ending: id });
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = letMeTryTrip;
