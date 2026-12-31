/**
 * mixups.js — What to do when a message or a call goes wrong (roadmap items 681–685, 689 and 690). Each one is a few steps long.
 * Texting shows the messages, who gets them and what isn't sent yet. Video calls shows the caption, the chat and what is on.
 * Nothing is sent anywhere. The screens are in ui-mixups.js.
 *
 * Every practice has `start()` for the first state, `view(state)` for what is on the screen, and `choose(state, id)` for the next
 * state. A choice that doesn't lead on comes back with a `note` that says why.
 */
const mixups = (() => {
  "use strict";
  /** One message: who wrote it, the words, and a small line under it such as "Not sent yet". */
  const from = (who, text, mark = "", pic = "") => ({ who, text, mark, pic });
  const mine = (text, mark = "Delivered", pic = "") => from("You", text, mark, pic);
  /** Goes to another step, with whatever else changes. */
  const go = (state, step, extra) => ({ state: { ...state, step, ...extra } });
  const end = (state, ending, extra) => go(state, "done", { ending, ...extra });
  /** Makes one practice. A press that isn't on the screen changes nothing and reads the words again. */
  const practice = (kind, id, title, about, first, view, next) => ({
    kind,
    id,
    title,
    about,
    start: () => ({ ...first }),
    view,
    choose(state, choice) {
      if (state.step === "done" || !view(state).choices.some(([key]) => key === choice)) return { state, note: view(state).words };
      return next(state, choice);
    }
  });

  // ---- Two people called Sam (681) ----
  const sams = {
    work: { name: "Sam", about: "From work", pic: "🛒", last: "Can you start at 9 on Monday?" },
    bowling: { name: "Sam", about: "From bowling", pic: "🎳", last: "Good game last week!" }
  };
  const question = "What time do we bowl?";
  const twoSams = practice(
    "text",
    "two-sams",
    "Two people called Sam",
    "Pick the right one before you write",
    { step: "who" },
    ({ step, to, typed, sent, ending }) => {
      const log = to ? [from("Sam", sams[to].last)] : [],
        mixed = [
          ...log,
          mine(question),
          from("Sam", "Bowling? I think you want the other Sam 😄"),
          ...(sent === "sorry" ? [mine("Sorry! That was for the other Sam.")] : [])
        ];
      if (step === "who")
        return {
          words:
            "You want to ask Sam from bowling what time you play. Two people are called Sam. Look at the picture and the last message.",
          log,
          choices: Object.entries(sams).map(([id, c]) => [id, c.name + " · " + c.last, c.pic])
        };
      if (step === "write")
        return {
          to: sams[to],
          log,
          draft: typed ? question : "",
          words: typed
            ? "Your message is ready. It isn’t sent yet. Is this the right Sam?"
            : "This is Sam " + sams[to].about.toLowerCase() + ". The message box is empty.",
          choices: [
            typed ? ["send", "Send it"] : ["type", "Write my message"],
            ["switch", "Go to the other Sam"],
            ["stop", "Don’t send anything"]
          ]
        };
      if (step === "mixed")
        return {
          to: sams.work,
          log: mixed,
          words: sent === "sorry" ? "Sam from work knows now. It happens to everyone." : "It went to Sam from work. That can happen.",
          choices: [
            ...(sent === "sorry" ? [] : [["sorry", "Write “Sorry! That was for the other Sam.”"]]),
            ["other", "Write to the other Sam now"],
            ["stop", "Stop here"]
          ]
        };
      return {
        to: to && sams[to],
        log: ending === "right" ? [...log, mine(question), from("Sam", "At 6. See you there!")] : sent ? mixed : log,
        words:
          ending === "right"
            ? "Sam from bowling has your message. The picture and the last message helped you check."
            : "You stopped here. You can write to Sam another time.",
        choices: []
      };
    },
    (state, id) => {
      if (id === "stop") return end(state, "stopped", { typed: false });
      if (state.step === "who") return go(state, "write", { to: id, typed: false });
      if (id === "type") return go(state, "write", { typed: true });
      if (id === "sorry") return go(state, "mixed", { sent: "sorry" });
      // Another Sam, an empty box: what was written for one is never sent to the other.
      if (id === "switch" || id === "other")
        return go(state, "write", { to: state.to === "work" ? "bowling" : "work", typed: false, sent: undefined });
      return state.to === "bowling" ? end(state, "right") : go(state, "mixed", { typed: false, sent: "one" });
    }
  );

  // ---- A message that waits (682) ----
  const nia = { name: "Nia", about: "Your friend", face: "Nia" };
  const onMyWay = "I’m 10 minutes late. Sorry!";
  const outbox = practice(
    "text",
    "outbox",
    "My message didn’t go out",
    "Try again, find a signal or take it back",
    { step: "waiting", tries: 0 },
    ({ step, tries, ending }) => {
      if (step === "waiting")
        return {
          to: nia,
          signal: 0,
          log: [mine(onMyWay, "Not sent yet")],
          words: tries
            ? "There’s still no signal. It’s the same message, not a second one."
            : "There’s no signal here. Your message to Nia is still on your phone.",
          choices: [
            ["again", "Try again"],
            ["move", "Go where there’s a signal"],
            ["take", "Take the message back"]
          ]
        };
      return {
        to: nia,
        signal: ending === "sent" ? 3 : 0,
        log: ending === "sent" ? [mine(onMyWay), from("Nia", "No problem! See you soon.")] : [],
        words:
          ending === "sent"
            ? "The signal is back, and your message went out" +
              (tries ? ". You pressed Try again, and Nia still got it only once." : " by itself.")
            : "The message is gone. Nia never got it. You can call her, or write again later.",
        choices: []
      };
    },
    (state, id) => (id === "again" ? go(state, "waiting", { tries: 1 }) : end(state, id === "move" ? "sent" : "taken"))
  );

  // ---- The wrong person answers (683) ----
  const pat = { name: "Pat", about: "Your supervisor", face: "Pat" },
    dana = { name: "Dana", about: "Someone you trust", face: "Dana" };
  const visit = "Can you come to the doctor with me?";
  const wrongPerson = practice(
    "text",
    "wrong-person",
    "It went to the wrong person",
    "Say so, and write to the right one",
    { step: "asked" },
    ({ step, gone, ending }) => {
      const first = mine(visit, gone ? "Deleted on this phone only" : "Delivered"),
        log = [{ ...first, ...(gone ? { gone: true } : {}) }, from("Pat", "Hi! Was that for me?")],
        sorry = [mine("No, sorry. Please ignore that."), from("Pat", "Sure. No problem!")];
      if (step === "asked")
        return {
          to: pat,
          log,
          words: gone
            ? "It’s gone on your phone. Pat’s phone still has it, and Pat has read it."
            : "You wanted to write to Dana. It went to Pat at work.",
          choices: [
            ["sorry", "Write “No, sorry. Please ignore that.”"],
            ...(gone ? [] : [["delete", "Delete it on my phone"]]),
            ["wait", "Don’t answer now"]
          ]
        };
      if (step === "told")
        return {
          to: pat,
          log: [...log, ...sorry],
          words: "Pat has read it, and knows now that it wasn’t for work. You don’t have to say more.",
          choices: [
            ["dana", "Write to Dana now"],
            ["stop", "Stop here"]
          ]
        };
      return ending === "dana"
        ? {
            to: dana,
            log: [mine(visit), from("Dana", "Of course. What day?")],
            words: "You looked at the name first. Now Dana has your message.",
            choices: []
          }
        : {
            to: pat,
            log: ending === "stop" ? [...log, ...sorry] : log,
            words:
              ending === "stop"
                ? "That’s settled. You can write to Dana another time."
                : "You can answer later. Pat still has the message.",
            choices: []
          };
    },
    (state, id) => (id === "sorry" ? go(state, "told") : id === "delete" ? go(state, "asked", { gone: true }) : end(state, id))
  );

  // ---- Answer only one person of a group (684) ----
  const group = { name: "Game night", about: "A group: you and 4 other people", pic: "🎲", seen: "4 people see what you write here." },
    andre = { name: "Andre", about: "Only Andre", face: "Andre", seen: "Only Andre sees what you write here." };
  const asked = [from("Andre", "Who needs a ride on Thursday?"), from("Mei", "Not me!")];
  const why = "Yes, please. I get tired at night.",
    short = "Me, please!";
  const oneOnly = practice(
    "text",
    "one-only",
    "Answer one person in a group",
    "Look at who can see it",
    { step: "group" },
    ({ step, back, ending }) => {
      if (step === "group")
        return {
          to: group,
          log: asked,
          words: back
            ? "You’re back in the group. The box is empty. What you wrote to Andre isn’t here."
            : "You’d like a ride. You don’t want to tell the whole group why.",
          choices: [
            ["alone", "Write only to Andre"],
            ["all", "Answer in the group"],
            ["later", "Don’t answer now"]
          ]
        };
      if (step === "alone" || step === "all")
        return {
          to: step === "alone" ? andre : group,
          log: step === "alone" ? [] : asked,
          draft: step === "alone" ? why : short,
          words:
            step === "alone"
              ? "This is just you and Andre. Your message isn’t sent yet."
              : "Everyone in the group will see this. It isn’t sent yet.",
          choices: [
            ["send", step === "alone" ? "Send it to Andre" : "Send it to the group"],
            ["back", step === "alone" ? "Go back to the group" : "Take it out again"]
          ]
        };
      if (ending === "andre")
        return {
          to: andre,
          log: [mine(why, "Delivered to Andre"), from("Andre", "Sure! I’ll pick you up at 6.")],
          words: "You have a ride. The group sees nothing new.",
          choices: []
        };
      return ending === "group"
        ? {
            to: group,
            log: [...asked, mine(short, "Delivered to 4 people"), from("Andre", "OK! I’ll be there at 6.")],
            words: "You have a ride. The group knows that, and it doesn’t know why.",
            choices: []
          }
        : { to: group, log: asked, words: "That’s fine. You can still ask Andre later.", choices: [] };
    },
    (state, id) => {
      if (id === "later") return end(state, "later");
      if (id === "send") return end(state, state.step === "alone" ? "andre" : "group");
      return id === "back" ? go(state, "group", { back: true }) : go(state, id);
    }
  );

  // ---- A picture that never arrived (685) ----
  const look = mine("Look at this!"),
    dog = "A dog in a red hat";
  const noPicture = practice(
    "text",
    "no-picture",
    "My picture didn’t arrive",
    "Send it again, or say what’s in it",
    { step: "missing" },
    ({ step, told, ending }) => {
      const log = [
        mine(dog, "The picture didn’t go out", "🐶"),
        look,
        from("Nia", "What picture? I don’t see one."),
        ...(told ? [mine("It’s a dog in a red hat!"), from("Nia", "Ha! I’d love to see that.")] : [])
      ];
      if (step === "missing")
        return {
          to: nia,
          log,
          words: told ? "Nia knows what’s in it now. Do you want to send the picture, too?" : "Your words went out. The picture didn’t.",
          choices: [
            ["again", "Send the picture again"],
            ...(told ? [] : [["tell", "Tell her what’s in it"]]),
            ["later", told ? "That’s enough" : "Do nothing for now"]
          ]
        };
      return {
        to: nia,
        log: ending === "again" ? [...log.slice(1), mine(dog, "Delivered", "🐶"), from("Nia", "That hat! 😂")] : log,
        words:
          ending === "again"
            ? "Now Nia has the picture."
            : told
              ? "Words can be enough."
              : "Nia knows that you tried. You can send it another day.",
        choices: []
      };
    },
    (state, id) => (id === "tell" ? go(state, "missing", { told: true }) : end(state, id))
  );

  // ---- A caption that mishears (689) ----
  const caption = practice(
    "call",
    "caption",
    "The caption says something else",
    "Two times for one meeting",
    { step: "two" },
    ({ step, how, ending }) => {
      const call = { people: ["Pat"], caption: "See you at 2:50.", on: { mic: false, cam: true, share: false } },
        chat = [from("Pat", "Meeting at 2:15")];
      if (step === "two")
        return {
          ...call,
          chat,
          words: how
            ? "The caption says 2:50. The chat says 2:15. Only one of them can be right."
            : "Pat says when you meet. Look at the caption, and at what Pat typed in the chat.",
          choices: [
            ["ask", "Type “2:15 or 2:50?”"],
            ...(how
              ? [["after", "Ask Pat after the call"]]
              : [
                  ["cap", "Write down 2:50"],
                  ["typed", "Write down 2:15"]
                ])
          ]
        };
      return {
        ...call,
        caption: ending === "ask" ? "Thanks for asking!" : call.caption,
        chat: ending === "ask" ? [...chat, mine("2:15 or 2:50?", ""), from("Pat", "2:15! Thanks for asking.")] : chat,
        words:
          ending === "ask"
            ? "It’s 2:15. A caption can mishear a number. You found out without having to listen."
            : "You write down both times, and you ask Pat after the call.",
        choices: []
      };
    },
    (state, id) => (id === "cap" || id === "typed" ? go(state, "two", { how: id }) : end(state, id))
  );

  // ---- A call that drops (690) ----
  const dropped = practice(
    "call",
    "dropped",
    "The call drops",
    "Look at what’s on before you go back",
    { step: "sharing", cam: true },
    ({ step, cam, ending }) => {
      const people = ["Rosa", "Gus"],
        off = { mic: false, cam, share: false };
      if (step === "sharing")
        return {
          people,
          on: { mic: true, cam: true, share: true },
          words: "You show Rosa and Gus your pictures. Your microphone and your camera are on.",
          choices: [["drop", "The call drops"]]
        };
      if (step === "outside")
        return {
          people: [],
          on: off,
          words: "The call is gone. Before you go back in, look at what is on" + (cam ? "." : ". Your camera is off now."),
          choices: [
            ["join", "Go back in"],
            ["cam", cam ? "Turn my camera off first" : "Turn my camera on first"],
            ["phone", "Call Rosa on the phone"]
          ]
        };
      if (step === "inside")
        return {
          people,
          on: off,
          words: "You’re back. They can’t see your pictures. Sharing never starts by itself.",
          choices: [
            ["ask", "Show my pictures again"],
            ["talk", "Just talk"]
          ]
        };
      if (step === "sure")
        return {
          people,
          on: off,
          words: "Your phone asks: “Share your pictures with Rosa and Gus?”",
          choices: [
            ["share", "Yes, share my pictures"],
            ["talk", "No, not now"]
          ]
        };
      return {
        people: ending === "phone" ? [] : people,
        on: ending === "share" ? { ...off, share: true } : ending === "phone" ? { mic: true, cam: false, share: false } : off,
        words: {
          share: "They see your pictures again, because you said yes again.",
          talk: "You talk, and your pictures stay with you.",
          phone: "Rosa picks up. She hears you well, and there’s no camera to think about."
        }[ending],
        choices: []
      };
    },
    (state, id) => {
      if (id === "drop") return go(state, "outside", { cam: false });
      if (id === "cam") return go(state, "outside", { cam: !state.cam });
      return id === "join" ? go(state, "inside") : id === "ask" ? go(state, "sure") : end(state, id);
    }
  );

  const all = Object.freeze([twoSams, outbox, wrongPerson, oneOnly, noPicture, caption, dropped]);
  return {
    all,
    texts: all.filter(p => p.kind === "text"),
    calls: all.filter(p => p.kind === "call"),
    find: id => all.find(p => p.id === id)
  };
})();
if (typeof module === "object" && module.exports) module.exports = mixups;
