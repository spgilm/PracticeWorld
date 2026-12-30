/** check-in.js — Practice a fictional clinic visit. Only the choice of how to reply is used, never personal details. */
const checkInTrip = (() => {
  "use strict";
  const rounds = [
    "I’m here",
    "It takes a long time",
    "A paper to sign",
    "My visit has moved",
    "My ride is coming",
    "A new door",
    "My name and two forms"
  ];
  const start = (round = 0, wheels = false) => ({
    round,
    step: ["arrive", "long", "form", "letters", "late", "closed", "list"][round],
    wheels
  });
  /** Round 4: when the visit is now, or when it could be. The day in the letter is still Thursday, only the time and the room moved. */
  const times = { letter: "Thursday at 4:00", friday: "Friday at 10:00", monday: "Monday at 1:00" };
  /** Round 7: what someone answered to a form, as a line for the end. A copy to read at home is not a yes. */
  const answered = (n, answer) =>
    ({
      yes: "You signed form " + n + ".",
      no: "You said no to form " + n + ".",
      copy: "Form " + n + " is a copy to read at home. You haven’t decided, and it isn’t signed."
    })[answer];

  /**
   * Rounds 4 to 7. Each step has its words, up to three answers (id, short label, full label) and something to show.
   * Rounds 1 to 3 have their answers on things in the picture, so theirs are in ui-check-in.js.
   */
  function later({ step, ending, time, by, how, spot, lena, one, two }) {
    const mine = times[time] || times.letter;
    switch (step) {
      // ── My visit has moved ──
      case "letters":
        return {
          words: "Two letters came from the clinic. Both are about visit 12. Which letter is newer?",
          choices: [
            ["old", "Sent May 1", "The letter sent May 1"],
            ["new", "Sent May 5", "The letter sent May 5"]
          ],
          message: "Can you help me find the newest letter?"
        };
      case "moved":
        return {
          words: "The newer letter counts. The day is the same. The time and the room are new. Does 4:00 work for you?",
          choices: [
            ["fits", "Yes", "Yes, 4:00 works"],
            ["other", "New time", "Ask for another time"],
            ["later", "Call later", "Call about it later"]
          ],
          message: "That time doesn’t work for me. Is there another one?"
        };
      case "slots":
        return {
          words: "You call the clinic. “I can ask for Friday at 10:00 or Monday at 1:00,” says Dana.",
          choices: [
            ["friday", "Friday", "Ask for Friday at 10:00"],
            ["monday", "Monday", "Ask for Monday at 1:00"],
            ["later", "Call later", "Say that I’ll call back"]
          ],
          message: "I need to think. Can I call you back?"
        };
      case "asked":
        return {
          words: "“I asked for " + mine + ". It isn’t yours yet,” says Dana. For now, your visit is still Thursday at 4:00.",
          choices: [
            ["wait", "Wait", "Wait for Dana’s call"],
            ["keep", "Keep 4:00", "Keep Thursday at 4:00"]
          ],
          message: "Is the new time sure yet?"
        };
      case "also":
        return {
          words:
            (time === "letter" ? "Your visit is " + mine + "." : "Dana calls. “Yes. " + mine + " is yours.”") +
            " Who else needs to know the new time?",
          choices: [
            ["interpreter", "Interpreter", "Ask about my interpreter"],
            ["ride", "My ride", "Tell my ride"],
            ["nobody", "Nobody", "Nobody else needs to know"]
          ],
          message: "Does my interpreter know about the new time?"
        };
      case "both":
        return {
          words: "“I’ll ask your interpreter. I don’t know yet,” says Dana. Do you want to keep " + mine + " while you wait?",
          choices: [
            ["hold", "Keep it", "Keep the time while Dana asks"],
            ["open", "Wait", "Don’t set a time until the interpreter can come"]
          ],
          message: "I need my interpreter there. Please tell me when you know."
        };
      // ── My ride is coming ──
      case "late":
        return {
          words: "“The doctor is late. About 30 more minutes,” says Dana. Your ride home comes between 3:00 and 3:30.",
          choices: [
            ["keep", "Keep it", "Keep my ride"],
            ["change", "Later ride", "Ask for a later ride"],
            ["wait", "Wait", "Wait until I know more"]
          ],
          message: "My ride comes at 3:00. Will I be done?"
        };
      case "soon":
        return {
          words: "It’s 2:50. “You’re next,” says Dana. Your ride could be here in ten minutes.",
          choices: [
            ["keep", "Keep it", "Keep my ride"],
            ["change", "Later ride", "Ask for a later ride"]
          ],
          message: "My ride comes soon. What should we do first?"
        };
      case "requested":
        return {
          words: "The ride line says, “We asked for 4:00 to 4:30. We’ll text you.” Your 3:00 ride is still yours.",
          choices: [
            ["text", "Wait for it", "Wait for the text"],
            ["keep", "Keep 3:00", "Keep the ride I have"]
          ],
          message: "Is my new ride sure yet?"
        };
      // ── A new door ──
      case "closed":
        return {
          words: "The front door is closed today. A sign says, “Use the green door.” You haven’t been there before.",
          choices: [
            ["picture", "Picture", "Look at a picture of the green door"],
            ["meet", "Ask Dana", "Ask Dana to meet me there"]
          ],
          message: "I don’t know this door. Can you meet me there?"
        };
      case "call":
        return {
          words:
            (by === "meet" ? "Dana waves at the green door and walks in with you." : "It looks like the picture. You go in.") +
            " “How do I call you when it’s your turn?” she asks.",
          choices: [
            ["number", "A number", "Show my number"],
            ["name", "My name", "Say my name"]
          ],
          message: "Please show my number. I may not hear my name."
        };
      case "spot":
        return {
          words: (how === "number" ? "You get a card with a 7." : "“I’ll say your name,” says Dana.") + " Where do you want to wait?",
          choices: [
            ["window", "Window", "Wait by the window"],
            ["door", "Door", "Wait by the door"]
          ],
          message: "I’ll wait over there. Can you find me?"
        };
      case "turn":
        return {
          words:
            "Dana comes to the " +
            spot +
            ". " +
            (how === "number" ? "She holds up a 7. That’s you." : "She says your name.") +
            " Your friend Lena came along. How long should she stay with you?",
          choices: [
            ["start", "The start", "Lena stays for the start"],
            ["all", "All of it", "Lena stays the whole time"],
            ["alone", "Just me", "I go on my own"]
          ],
          message: "Lena can come for the first part. Then I want to be alone."
        };
      case "private":
        return {
          words:
            lena === "all"
              ? "“The next question is private,” says Dana. “Is it OK if Lena hears it?”"
              : (lena === "start" ? "Lena helps you check in. Then she waits outside. " : "Lena waits outside. ") +
                "Dana closes the door. “This question is just for you,” she says.",
          choices:
            lena === "all"
              ? [
                  ["stay", "Lena stays", "Lena can hear it"],
                  ["out", "Just me", "Ask Lena to wait outside"],
                  ["pass", "Not now", "Not answer now"]
                ]
              : [
                  ["answer", "Answer", "Answer Dana"],
                  ["why", "Why?", "Ask why she needs to know"],
                  ["pass", "Not now", "Not answer now"]
                ],
          message: lena === "all" ? "I want to answer this one alone." : "Why do you need to know?"
        };
      // ── My name and two forms ──
      case "list":
        return {
          words: "For practice, your name is Robin Hall. Dana’s list says “Robin Hill.” One letter is different.",
          choices: [
            ["show", "My card", "Show my card"],
            ["say", "Tell her", "Tell Dana that one letter is wrong"]
          ],
          message: "My name isn’t right on your list. Here is my card."
        };
      case "right":
        return {
          words: "Dana changes the letter. “Robin Hall. Is it right now?”",
          choices: [
            ["yes", "Yes", "Yes, that’s my name"],
            ["look", "Compare", "Compare it with my card"]
          ],
          message: "Let me look at it first."
        };
      case "results":
        return {
          words: "“Robin Hall” is on the forms, too. Form 1: the clinic sends your test results to your doctor. Is that OK?",
          choices: [
            ["yes", "Yes", "Sign form 1"],
            ["no", "No", "Say no to form 1"],
            ["copy", "Take a copy", "Take a copy of form 1 home"]
          ],
          message: "Can I take a copy home before I decide?"
        };
      case "photo":
        return {
          words: "Form 2: the clinic hangs your photo on the wall. This is a new question. You can give a different answer. Is that OK?",
          choices: [
            ["yes", "Yes", "Sign form 2"],
            ["no", "No", "Say no to form 2"],
            ["copy", "Take a copy", "Take a copy of form 2 home"]
          ],
          message: "This one is a different question. Let me think."
        };
      case "done":
        return {
          words: {
            later: "You put the newer letter on top. You can call tomorrow. Until then, your visit is Thursday at 4:00.",
            ride: "You tell your ride: " + mine + ". Now your ride and your visit have the same time.",
            nobody: "Your visit is " + mine + ". You put it on your calendar.",
            hold: "Your visit is " + mine + ". Your interpreter isn’t sure yet. Dana will text you when she knows.",
            open: "There is no new time yet. Dana will call when you and your interpreter can both come.",
            keep: "“Then we start with what matters most to you,” says Dana. The rest can wait for another day. You make your ride.",
            text: "The text says, “Yes. 4:00 to 4:30.” Now there’s time for your whole visit.",
            stay: "Lena stays, because you want her there. You answer Dana.",
            out: "Lena waits outside. You answer Dana on your own.",
            answer: "You answer Dana. You didn’t have to say it in the waiting room.",
            why: "“It helps the doctor know what to look at,” says Dana. You can still say no.",
            pass: "“That’s OK,” says Dana. She leaves that line empty.",
            forms: answered(1, one) + " " + answered(2, two)
          }[ending]
        };
    }
  }
  /** Keep a choice of waiting place and the player's own mobility aid through the visit. */
  function view(state) {
    const { step, round, wheels, place, waited, ending, reply } = state,
      last = round === rounds.length - 1;
    if (round > 2) return { ...later(state), place, wheels, last };
    const words = {
      arrive: "You’re at the clinic. Where do you check in?",
      name: "“Hi,” says Dana. How do I share my name?",
      birth: "Dana asks for my birthday. Other people can hear.",
      where: "“Thanks. We’ll call you.” Where do you want to wait?",
      rosa: "They call “Rosa.” That’s someone else.",
      long: waited
        ? "You wait a little longer. No one has called you yet."
        : "You’ve been waiting a long time. You can ask or keep waiting.",
      time: "“About 20 more minutes,” says Dana. What works for you?",
      called: (place === "quiet" ? "Dana comes to the quiet spot. " : "") + "It’s your turn. They call you.",
      form: "Dana gives you a form to sign. You don’t know what it says.",
      decide: "Dana says, “It lets us send your test results to your doctor.” You decide.",
      done: {
        visit: "You’re checked in. It’s time for your visit.",
        day: "You have a new date. That’s OK.",
        trust: "You choose someone you trust to help you read it. You haven’t signed.",
        sign: "You sign. The clinic can send your results to your doctor.",
        no: "“Not today.” You leave the form unsigned."
      }[ending]
    }[step];
    return { words, place, wheels, reply, last };
  }
  /** Rounds 4 to 7: where each answer leads. Only looking at the older letter or comparing the name stays on the same step. */
  function chooseLater(state, id) {
    const { step, time } = state,
      go = (step, changes = {}) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note }),
      end = (ending, changes = {}) => go("done", { ending, ...changes });
    if (!later(state).choices?.some(([key]) => key === id)) return stay(later(state).words);
    if (id === "later") return end("later", { time: "letter" });
    switch (step) {
      case "letters":
        return id === "old" ? stay("That letter was sent first. Look at the dates at the top.") : go("moved");
      case "moved":
        return id === "fits" ? go("also", { time: "letter" }) : go("slots");
      case "slots":
        return go("asked", { time: id });
      case "asked":
        return go("also", { time: id === "keep" ? "letter" : time });
      case "also":
        return id === "interpreter" ? go("both") : end(id);
      case "late":
      case "soon":
      case "requested":
        return id === "wait" ? go("soon") : id === "change" ? go("requested") : end(id);
      case "closed":
        return go("call", { by: id });
      case "call":
        return go("spot", { how: id });
      case "spot":
        return go("turn", { spot: id });
      case "turn":
        return go("private", { lena: id });
      case "list":
        return go("right", { by: id });
      case "right":
        return id === "look" ? stay("Hall and Hall. Every letter is the same.") : go("results");
      case "results":
        return go("photo", { one: id });
      case "photo":
        return end("forms", { two: id });
      default:
        return end(id);
    }
  }
  /** A second choice to keep waiting leads to the call, without a clock or a forced question. */
  function choose(state, id) {
    const { step, round, wheels } = state;
    const go = (step, changes = {}) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length, wheels) };
    if (round > 2) return chooseLater(state, id);
    if (step === "arrive") {
      if (id === "desk") return go("name");
      if (id === "chair")
        return stay(wheels ? "Tell the desk you’re here first. Then you can wait." : "First tell the desk you’re here. Then you can sit.");
    }
    if (step === "name" && ["say", "card"].includes(id)) return go("birth", { reply: id });
    if (step === "birth" && ["say", "write"].includes(id)) return go("where", { reply: id });
    if (step === "where" && ["chair", "plant"].includes(id)) return go("rosa", { place: id });
    if (step === "rosa") {
      if (id === "go") return stay("That’s not my name. I wait for mine.");
      if (id === "wait") return go("called");
    }
    if (step === "long") {
      if (id === "ask") return go("time");
      if (id === "wait") return state.waited ? go("called") : go("long", { waited: true });
    }
    if (step === "time") {
      if (id === "day") return go("done", { ending: id });
      if (["here", "quiet"].includes(id)) return go("called", { place: id });
    }
    if (step === "called" && id === "go") return go("done", { ending: "visit" });
    if (step === "form") {
      if (id === "sign") return stay("You can ask before you sign. What does it say?");
      if (id === "ask") return go("decide");
    }
    if (step === "decide" && ["sign", "trust", "no"].includes(id)) return go("done", { ending: id });
    return stay(view(state).words);
  }
  return { rounds, times, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = checkInTrip;
