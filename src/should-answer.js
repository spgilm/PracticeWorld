/**
 * should-answer.js — Messages on a phone: a parcel nobody ordered, a code someone wants, and a picture of the player.
 * Then the player's own pictures: two friends who don't agree, and fewer people who can see a post (items 696 and 697).
 */
const shouldAnswerTrip = (() => {
  "use strict";
  const rounds = ["A parcel for me?", "Someone wants my code", "A picture of me", "Two friends in my picture", "Fewer people can see it"];
  const start = (round = 0) => ({ round, step: ["parcel", "code", "photo", "mine", "posted"][round] });

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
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
            ["report", "Report it", "Forward the message to 7726"],
            ["delete", "Delete it"]
          ],
          message: "Can you help me report this message?"
        };
      case "code":
        return {
          words: "You get a code. “4028. Don’t share it.” A message under Kwame’s name asks for the code.",
          choices: [
            ["send", "Send it", "Send the code"],
            ["call", "Call Kwame", "Call Kwame and ask"],
            ["no", "No reply", "Don’t send a code or reply"]
          ],
          message: "Can you help me call Kwame on the number I have?"
        };
      case "please":
        return {
          words: "You don’t reply. Another message comes. “Please!! It’s urgent! I’m your friend.”",
          choices: [
            ["call", "Call Kwame", "Call Kwame and ask"],
            ["quiet", "No answer", "Put my phone away"]
          ],
          message: "Can you help me check this without answering?"
        };
      case "called":
        return {
          words: "You call the number you already have for Kwame. “That isn’t me!” he says. “Someone got into my account.”",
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
              : "Your friends liked it. Do you still want it up?"),
          choices: [
            ["down", "Take it down", "Ask Nia to take it down"],
            ["leave", "Leave it", "Leave it there"]
          ],
          message: "Can you take the picture down, please?"
        };
      case "mine":
        return {
          words: "You took a picture of Nia and Kwame. You want to post it.",
          choices: [
            ["both", "Ask both", "Ask Nia and Kwame"],
            ["one", "Ask Nia", "Ask only Nia"],
            ["keep", "Keep it", "Keep it on my phone"]
          ],
          message: "Can I post this picture of you?"
        };
      case "one":
        return {
          words: "“Yes!” writes Nia. But Kwame is in the picture, too.",
          choices: [
            ["both", "Ask Kwame", "Ask Kwame, too"],
            ["keep", "Keep it", "Keep it on my phone"]
          ],
          message: "Kwame, can I post this picture of you?"
        };
      case "answers":
        return {
          words: "Nia says yes. Kwame says no. What do you do with the picture?",
          choices: [
            ["cut", "Only Nia", "Cut it so only Nia is in it"],
            ["keep", "Keep it", "Keep it on my phone"],
            ["post", "Post it", "Post it with both of them"]
          ],
          message: "OK, Kwame. I’ll leave you out."
        };
      case "cut":
        return {
          words: "Now only Nia is in the picture. Kwame isn’t in it at all.",
          choices: [
            ["show", "Show him", "Show Kwame first"],
            ["nia", "Post it", "Post the one with Nia"],
            ["keep", "Keep it", "Keep it on my phone"]
          ],
          message: "Is this one OK for you, Kwame?"
        };
      case "posted":
        return {
          words: "You posted a picture of your living room. The whole group can see it, 24 people.",
          choices: [
            ["few", "Fewer", "Let only three friends see it"],
            ["gone", "Remove it", "Take it down"],
            ["same", "Leave it", "Leave it as it is"]
          ],
          message: "How do I change who can see my picture?"
        };
      case "few":
        return {
          words: "From now on, three friends can see it. Nine people saw it before.",
          choices: [
            ["nine", "The nine", "Ask Dana about those nine"],
            ["three", "It’s OK", "Leave it with my three friends"],
            ["gone", "Remove it", "Take it down"]
          ],
          message: "What about the people who saw it before?"
        };
      case "nine":
        return {
          words: "“They can’t open it now,” says Dana. “But they saw it. Someone may have a copy.”",
          choices: [
            ["write", "Write", "Ask the group not to keep it"],
            ["three", "It’s OK", "Leave it with my three friends"],
            ["gone", "Remove it", "Take it down"]
          ],
          message: "Please don’t keep my picture."
        };
      case "done":
        return {
          words: {
            keep: "You keep the picture. The three of you can look at it together.",
            show: "“That’s fine. Thanks for asking,” writes Kwame. You post the one with Nia.",
            nia: "You post it. Nia likes it, and Kwame isn’t in it.",
            three: "Three friends can see it. You picked them.",
            gone: "You take it down. Nobody can open it now. Some people may remember it.",
            same: "The group can still see it. You can change that any day.",
            write: "“Please don’t keep my picture,” you write. “Sure!” writes Mei.",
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
  /** Sending the code gets a reason, and so does posting someone who said no. The link can be pressed, because closing the page is worth practicing. */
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
      case "mine":
      case "one":
      case "answers":
        if (id === "post") return { state, note: "Kwame said no. You can leave him out, or keep the picture." };
        return id === "keep" ? done(id) : go(id === "both" ? "answers" : id);
      case "posted":
      case "few":
      case "nine":
        return id === "few" || id === "nine" ? go(id) : done(id);
      default:
        return done(id);
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = shouldAnswerTrip;
