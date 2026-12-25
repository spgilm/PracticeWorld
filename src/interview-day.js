/** interview-day.js — The day of an interview: arriving, a question that is too long, and one that nobody has to answer. */
const interviewTrip = (() => {
  "use strict";
  const rounds = ["I’m here", "A long question", "Do I have to say?"];
  const start = (round = 0) => ({ round, step: ["early", "long", "asked"][round] });

  /** Every choice is a fair one, going home included. Nothing here says what will get someone the job. */
  function view({ step, ending, how, waited }) {
    switch (step) {
      case "early":
        return {
          words: "It’s 9:50. Your interview is at 10. You’re early.",
          choices: [
            ["desk", "Front desk", "Tell the front desk I’m here"],
            ["outside", "Outside", "Wait outside a little"],
            ["home", "Go home"]
          ],
          message: "Hi. I’m here for an interview at 10."
        };
      case "outside":
        return {
          words: "You wait outside for a little while. Now it’s almost 10.",
          choices: [
            ["desk", "Go in", "Go in and tell the front desk"],
            ["home", "Go home"]
          ],
          message: "Hi. I’m here for an interview at 10."
        };
      case "home":
        return {
          words: "You can go home. You can also ask for another day.",
          choices: [
            ["day", "Another day", "Ask for another day"],
            ["desk", "Go in", "Go in after all"],
            ["left", "Go home", "Go home now"]
          ],
          message: "Can we do the interview on another day, please?"
        };
      case "seat":
        return {
          words: "“Hi! Pat will come and get you,” says Amina. Your hands shake a little. That’s OK.",
          choices: [
            ["breathe", "Breathe", "Breathe slowly"],
            ["notes", "My notes", "Look at my notes"],
            ["time", "How long?", "Ask how long it will be"]
          ],
          message: "How long will it be?"
        };
      case "long":
        return {
          words: waited
            ? "“Take your time,” says Pat. Nobody is in a hurry."
            : "“What kind of work do you like, what have you tried, and why do you want this job?” asks Pat. That’s a lot at once.",
          choices: [
            ["again", "One by one", "Ask for one question at a time"],
            ["pictures", "Pictures", "Show pictures of my work"],
            ...(waited ? [] : [["minute", "A minute", "Ask for a minute to think"]])
          ],
          message: "Can you ask me one thing at a time, please?"
        };
      case "one":
        return {
          words: "“Sure. First, what kind of work do you like?” asks Pat.",
          choices: [
            ["say", "Say it", "Say what I like to do"],
            ["pictures", "Pictures", "Show pictures of my work"],
            ["later", "Later", "Ask to come back to that question"]
          ],
          message: "Can we come back to that question?"
        };
      case "turn":
        return {
          words:
            {
              say: "You say what you like to do. Pat writes it down.",
              pictures: "You show pictures of your work. Pat looks at each one.",
              later: "“Sure, we’ll come back to it,” says Pat."
            }[how] + " “What would you like to ask me?”",
          choices: [
            ["hours", "Hours", "Ask about the hours"],
            ["help", "Help", "Ask who can help me at work"],
            ["none", "Nothing", "Nothing right now"]
          ],
          message: "What are the hours? Who can help me when I’m new?"
        };
      case "asked":
        return {
          words: "Another interview. “Do you have a disability?” asks Gus. You can keep that private.",
          choices: [
            ["can", "I can do it", "Keep that private and say I can do this job"],
            ["why", "Why?", "Ask why he wants to know"],
            ["tell", "Tell him", "Tell him about my disability"]
          ],
          message: "I’d rather not say. Can I show you how I’d do the job?"
        };
      case "boxes":
        return {
          words:
            {
              can: "You say that you can do this job.",
              why: "“You’re right, I shouldn’t ask that,” says Gus.",
              tell: "You tell him. That was up to you."
            }[how] + " “This job includes moving boxes. How would you move these boxes?”",
          choices: [
            ["show", "Show how", "Show how I would do it"],
            ["need", "What I need", "Say what I would need"]
          ],
          message: "Yes, with a cart. Do you have one?"
        };
      case "done":
        return {
          words: {
            day: "“That’s fine,” says Amina. “How about Thursday?”",
            left: "You go home. You can still call and ask for another day.",
            breathe: "You breathe in, and slowly out. Pat comes to get you.",
            notes: "You read what you want to say. Pat comes to get you.",
            time: "“About five minutes,” says Amina. Now you know.",
            hours: "“Four mornings a week,” says Pat. You write it down.",
            help: "“I’ll show you, and you can use pictures,” says Pat.",
            none: "“That’s fine. You can write to me later,” says Pat.",
            show: "You show how you would do it, with the cart. “Thanks. We’ll call you this week.”",
            need: "“I’d need the cart,” you say. “Sure. We’ll call you this week,” says Gus."
          }[ending]
        };
    }
  }
  /** A minute to think comes back to the same question. Everything else moves on. Time spent outside shows on the clock. */
  function choose(state, id) {
    const go = (step, extra) => ({ state: { ...state, step, ...extra } }),
      done = ending => go("done", { ending });
    if (state.step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (state.step) {
      case "early":
      case "outside":
      case "home":
        if (id === "desk") return go("seat");
        return ["day", "left"].includes(id) ? done(id) : go(id, id === "outside" ? { late: true } : undefined);
      case "long":
      case "one":
        if (id === "minute") return go("long", { waited: true });
        return id === "again" ? go("one") : go("turn", { how: id });
      case "asked":
        return go("boxes", { how: id });
      default:
        return done(id);
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = interviewTrip;
