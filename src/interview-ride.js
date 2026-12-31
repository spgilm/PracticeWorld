/** interview-ride.js — A new interview time, a ride both ways and a late van. Nothing is sent or booked outside the story. */
const interviewRideTrip = (() => {
  "use strict";
  const rounds = ["A new time", "A ride both ways", "My van is late", "Two invitations"];
  const start = (round = 0) => ({ round, step: ["change", "ride", "late", "invites"][round] });
  const another = ["day", "New day", "Ask Amina for another day"];
  const decline = ["pass", "No thanks", "Turn down the interview"];
  const reschedule = ["reschedule", "New day", "Ask Amina for another day instead of today"];
  const check = ["check", "My ride", "Check if Nia can drive me at the new time"];

  /** Two invitations refer to one interview. Only the time the person accepts goes on the plan. */
  const plans = {
    morning: { time: "10 AM", pickup: "9 AM", finish: "10:40 AM", back: "11:15 AM" },
    afternoon: { time: "2 PM", pickup: "1 PM", finish: "2:40 PM", back: "3:15 PM" }
  };
  const defer = ["defer", "Wait", "Ask for more time before going ahead"];
  /** The old ride belongs to the office. A ride to the library still needs a way home. */
  function invitations({ step, slot, driver, ending }) {
    const p = plans[slot],
      other = driver === "Nia" ? "Sam" : "Nia";
    switch (step) {
      case "invites":
        return {
          words:
            "Two invitations for the same interview on Friday. The first says 10 AM. The new one says 2 PM. Amina says you can choose one.",
          choices: [["morning", "10 AM", "Keep only 10 AM"], ["afternoon", "2 PM", "Accept only 2 PM"], defer],
          message: "I want to confirm just one time for Friday."
        };
      case "building":
        return {
          words:
            "You chose " +
            p.time +
            ". The old plan said " +
            p.pickup +
            " to the office. Amina moves the interview to the library. Same time. The old ride needs a new check.",
          choices: [["check", "Check ride", "Check both rides to the library and back"], defer],
          message: "Can the van take me to the library instead, and bring me home?"
        };
      case "outbound":
        return {
          words: "The van can pick you up at " + p.pickup + ". It goes to the library for " + p.time + ". There is no ride home yet.",
          choices: [["friends", "Ask friends", "Ask friends about a ride home"], ["video", "Video", "Ask to meet by video instead"], defer],
          message: "I have no ride home. Can we meet by video?"
        };
      case "offers":
        return {
          words: "Nia and Sam can each drive you home from the library at " + p.back + ". Who would you like to ask?",
          choices: [["nia", "Nia", "Choose Nia"], ["sam", "Sam", "Choose Sam"], defer],
          message: "Can you drive me home from the library at " + p.back + "?"
        };
      case "confirm":
        return {
          words: driver + " can pick you up at " + p.back + ". Accept and say no thanks to " + other + "?",
          choices: [
            ["yes", "Yes", "Go with " + driver + " and say no thanks to " + other],
            ["change", "Change", "Look at both offers again"],
            defer
          ],
          message: "Thanks, " + other + ". I have a ride home."
        };
      case "early":
        return {
          words:
            "You chose " +
            driver +
            " and turned down the other ride. Your " +
            p.time +
            " interview ends early at " +
            p.finish +
            ". " +
            driver +
            " is coming at " +
            p.back +
            ".",
          choices: [
            ["keep", "Keep it", "Keep my pickup time"],
            ["earlier", "Earlier", "Ask for an earlier pickup"]
          ],
          message: "I’m finished. Can you come earlier? If not, I’ll keep our time."
        };
      case "done":
        if (ending === "defer") return { words: "You ask Amina to wait. No trip is booked. You can decide later." };
        if (ending === "video") return { words: "You ask to meet by video at " + p.time + ". Amina hasn’t replied. No rides are booked." };
        return {
          words:
            (ending === "earlier" ? driver + " texts back, “That’s the soonest I can come.” " : "You keep your ride. ") +
            "You took the van to the library for " +
            p.time +
            ". " +
            driver +
            " will pick you up at " +
            p.back +
            "."
        };
    }
  }
  /** Each round stands alone. A different day is an offer, even when a driver is available. */
  function view(state) {
    if (state.round === 3) return invitations(state);
    const { step, ending, withNia, home, how } = state;
    switch (step) {
      case "change":
        return {
          words: "Nia can drive you to tomorrow’s 10 AM interview. Amina asks, “Can we meet at 2 PM instead?”",
          choices: [check, ["write", "In writing", "Ask Amina to write down the new time"], another],
          message: "Can you send me the new time in writing?"
        };
      case "write":
        return {
          words: "Amina writes, “Tomorrow at 2 PM.” Nia offered to drive you in the morning. Will the afternoon work?",
          choices: [check, another, decline],
          message: "Nia, can you drive me in the afternoon instead?"
        };
      case "check":
        return {
          words: "“I can only drive you in the morning,” says Nia. You can ask for more time, a new day or say no.",
          choices: [["wait", "More time", "Ask Amina for time to find a ride"], another, decline],
          message: "Can I check on a ride before I say yes?"
        };
      case "day":
        return {
          words: "Amina offers Friday at 10 AM. You can check on a ride before you decide.",
          choices: [["think", "Let me check", "Check on a ride before I decide"], decline],
          message: "Can I get back to you about Friday?"
        };
      case "ride":
        return {
          words: "This time you want the 2 PM interview. You need a new ride. Ask the van service on your own or with Nia.",
          choices: [["alone", "Myself", "Ask the van service myself"], ["together", "With Nia", "Ask the van service with Nia"], another],
          message: "Can you help me ask about a ride there and back?"
        };
      case "when":
        return {
          words:
            (withNia ? "Nia is with you. " : "") + "The van service asks, “Do we pick you up at 2 PM, or do you need to be there by 2?”",
          choices: [
            ["pickup", "Pickup", "What if I ask for a 2 PM pickup?"],
            ["arrive", "Be there", "Be at the interview by 2 PM"],
            another
          ],
          message: "I need to be at the interview by 2 PM."
        };
      case "time":
        return {
          words: "“The ride takes 40 minutes. A 2 PM pickup gets you there at 2:40.” The interview starts at 2 PM.",
          choices: [["arrive", "Earlier", "Ask to get there before 2 PM"], another],
          message: "Can you get me there before 2 PM?"
        };
      case "back":
        return {
          words: "“Pickup at 1 PM. You’ll arrive at 1:40.” The interview ends at 3 PM. Ride home at 3:15 or 4 PM?",
          choices: [["soon", "3:15 PM", "Go home at 3:15 PM"], ["later", "4 PM", "Go home at 4 PM"], another],
          message: "What times can you pick me up after 3 PM?"
        };
      case "plan":
        return {
          words: "Pickup at 1 PM. Interview at 2 PM. Ride home at " + home + ". Book both rides and tell Amina yes?",
          choices: [
            ["book", "Book rides", "Book both rides and tell Amina yes"],
            ["change", "Change", "Choose a different ride home"],
            ["hold", "Wait", "Wait before booking"]
          ],
          message: "Can I check the times before I book both rides?"
        };
      case "late":
        return {
          words:
            "Another day. You’re still home. Your van is late. You’ll reach your 2 PM interview at 2:15. How do you want to let Amina know?",
          choices: [
            ["text", "Text", "Text Amina"],
            ["call", "Call", "Call Amina"],
            ["help", "With help", "Ask Nia to help me text Amina"]
          ],
          message: "My van is late. I can be there at 2:15. Does that still work?"
        };
      case "clash":
        return {
          words:
            { text: "You text Amina.", call: "You call Amina.", help: "Nia helps you text Amina." }[how] +
            " “We can meet at 2:15 and finish at 3:30.” Your ride home comes too early, at 3:15.",
          choices: [["van", "Later ride", "Ask about a later ride home"], ["short", "End at 3", "Ask Amina to finish by 3 PM"], reschedule],
          message: "My ride home comes at 3:15. Could we finish by 3?"
        };
      case "van":
        return {
          words: "“We can pick you up at 4 PM instead.” Your interview would end at 3:30. Do you want to change your ride?",
          choices: [
            ["switch", "Yes", "Change my ride and meet Amina at 2:15"],
            ["short", "Keep 3:15", "Keep my ride and ask to finish by 3 PM"],
            reschedule
          ],
          message: "Can I change my ride home to 4 PM?"
        };
      case "short":
        return {
          words: "Amina replies: “We can finish by 3 PM.” Your ride home is still at 3:15. Do you want to meet today?",
          choices: [["meet", "Yes", "Meet Amina at 2:15 and finish by 3"], reschedule],
          message: "Yes, I can meet from 2:15 to 3."
        };
      case "reschedule":
        return {
          words: "Amina offers Friday at 10 AM. Do you want to cancel today’s interview and both rides?",
          choices: [
            ["cancel", "Cancel today", "Cancel today and check on a ride for Friday"],
            ["keep", "Keep today", "Go back to today’s options"]
          ],
          message: "I can’t make it today. Can I check on a ride for Friday?"
        };
      case "done":
        return {
          words: {
            cancel: "You cancel today’s interview and both rides. You can check on a ride for Friday before you say yes.",
            wait: "“Of course,” says Amina. You have time to find a ride. You haven’t agreed to 2 PM yet.",
            think: "“Let me know,” says Amina. Friday is still your choice. You can ask about a ride.",
            pass: "“Thanks for letting me know,” says Amina. You turn down the interview.",
            hold: "You take time to think. No rides are booked. You can get back to Amina.",
            book: "You book both rides and tell Amina yes. Pickup at 1 PM. Interview at 2 PM. Ride home at " + home + ".",
            switch: "You change your ride and tell Amina yes. You finish at 3:30. Your van comes at 4 PM.",
            meet: "You meet Amina at 2:15 and finish at 3. You keep your 3:15 ride home."
          }[ending]
        };
    }
  }

  /** Looking at a different return time replaces the old offer. A late pickup can be explored without booking it. */
  function choose(state, id) {
    const go = (step, extra) => ({ state: { ...state, step, ...extra } });
    if (state.step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    const v = view(state);
    if (!v.choices?.some(([key]) => key === id)) return { state, note: v.words };
    if (state.round === 3) {
      if (id === "defer" || id === "video") return { state: { round: 3, step: "done", slot: state.slot, ending: id } };
      switch (state.step) {
        case "invites":
          return go("building", { slot: id });
        case "building":
          return go("outbound");
        case "outbound":
          return go("offers");
        case "offers":
          return go("confirm", { driver: id === "nia" ? "Nia" : "Sam" });
        case "confirm":
          return id === "change" ? { state: { round: 3, step: "offers", slot: state.slot } } : go("early");
        default:
          return go("done", { ending: id });
      }
    }
    if (id === "day" || id === "reschedule") return go(id);
    switch (state.step) {
      case "change":
      case "write":
        if (id !== "pass") return go(id);
        break;
      case "ride":
        return go("when", { withNia: id === "together" });
      case "when":
      case "time":
        return go(id === "arrive" ? "back" : "time");
      case "back":
        return go("plan", { home: id === "soon" ? "3:15 PM" : "4 PM" });
      case "plan":
        if (id === "change") return { state: { round: state.round, step: "back", withNia: state.withNia } };
        break;
      case "reschedule":
        if (id === "keep") return go("clash");
        break;
      case "late":
        return go("clash", { how: id });
      case "clash":
        return go(id);
      case "van":
        if (id === "short") return go("short");
        break;
    }
    return go("done", { ending: id });
  }
  return { rounds, start, view, choose, plans };
})();
if (typeof module === "object" && module.exports) module.exports = interviewRideTrip;
