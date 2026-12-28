/** lost-phone.js — A phone that is gone: somewhere at home, on a day out, and a message from someone who says they have it. */
const lostPhoneTrip = (() => {
  "use strict";
  const rounds = ["It was right here", "I’m out without it", "Someone has my phone?"];
  const start = (round = 0) => ({ round, step: ["gone", "out", "message"][round] });

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending }) {
    switch (step) {
      case "gone":
        return {
          words: "You want to call a friend. Your phone isn’t in your pocket.",
          choices: [
            ["ring", "Call it", "Ask Kwame to call my phone"],
            ["think", "Think back", "Think where I had it"],
            ["bag", "My bag", "Look in my bag"]
          ],
          message: "I can’t find my phone. Can you call it, please?"
        };
      case "bag":
        return {
          words: "Your bus pass, your gum and a pen. No phone.",
          choices: [
            ["ring", "Call it", "Ask Kwame to call my phone"],
            ["think", "Think back", "Think where I had it"]
          ],
          message: "I can’t find my phone. Can you call it, please?"
        };
      case "look":
        return {
          words:
            how === "ring"
              ? "Kwame calls your phone. Bzz! Something shakes. Where do you look?"
              : "You came in and hung up your coat. Then you sat down for a movie. Where do you look?",
          choices: [
            ["coat", "Coat", "Look in my coat"],
            ["sofa", "Sofa", "Look on the sofa"]
          ],
          message: "Can you help me look?"
        };
      case "found":
        return {
          words: "There it is, under the pillow! What would help next time?",
          choices: [
            ["spot", "One place", "Always put it in one place"],
            ["loud", "Louder", "Make it ring louder"],
            ["same", "Nothing", "Leave it as it is"]
          ],
          message: "I found it! Thanks for your help."
        };
      case "out":
        return {
          words: "You’re at the library. Nia is picking you up at four. Your phone is gone.",
          choices: [
            ["desk", "The desk", "Ask at the desk"],
            ["back", "My table", "Go back to my table"],
            ["minute", "A minute", "Take a minute first"]
          ],
          message: "I lost my phone. Did someone bring you one?"
        };
      case "back":
        return {
          words: "Your book is still on the table. Your phone isn’t.",
          choices: [
            ["desk", "The desk", "Ask at the desk"],
            ["stay", "Wait here", "Wait here for Nia"]
          ],
          message: "I lost my phone. Did you see one here?"
        };
      case "minute":
        return {
          words: "You sit down and breathe. You had your phone when you came in.",
          choices: [
            ["desk", "The desk", "Ask at the desk"],
            ["back", "My table", "Go back to my table"]
          ],
          message: "I need a minute. I lost my phone."
        };
      case "desk":
        return {
          words: "“Nobody brought me one yet,” says Rosa. “Do you want to call someone from here?”",
          choices: [
            ["card", "My card", "Read the number on the card in my wallet"],
            ["know", "I know it", "Call Nia’s number, I know it"],
            ["none", "No number", "I don’t know a number"]
          ],
          message: "May I use your phone, please?"
        };
      case "none":
        return {
          words: "“That’s OK,” says Rosa. “I can look up your work. You can show me a note or wait here for Nia.”",
          choices: [
            ["work", "My work", "Ask Gus at work to call Nia"],
            ["note", "A note", "Show Rosa a note about Nia"],
            ["stay", "Wait here", "Wait here for Nia"]
          ],
          message: "Nia is coming at four. Can I wait here for her?"
        };
      case "called":
        return {
          words: "“I’ll come inside and find you,” says Nia. That’s settled. What about your phone?",
          choices: [
            ["lock", "Lock it", "Lock it from the library’s computer"],
            ["number", "A number", "Leave a number at the desk"],
            ["later", "Later", "Do that later"]
          ],
          message: "Can you help me lock my phone from here?"
        };
      case "message":
        return {
          words: "Nia gets a message for you. “We found your phone! Send the PIN.”",
          choices: [
            ["send", "Send it", "Send my PIN"],
            ["who", "Ask Nia", "Ask Nia if she knows the number"],
            ["quiet", "No answer", "Don’t answer"]
          ],
          message: "Nia, do you know this number?"
        };
      case "hurry":
        return {
          words: "Nia doesn’t know the number. Another text comes. “Hurry! Just the PIN.”",
          choices: [
            ["send", "Send it", "Send my PIN"],
            ["quiet", "No answer", "Leave it alone"],
            ["block", "Block it", "Block that number"]
          ],
          message: "I won’t send that. Nia, please don’t answer."
        };
      case "still":
        return {
          words: "You call your phone company to stop service on the lost phone. What next?",
          choices: [
            ["wait", "Library", "Check with the library"],
            ["stop", "My number", "Ask if I can keep my number"]
          ],
          message: "My phone is lost. Please stop my number."
        };
      case "library":
        return {
          words: "You reach Rosa at the library. “Someone brought a phone. What does yours look like?”",
          choices: [
            ["tell", "Tell her", "Tell her it’s blue with a star"],
            ["go", "Go there", "Go there and look"]
          ],
          message: "My phone is blue. It has a star on the back."
        };
      case "yours":
        return {
          words: "“Is this the one?” asks Rosa. It’s blue, with a star. How do you show it’s yours?",
          choices: [
            ["pin", "Open it", "Type my PIN myself"],
            ["photo", "My picture", "Tell her what picture is on it"]
          ],
          message: "Yes, that’s mine. I can open it."
        };
      case "done":
        return {
          words: {
            spot: "You keep your phone in a bowl on the table.",
            loud: "You turn it up. Next time, you’ll hear it in the kitchen, too.",
            same: "You leave the sound as it is.",
            stay: "At four, Nia walks in. “You didn’t answer, so I came to look for you.”",
            note: "You show Rosa a note that says “Nia at 4.” At four, Nia walks in.",
            work: "You ask Gus at work to call Nia. At four, Nia walks in.",
            lock: "Nia agrees. Your phone says “Lost. Please call 555-0148.” You sign out of the computer.",
            number: "“Sure, give them mine,” says Nia. Rosa writes it down.",
            later: "You go home with Nia. You can lock your phone from there, too.",
            stop: "“Your number is stopped,” they say. “You can have it back on another phone.”",
            pin: "It opens! Rosa looked away while you typed.",
            photo: "“A dog in a hat,” you say. Rosa looks. “Then it’s yours!”"
          }[ending]
        };
    }
  }
  /** Two reasons in all: the coat is empty, and a PIN stays with the player. Everything else leads on. */
  function choose(state, id) {
    const { step, how } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    if (id === "send") return { state, note: "Keep your PIN. Someone who found your phone can give it back without it." };
    if (id === "coat")
      return {
        state,
        note: "Only your keys are in there. " + (how === "ring" ? "Something on the sofa is still shaking." : "Try the sofa.")
      };
    switch (step) {
      case "gone":
      case "bag":
        return id === "bag" ? go("bag") : go("look", { how: id });
      case "look":
        return go("found");
      case "out":
      case "back":
      case "minute":
        return id === "stay" ? go("done", { ending: id }) : go(id);
      case "desk":
        return id === "none" ? go("none") : go("called", { how: id });
      case "message":
      case "hurry":
        return go(id === "who" ? "hurry" : "still");
      case "still":
        return id === "wait" ? go("library") : go("done", { ending: id });
      case "library":
        return go("yours");
      default:
        return go("done", { ending: id });
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = lostPhoneTrip;
