/** loud-work.js — Too loud at work: saying what is too much, trying ideas until one fits, and a break right now. */
const loudWorkTrip = (() => {
  "use strict";
  const rounds = ["What is too much?", "What could help?", "A break, now", "Two days in a quieter spot", "Sharing a station"];
  const start = (round = 0) => ({
    round,
    step: ["find", "ideas", "now", "monday", "station"][round],
    ...(round === 1 ? { tried: [], kept: [] } : {})
  });
  /** Three real things in the room. Each one is a good answer, because only the person knows what bothers them. */
  const things = { radio: "the radio", light: "the light", beeps: "the beeping" };
  const ideas = {
    phones: ["Headphones", "Try headphones", "headphones"],
    corner: ["Quiet", "Try a quiet corner", "a quiet corner"],
    breaks: ["Breaks", "Try short breaks", "short breaks"]
  };
  const list = ids => ids.map(id => ideas[id][2]).join(" and ");
  const big = text => text.charAt(0).toUpperCase() + text.slice(1);

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, what, how, amount, tried, kept, idea, ending, plan }) {
    switch (step) {
      case "monday":
        return {
          words: "Monday. You try the quieter spot. You can hear Pat clearly here.",
          message: "Can I try this spot another day?",
          choices: [
            ["compare", "Tuesday", "See how Tuesday goes"],
            ["stop", "Stop", "Stop the trial here"]
          ]
        };
      case "compare":
        return {
          words: "Monday was quiet. Tuesday is quiet too, but you miss the team huddle. How does this spot work for you?",
          message: "I want a quiet spot and a way to join the huddle.",
          choices: [
            ["same", "Keep it", "Keep the quieter spot"],
            ["adjust", "Change", "Ask Pat to come get me for the huddle"],
            ["stop", "Stop", "Stop using this spot"]
          ]
        };
      case "station":
        return {
          words: "You need quiet. Omar likes the radio while he packs. You share a station.",
          message: "Can we find a way that works for us both?",
          choices: [
            ["apart", "Two spots", "Try separate stations"],
            ["turns", "Turns", "Take turns at this station"],
            ["decline", "No", "Leave this open"]
          ]
        };
      case "offer":
        return {
          words:
            plan === "turns"
              ? "Omar says, “I can take the second turn. Do you want the quiet turn first?”"
              : "Omar says, “I can take the radio to the other room. Want to try that?”",
          message: "We can both say no.",
          choices: [
            ["try", "Try it", "Try this plan together"],
            ["decline", "No", "No, this doesn’t work for me"],
            ["other", "Another", "Try the other plan"]
          ]
        };
      case "trial":
        return {
          words:
            plan === "turns"
              ? "The turns overlap. Omar says, “I can’t do this. Can we use two rooms instead?”"
              : "The radio is in the other room. Omar wants to keep packing there. Is it quiet enough here?",
          message: "Let’s check before we decide.",
          choices:
            plan === "turns"
              ? [
                  ["apart", "Two spots", "Consider separate stations"],
                  ["decline", "Stop", "Stop and ask for another idea"]
                ]
              : [
                  ["agree", "Yes", "Keep separate stations"],
                  ["decline", "No", "Ask for a different plan"]
                ]
        };
      case "find":
        return {
          words: "Something here makes it hard to work. What is it for you?",
          choices: [
            ["radio", "Radio", "The radio"],
            ["light", "Light", "The light that flickers"],
            ["beeps", "Beeps", "The machine that beeps"]
          ],
          message: "Something here is too much for me."
        };
      case "found":
        return {
          words:
            {
              radio: "The radio. It’s on all day.",
              light: "The light. It flickers.",
              beeps: "The scanner beeps again and again. Once for every box."
            }[what] + " Pat is here. How do you tell her?",
          choices: [
            ["say", "Say it", "Tell Pat"],
            ["point", "Point", "Point to it"],
            ["else", "Not that", "It’s something else"]
          ],
          message: "It’s hard for me to work with " + things[what] + "."
        };
      case "heard":
        return {
          words:
            (how === "point" ? "Pat looks where you point. " : "") +
            "“Thank you. I didn’t know,” says Pat. “Is it a little too much, or a lot?”",
          choices: [
            ["little", "A little"],
            ["lot", "A lot"],
            ["some", "It depends", "It’s different every day"]
          ],
          message: "Some days it’s fine. Some days it’s too much."
        };
      case "ideas":
        return {
          words: !tried.length
            ? "The scanner beeps all day. “What could help?” asks Pat. You can try one thing first."
            : kept.length
              ? big(list(kept)) + " can stay. “What else?” asks Pat."
              : "“That’s fine. The first idea doesn’t have to be the last,” says Pat. “What else?”",
          choices: [
            ...Object.keys(ideas)
              .filter(id => !tried.includes(id))
              .map(id => [id, ideas[id][0], ideas[id][1]]),
            ...(tried.length ? [["ask", "Ask", "Ask someone who knows more"]] : [])
          ],
          message: "Can I try it for a week?"
        };
      case "tried":
        return {
          words:
            "A week later. " +
            {
              phones: "The beeping is soft now. But you don’t hear it when Omar calls you.",
              corner: "It’s quiet here. You don’t see the others much.",
              breaks: "It’s quiet on your breaks. Between breaks, the scanner still beeps."
            }[idea],
          choices: [
            ["keep", "It helps", "It helps, keep it"],
            tried.length < Object.keys(ideas).length
              ? ["more", "And more", "Keep it, and add something"]
              : ["ask", "Ask", "Keep it and ask for more ideas"],
            ["other", "No", "It doesn’t help me"]
          ],
          message: "It helps a little. Can we try something else, too?"
        };
      case "now":
        return {
          words: "The radio, the light, the beeps. It’s too much right now, and you can’t think.",
          choices: [
            ["card", "My card", "Show my break card"],
            ["go", "Go out", "Go to the break room"]
          ],
          message: "I need a break now."
        };
      case "room":
        return {
          words:
            how === "card"
              ? "“Go. I’ll finish this,” says Omar. It’s quiet in the break room. Nobody asks you anything."
              : "It’s quiet in the break room. Omar looks in: “Take your time. I’ll tell Pat.”",
          choices: [
            ["stay", "Stay", "Stay a little longer"],
            ["water", "Water", "Drink some water"],
            ["back", "Go back"]
          ],
          message: "I need a few more minutes, please."
        };
      case "rested":
        return {
          words: { stay: "You have a few quiet minutes.", water: "You take a drink of cold water." }[amount] + " What do you need now?",
          choices: [
            ["back", "Go back"],
            ["talk", "Tell Pat", "Tell Pat what it was"],
            ["home", "Go home", "Ask to go home"]
          ],
          message: "It’s still too much. Can I go home, please?"
        };
      case "done":
        return {
          words: {
            stop: "The trial is over. You can look for another spot.",
            same: "You keep the quieter spot. You can change your mind later.",
            adjust: "Pat agrees to come get you for the huddle. You keep the quiet spot.",
            agree: "You both agree. You work in the quiet room. Omar packs with the radio in the other room.",
            decline: "No plan agreed. You can ask for another idea.",
            little: "Pat writes it down. “A little, all day long, is a lot, too,” she says.",
            lot: "Pat writes it down. “Then let’s find something that helps,” she says.",
            some: "“Then tell me on the days when it’s too much,” says Pat. She writes it down.",
            keep: big(list(kept || [])) + ". “Good. Tell me if that changes,” says Pat.",
            ask:
              (kept?.length ? big(list(kept)) + " can stay. " : "") +
              "“There’s a free service for questions like this,” says Pat. “Let’s call them together.”",
            back: "You go back when you’re ready. You pick up where you left off.",
            talk: "“I’m glad you took a break,” says Pat. “Let’s make that easier next time.”",
            home: "“Of course,” says Pat, before you go. “See you tomorrow.” At home, you rest on the couch."
          }[ending]
        };
    }
  }
  /** Every idea can be dropped, kept or added to. Nobody is told that it should be enough by now. */
  function choose(state, id) {
    const { step } = state,
      go = (step, extra) => ({ state: { ...state, step, ...extra } }),
      done = (ending, extra) => go("done", { ending, ...extra });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "monday":
        return id === "compare" ? go("compare") : done(id);
      case "station":
      case "trial":
        return id === "apart" || id === "turns" ? go("offer", { plan: id }) : done(id);
      case "offer":
        return id === "other" ? go("offer", { plan: state.plan === "turns" ? "apart" : "turns" }) : id === "try" ? go("trial") : done(id);
      case "find":
        return go("found", { what: id });
      case "found":
        return id === "else" ? { state: start() } : go("heard", { how: id });
      case "ideas":
        return id === "ask" ? done(id) : go("tried", { idea: id, tried: [...state.tried, id] });
      case "tried": {
        if (id === "other")
          return state.tried.length === Object.keys(ideas).length ? done(state.kept.length ? "keep" : "ask") : go("ideas");
        const kept = [...state.kept, state.idea];
        if (id === "keep" || id === "ask") return done(id, { kept });
        return go("ideas", { kept });
      }
      case "now":
        return go("room", { how: id });
      case "room":
        return id === "back" ? done(id) : go("rested", { amount: id });
      default:
        return done(id);
    }
  }
  return { rounds, things, ideas, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = loudWorkTrip;
