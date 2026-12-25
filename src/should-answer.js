/** should-answer.js — Messages on a phone: a parcel nobody ordered, a code someone wants, and a picture of the player. */
const shouldAnswerTrip = (() => {
  "use strict";
  const rounds = ["A parcel for me?", "Someone wants my code", "A picture of me"];
  const start = (round = 0) => ({ round, step: ["parcel", "code", "photo"][round] });

  function view({ step, how, ending, who, other }) {
    switch (step) {
      case "parcel":
        return {
          words: "A message: “Your parcel is waiting. Pay $1.99 today.” There’s a link. You didn’t order anything.",
          choices: [
            ["link", "The link", "Press the link"],
            ["look", "Look it up", "Look in the shop’s own app"],
            ["ask", "Ask Dana", "Show it to Dana"]
          ],
          message: "Is this message real?"
        };
      case "page":
        return {
          words: "A page opens. It wants the number of your bank card.",
          choices: [
            ["close", "Close it", "Close the page"],
            ["ask", "Ask Dana", "Show it to Dana"]
          ],
          message: "This page wants my card number. Can you look at it with me?"
        };
      case "trick":
        return {
          words:
            {
              close: "You close the page. You didn’t pay, and you didn’t give your number.",
              look: "You look in the shop’s own app. There’s no parcel for you.",
              ask: "“I got the same one,” says Dana. “It’s a trick.”"
            }[how] + " What do you do with the message?",
          choices: [
            ["report", "Report it", "Send it to 7726"],
            ["delete", "Delete it"]
          ],
          message: "Can you help me report this message?"
        };
      case "code":
        return {
          words: "You get a code: “4028. Don’t share it.” Then Kwame writes: “Can you send me the code you just got?”",
          choices: [
            ["send", "Send it", "Send the code"],
            ["call", "Call Kwame", "Call Kwame and ask"],
            ["no", "Say no", "Write: No, sorry"]
          ],
          message: "Did you really write this to me?"
        };
      case "please":
        return {
          words: "“Please!! It’s urgent! I’m your friend,” says the next message.",
          choices: [
            ["call", "Call Kwame", "Call Kwame and ask"],
            ["quiet", "No answer", "Stop answering"]
          ],
          message: "I don’t send codes to anyone."
        };
      case "called":
        return {
          words: "“That isn’t me!” says Kwame on the phone. “Someone got into my account.”",
          choices: [
            ["warn", "Tell Nia", "Tell Nia not to answer, too"],
            ["done", "Done", "Leave the rest to Kwame"]
          ],
          message: "Someone is writing as Kwame. Don’t send any codes."
        };
      case "photo":
        return {
          words: (other ? "Nia sends another picture. " : "Nia took a picture of you two. ") + "“Can I post it?” she writes.",
          choices: [
            ["yes", "Yes", "Yes, you can"],
            ["no", "No", "No, please don’t"],
            ...(other ? [] : [["other", "Another one", "Not this one"]])
          ],
          message: "Please ask me before you post a picture of me."
        };
      case "who":
        return {
          words: "“Who can see it?” asks Nia.",
          choices: [
            ["friends", "Friends", "Only our friends"],
            ["all", "Everyone"],
            ["mind", "No after all", "I changed my mind"]
          ],
          message: "Only our friends, please."
        };
      case "later":
        return {
          words:
            "A week later. " +
            (who === "all"
              ? "A lot of people looked at the picture. Someone wrote something mean."
              : "Your friends liked it. Now you don’t like it anymore."),
          choices: [
            ["down", "Take it down", "Ask Nia to take it down"],
            ["leave", "Leave it", "Leave it there"]
          ],
          message: "Can you take the picture down, please?"
        };
      case "done":
        return {
          words: {
            report: "You send it to 7726. That helps your phone company stop messages like this.",
            delete: "It’s gone. If it comes again, you know what to do.",
            quiet: "You put the phone away. You can ask Kwame when you see him.",
            warn: "“Thank you! I almost sent mine,” writes Nia.",
            done: "Kwame gets help with his account. Your code is still yours.",
            no: "“OK! I won’t,” writes Nia. She keeps it for the two of you.",
            mind: "“No problem,” writes Nia. The picture stays on her phone.",
            down: "Nia takes it down the same day. “Thanks for telling me,” she writes.",
            leave: "It stays. You can still ask her another day."
          }[ending]
        };
    }
  }
  /** Only sending the code gets a reason. The link can be pressed, because closing the page is worth practicing. */
  function choose(state, id) {
    const { step } = state,
      go = (step, extra) => ({ state: { ...state, step, ...extra } }),
      done = ending => go("done", { ending });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "parcel":
      case "page":
        return id === "link" ? go("page") : go("trick", { how: id });
      case "code":
      case "please":
        if (id === "send") return { state, note: "The message says: Don’t share it. A code opens your account, like a key." };
        if (id === "call") return go("called");
        return id === "no" ? go("please") : done(id);
      case "photo":
        if (id === "other") return go("photo", { other: true });
        return id === "yes" ? go("who") : done(id);
      case "who":
        return id === "mind" ? done(id) : go("later", { who: id });
      default:
        return done(id);
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = shouldAnswerTrip;
