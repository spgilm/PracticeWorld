/** plan-meeting.js — Someone's own plan meeting: being talked about, words nobody uses at home, and a page to sign. */
const planMeetingTrip = (() => {
  "use strict";
  const rounds = ["They talk about me", "Hard words", "Sign here"];
  const start = (round = 0) => ({ round, step: ["about", "hard", "sign"][round] });
  /** What the person wants more of, in their own words. It is also what gets written on the plan. */
  const wishes = { films: "More movies", friends: "See my friends more", same: "Keep it like it is" };

  /** Jamie runs the meeting and Drew helps at home. Neither of them is mean. They forgot who the meeting is for. */
  function view({ step, ending, how, signed }) {
    switch (step) {
      case "about":
        return {
          words: "It’s your meeting. “The bus is too loud, so no bus,” Drew tells Jamie. Nobody asks you.",
          choices: [
            ["ask", "Ask me", "Say, please ask me"],
            ["card", "My card", "Show my card"],
            ["listen", "Listen", "Listen first"]
          ],
          message: "Please ask me. I’m right here."
        };
      case "listen":
        return {
          words: "You listen. Jamie starts to write, “No bus.”",
          choices: [
            ["ask", "Ask me", "Say, please ask me"],
            ["card", "My card", "Show my card"],
            ["after", "Later", "Tell Jamie after the meeting"]
          ],
          message: "Please ask me before you write it down."
        };
      case "turned":
        return {
          words: "“I’m sorry. This is your meeting,” says Jamie. She moves her chair next to you. “How is the bus for you?”",
          choices: [
            ["like", "I like it", "Say that I like the bus"],
            ["loud", "It’s loud", "Say that it’s loud and I still want to go"],
            ["unsure", "Not sure", "Say that I’m not sure yet"]
          ],
          message: "It’s loud. I still want to take the bus."
        };
      case "hard":
        return {
          words: "“We’ll do a functional assessment for your community outcomes,” says Jamie. What does that mean?",
          choices: [
            ["mean", "What?", "Ask what it means"],
            ["easy", "Easy words", "Ask for easy words"],
            ["draw", "Draw it", "Ask Jamie to draw it"]
          ],
          message: "I don’t know those words. Can you say it in an easy way?"
        };
      case "still":
        return {
          words: "“It’s when we assess your function,” says Drew. That didn’t help. You can ask again.",
          choices: [
            ["easy", "Easy words", "Ask for easy words"],
            ["draw", "Draw it", "Ask Jamie to draw it"]
          ],
          message: "I still don’t understand. Please use easy words."
        };
      case "plain":
        return {
          words:
            (how === "draw" ? "Jamie draws you, your street and your town." : "“Right. Easy words,” says Jamie.") +
            " “What do you want to do more often?”",
          choices: [
            ["films", "Movies", "See more movies"],
            ["friends", "Friends", "See my friends more"],
            ["same", "No change", "Keep things like they are"]
          ],
          message: "I want to see my friends more."
        };
      case "sign":
        return {
          words:
            "“Your plan is ready. Can you sign here?” asks Jamie. You haven’t read the nine pages yet. Signing means you agree to the plan.",
          choices: [
            ["read", "Read it", "Read it together first"],
            ["home", "Take it home", "Take it home first"],
            ["now", "Sign", "Sign it now"]
          ],
          message: "I want to know what it says before I sign."
        };
      case "found":
        return {
          words: "You read it together. Page four says, “Bowling every Tuesday.” You don’t like bowling.",
          choices: [
            ["change", "Change it", "Ask Jamie to change it"],
            ["notyet", "Not yet", "Say that I won’t sign yet"]
          ],
          message: "I don’t want this. Please change it."
        };
      case "athome":
        return {
          words:
            (signed ? "You sign. At home, you look at page four." : "At home, you look at page four.") +
            " “Bowling every Tuesday.” You don’t like bowling.",
          choices: [
            ["call", "Call Jamie", "Call Jamie and ask for a change"],
            ["write", "Write on it", "Write on the page"],
            ["friend", "A friend", "Read it with a friend"]
          ],
          message: "I read my plan. I want to change page four."
        };
      case "done":
        return {
          words: {
            like: "“So Drew thinks it’s too loud, and you like it,” says Jamie. She writes down what you said.",
            loud: "“Would headphones help?” asks Drew. This time he asks you.",
            unsure: "“That’s fine,” says Jamie. She leaves that line empty.",
            after: "“Thank you for telling me,” says Jamie. You change the line together. You can decide about the bus later.",
            films: "“More movies,” writes Jamie. Those are your words.",
            friends: "“See my friends more,” writes Jamie. Those are your words.",
            same: "“Keep it like it is,” writes Jamie. That’s a plan, too.",
            change: "Jamie takes it out. “What would you like on Tuesdays?” You can sign when it’s right.",
            notyet: "“Then we aren’t finished,” says Jamie. “How about Friday?”",
            call: signed
              ? "“Let’s look at page four together,” says Jamie on the phone. “We can still change it.”"
              : "“I’m glad you read it,” says Jamie on the phone. She takes bowling out.",
            write: "You write a big “No” next to bowling. You’ll show it to Jamie.",
            friend: "Nia reads it with you. She finds a good page, too: “Loves to cook.” Tomorrow you’ll call Jamie."
          }[ending]
        };
    }
  }
  /** Listening first keeps every way to speak up. A signed plan can change too, so signing early is no dead end. */
  function choose(state, id) {
    const go = (step, extra) => ({ state: { ...state, step, ...extra } });
    if (state.step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    if (state.step === "about" && id === "listen") return go("listen");
    if (["about", "listen"].includes(state.step) && id !== "after") return go("turned", { how: id });
    if (state.step === "hard" && id === "mean") return go("still");
    if (["hard", "still"].includes(state.step)) return go("plain", { how: id });
    if (state.step === "sign") return id === "read" ? go("found") : go("athome", { signed: id === "now" });
    return go("done", { ending: id });
  }
  return { rounds, wishes, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = planMeetingTrip;
