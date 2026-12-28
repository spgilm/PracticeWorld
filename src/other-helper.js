/**
 * other-helper.js — Someone else today, a day when nobody else is free, and meeting new helpers before picking one. After one shoe
 * the player can wait for Robin, who asks first. Robin tells a new helper only what the player allows, and a trial week can stop
 * early with no reason given. No choice is wrong.
 */
const otherHelperTrip = (() => {
  "use strict";
  const rounds = ["Someone else today", "Nobody else is free", "I pick my helper"];
  const start = (round = 0) => ({ round, step: ["morning", "office", "cards"][round] });
  const names = { bea: "Bea", kofi: "Kofi" };

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, who, share, ending }) {
    switch (step) {
      case "morning":
        return {
          words: "Drew is here to help you get dressed. He’s nice, but today you want Robin to help you.",
          choices: [
            ["say", "Tell him", "Tell Drew I want Robin today"],
            ["note", "My note", "Show Drew a note"],
            ["pause", "Not yet", "Ask Drew to wait in the living room"]
          ],
          message: "I want Robin to help me today, please."
        };
      case "pause":
        return {
          words: "Drew goes to the living room. You have time to think about what you want.",
          choices: [
            ["say", "Tell him", "Tell Drew I want Robin today"],
            ["note", "My note", "Show Drew a note"],
            ["myself", "Myself", "Get dressed by myself"]
          ],
          message: "Please wait in the other room. I’ll call you."
        };
      case "why":
        return {
          words:
            (how === "note" ? "Drew reads your note. " : "") +
            "“OK,” says Drew. “Do you want to tell me why?” You can, and you don’t have to.",
          choices: [
            ["reason", "Say why", "Tell him why I want Robin"],
            ["private", "No", "Say I’d rather not tell him why"]
          ],
          message: "I don’t want to say why. Please ask for Robin."
        };
      case "call":
        return {
          words:
            (how === "reason"
              ? "“Robin lets me do my socks myself,” you say. “Good to know,” says Drew. "
              : "“That’s fine,” says Drew. He isn’t angry. ") + "He calls the office. Robin can come at 11 AM. It’s 9 AM now.",
          choices: [
            ["wait", "Wait", "Wait for Robin"],
            ["shoes", "Only shoes", "Let Drew help me with my shoes and nothing else"],
            ["myself", "Myself", "Get dressed by myself"]
          ],
          message: "You can help me with my shoes. I’ll do the rest."
        };
      case "first":
        return {
          words: "Drew ties your left shoe. One to go.",
          choices: [
            ["drew", "Drew", "Let Drew tie the other one too"],
            ["robin", "Wait", "Wait for Robin for the other one"],
            ["me", "Myself", "Tie the other one myself"]
          ],
          message: "Thanks. I’ll wait for Robin for the other one."
        };
      case "office":
        return {
          words: "Another day. You ask the office for someone else. “Sorry,” they write. “Only Drew is free today.”",
          choices: [
            ["when", "When?", "Ask when someone else can come"],
            ["part", "One thing", "Let Drew help me with one thing"],
            ["boss", "Who else?", "Ask who else I can talk to"]
          ],
          message: "When can someone else come? Who can I talk to?"
        };
      case "when":
        return {
          words: "“Robin can come tomorrow at 9 AM,” they write. What can wait until then?",
          choices: [
            ["all", "All of it", "Everything can wait until tomorrow"],
            ["part", "Drew now", "Ask Drew to help with lunch today"],
            ["boss", "Who else?", "Ask who else I can talk to"]
          ],
          message: "I need help with lunch today. Who else can I ask?"
        };
      case "part":
        return {
          words: "Drew comes at noon. “What should I do today?” he asks. “And what not?”",
          choices: [
            ["lunch", "Just lunch", "Ask him to make lunch and nothing else"],
            ["quiet", "Quiet", "Ask him to make lunch and not talk"],
            ["show", "My way", "Show him how I like it"]
          ],
          message: "Please make lunch. I’ll do the rest myself."
        };
      case "boss":
        return {
          words: "“You can talk to Taylor,” they write. Taylor decides who works with whom. She asks, “What do you want to change?”",
          choices: [
            ["today", "Just today", "I want someone else today"],
            ["always", "Every week", "I want someone else from now on"]
          ],
          message: "I want to talk about who helps me."
        };
      case "cards":
        return {
          words: "Another day. Taylor knows two people who could help you. You can meet them before you pick.",
          choices: [
            ["bea", "Bea", "Meet Bea"],
            ["kofi", "Kofi", "Meet Kofi"],
            ["both", "Both", "Meet both of them"]
          ],
          message: "I want to meet them first, please."
        };
      case "meet":
        return {
          words: (who === "both" ? "You meet Bea and Kofi." : "You meet " + names[who] + ".") + " What do you want to ask first?",
          choices: [
            ["no", "Saying no", "What do you do when I say no?"],
            ["fun", "Fun", "What do you like to do?"],
            ["days", "Days", "Which days can you come?"]
          ],
          message: "What do you do when I say no?"
        };
      case "think":
        return {
          words:
            {
              no:
                who === "both"
                  ? "“I stop,” says Bea. “I stop too,” says Kofi. “Then I ask what you want.” "
                  : "“I stop, and I ask what you want,” says " + names[who] + ". ",
              fun: { bea: "“I play cards,” says Bea. ", kofi: "“I cook,” says Kofi. ", both: "“Cards!” says Bea. “Cooking,” says Kofi. " }[
                who
              ],
              days: {
                bea: "“Mondays and Fridays,” says Bea. ",
                kofi: "“Tuesdays and Fridays,” says Kofi. ",
                both: "Bea can come on Mondays. Kofi can come on Tuesdays. Both can come on Fridays. "
              }[who]
            }[how] + "Later, Taylor asks you, “What do you think?”",
          choices:
            who === "both"
              ? [
                  ["bea", "Bea", "Try a week with Bea"],
                  ["kofi", "Kofi", "Try a week with Kofi"],
                  ["later", "Not now", "Take more time or ask to meet someone else"]
                ]
              : [
                  ["try", "Try it", "Try a week with " + names[who]],
                  ["more", "More time", "Ask for more time"],
                  ["none", "No", "Ask to meet someone else"]
                ],
          message: "Can we try it for a week first?"
        };
      case "intro":
        return {
          words: `${names[who]} helps you for a week. Before the first day, Robin asks what she can tell ${names[who]} about you.`,
          choices: [
            ["socks", "My socks", "That I do my socks myself"],
            ["quiet", "Quiet", "That I like a quiet morning"],
            ["nothing", "Nothing", "Nothing. I’ll tell them myself"]
          ],
          message: "You can tell them I like a quiet morning."
        };
      case "trial":
        return {
          words:
            {
              socks: `Robin tells ${names[who]}, “They like to do their socks themselves.” `,
              quiet: `Robin tells ${names[who]}, “They like a quiet morning.” `,
              nothing: `Robin just says hello. You tell ${names[who]} what you want yourself. `
            }[share] + "On day three, Taylor calls. “How is it going so far?”",
          choices: [
            ["keep", "Keep going", "Finish the week"],
            ["stop", "Stop now", "Stop the trial now"]
          ],
          message: "I’d like to stop the trial."
        };
      case "stopped":
        return {
          words: "“That’s OK,” says Taylor. “You don’t have to tell me why. What would you like next?”",
          choices: [
            ["none", "Someone else", "Meet someone else"],
            ["unsure", "Not sure", "Decide about the next visit later"]
          ],
          message: "I don’t know yet."
        };
      case "later":
        return {
          words: "“You don’t have to pick either of them,” says Taylor. “Would you like more time or someone else?”",
          choices: [
            ["more", "More time", "Take more time to decide"],
            ["none", "Neither", "Ask to meet someone else"]
          ],
          message: "I’d like to meet someone else, please."
        };
      case "done":
        return {
          words: {
            wait: "You have breakfast first. At 11 AM, Robin is here. You put on your socks, and she waits.",
            myself: "You get dressed by yourself. It takes longer, and that’s OK. Drew is in the living room if you need him.",
            all: "You write it down: Robin, tomorrow at 9 AM. You make a sandwich and have a slow day.",
            lunch: "Drew makes soup, says goodbye and goes. You asked for one thing, and he did one thing.",
            quiet: "Drew makes soup and doesn’t talk. You eat in peace.",
            show: "You show him: soup first, crackers on the side. He writes it down for next time.",
            today: "Taylor says she’ll look again. At 2 PM she calls: Robin can come at 4 PM.",
            always: "“Then we’ll change the plan,” says Taylor. You pick a day to talk about it. Someone you trust can come, too.",
            try:
              `You finish the week with ${names[who]}. ` +
              { socks: "You did your socks yourself every day. ", quiet: "The mornings were quiet. ", nothing: "" }[share] +
              "Then Taylor asks how it was. She asks you first.",
            unsure: "“That’s fine,” says Taylor. “Tell me when you know.” Robin helps you until then.",
            drew: "Drew ties your other shoe and does nothing else. You do the rest.",
            switch:
              "Drew stops. At 11 AM, Robin looks at your feet: one shoe tied, one to go. “Do you want me to do this one?” she asks. You say yes.",
            me: "You tie the other shoe yourself. Drew waits in the living room.",
            more: "“Take your time,” says Taylor. “You can meet them again.” Robin helps you until then.",
            none: "“That’s OK,” says Taylor. “We’ll keep looking.” It can take a while. Robin helps you until then."
          }[ending]
        };
    }
  }

  /** Every choice leads on. Who the player meets, and how they asked, stays in the story. */
  function choose(state, id) {
    const { step } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "morning":
      case "pause":
        if (id === "pause") return go("pause");
        if (id !== "myself") return go("why", { how: id });
        break;
      case "why":
        return go("call", { how: id });
      case "office":
        return go(id);
      case "when":
        if (id === "part" || id === "boss") return go(id);
        break;
      case "cards":
        return go("meet", { who: id });
      case "meet":
        return go("think", { how: id });
      case "think":
        if (id === "later") return go("later");
        if (names[id]) return go("intro", { who: id });
        if (id === "try") return go("intro");
        break;
      case "intro":
        return go("trial", { share: id });
      case "trial":
        return id === "stop" ? go("stopped") : go("done", { ending: "try" });
      case "call":
        if (id === "shoes") return go("first");
        break;
      case "first":
        return go("done", { ending: { drew: "drew", robin: "switch", me: "me" }[id] });
    }
    return go("done", { ending: id });
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = otherHelperTrip;
