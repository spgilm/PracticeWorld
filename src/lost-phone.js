/**
 * lost-phone.js — A phone that is gone: somewhere at home, on a day out, and a message from someone who says they have it.
 * Then a phone that someone talks with, two phones that look the same, and one that was in the other bag (items 698–700).
 */
const lostPhoneTrip = (() => {
  "use strict";
  const rounds = [
    "It was right here",
    "I’m out without it",
    "Someone has my phone?",
    "My phone is my voice",
    "Two blue phones",
    "I found it after all"
  ];
  /** The people who were told that the phone is lost, and what they say when it is found (700). */
  const toTell = {
    rosa: ["Library", "Tell Rosa I found it", "“Good news!” says Rosa. She stops looking."],
    company: ["My number", "Ask for my number back", "“Your number works again,” says the phone company."],
    nia: ["Nia", "Tell Nia I found it", "“Phew!” writes Nia."]
  };
  const start = (round = 0) => ({
    round,
    step: ["gone", "out", "message", "silent", "two", "bagged"][round],
    ...(round === 5 ? { told: [] } : {})
  });

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending, pick, told = [] }) {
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
      case "silent":
        return {
          words: "You talk with your phone, and now it’s gone. You’re at the library desk.",
          choices: [
            ["strip", "My strip", "Take out my picture strip"],
            ["paper", "Write it", "Write it down"],
            ["hands", "Show it", "Show it with my hands"]
          ],
          message: "I talk with my phone. I lost it."
        };
      case "looks":
        return {
          words:
            {
              strip: "You point to a phone and a question mark.",
              paper: "You write “Phone lost.”",
              hands: "You hold a hand to your ear. Then you open both hands.",
              more: "“Take your time,” says Rosa."
            }[how] + " “What does your phone look like?” asks Rosa.",
          choices: [
            ["blue", "Blue", "Show her something blue"],
            ["star", "A star", "Show her a star"]
          ],
          message: "My phone is blue. It has a star on the back."
        };
      case "right":
        return {
          words:
            "“" +
            (pick === "blue" ? "Blue? And does it have a star on it?" : "A star? And is the phone blue?") +
            "” asks Rosa. She waits for you.",
          choices: [
            ["yes", "Yes", "Nod for yes"],
            ["no", "Not yet", "Show her that I need more time"]
          ],
          message: "Yes, that’s right."
        };
      case "until":
        return {
          words: "“It isn’t here yet,” says Rosa. “What do you need until it comes?”",
          choices: [
            ["dana", "Call Dana", "Show Rosa Dana’s number"],
            ["board", "A board", "Ask for a board with pictures"],
            ["sit", "Wait here", "Wait here with my things"]
          ],
          message: "Can you call Dana for me, please?"
        };
      case "two":
        return {
          words: "Two blue phones with a star came in. Yours has a broken corner. “Which one is it?” asks Rosa.",
          choices: [
            ["first", "Number 1", "Point to the first one"],
            ["second", "Number 2", "Point to the second one"],
            ["closer", "Look first", "Look at both of them first"]
          ],
          message: "Can I look at both of them, please?"
        };
      case "know":
        return {
          words:
            (pick === "closer" ? "You look at both of them, front and back. " : "") +
            "“How do you know it’s yours?” asks Rosa. She doesn’t ask for your PIN.",
          choices: [
            ["corner", "A corner", "Say that mine has a broken corner"],
            ["photo", "My picture", "Say what picture is on it"],
            ["unsure", "Not sure", "Say that I’m not sure"]
          ],
          message: "Mine has a broken corner and a picture of a dog."
        };
      case "not":
        return {
          words:
            "Rosa looks at number 1. " +
            (how === "corner" ? "All its corners are fine." : "It has a cake on it.") +
            " “This one isn’t yours,” she says.",
          choices: [
            ["other", "Number 2", "Look at the other one"],
            ["leave", "Leave them", "Leave both of them here"]
          ],
          message: "Can we look at the other one, please?"
        };
      case "bagged":
        return {
          words: told.length
            ? toTell[told.at(-1)][2] + (told.length === 1 ? " Two are still on your list." : " One is still on your list.")
            : "Your phone was in your other bag! Yesterday you told three people that it’s lost.",
          choices: [
            ...Object.entries(toTell)
              .filter(([id]) => !told.includes(id))
              .map(([id, [tag, name]]) => [id, tag, name]),
            ...(told.length ? [["rest", "Later", "Leave the rest for later"]] : [])
          ],
          message: "I found my phone. Thanks for your help!"
        };
      case "done":
        return {
          words: {
            dana: "Rosa calls Dana. Dana comes with your other talker.",
            board: "Rosa prints a board with pictures. You can say a lot more with it.",
            sit: "You wait with your things. Then someone brings a blue phone with a star.",
            match: "Rosa looks at number 2. " + (how === "corner" ? "It has a broken corner." : "A dog in a hat!") + " “Then it’s yours!”",
            unsure: "“That’s OK,” says Rosa. “I’ll keep them both safe. Come back any time.”",
            leave: "Both phones stay at the desk. Rosa writes down what yours looks like.",
            all: (told.length ? toTell[told.at(-1)][2] : "") + " That was the last one on your list.",
            rest: "Your list keeps what’s still open. You can do it tomorrow.",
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
      case "silent":
        return go("looks", { how: id });
      case "looks":
        return go("right", { pick: id });
      case "right":
        return id === "yes" ? go("until") : go("looks", { how: "more" });
      case "two":
        return go("know", { pick: id });
      case "know":
        if (id === "unsure") return go("done", { ending: id });
        return state.pick === "first" ? go("not", { how: id }) : go("done", { how: id, ending: "match" });
      case "not":
        return go("done", { ending: id === "other" ? "match" : id });
      case "bagged": {
        if (id === "rest") return go("done", { ending: id });
        const told = [...state.told, id];
        return told.length === 3 ? go("done", { told, ending: "all" }) : go("bagged", { told });
      }
      default:
        return go("done", { ending: id });
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = lostPhoneTrip;
