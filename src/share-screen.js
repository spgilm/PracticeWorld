/** share-screen.js — Showing a screen to other people: one window for a friend, a private message on a group call, and a stranger who asks. */
const shareScreenTrip = (() => {
  "use strict";
  const rounds = ["Show Nia the movies", "A message pops up", "A stranger wants to look"];
  const start = (round = 0) => ({ round, step: ["movies", "popup", "caller"][round] });
  /** After a private message, the same question waits whatever someone did first. */
  const noticed = {
    stop: "You stop sharing. They see only your face now. “Is everything OK?” asks Kwame.",
    close: "You close the message. They still see your pictures. “Is everything OK?” asks Kwame.",
    on: "The message goes away. You’re still sharing. “I saw a message. I didn’t read it,” says Kwame."
  };

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending, seen }) {
    switch (step) {
      case "movies":
        return {
          words: "You’re on a video call. “Which movies are there? Show me!” says Nia. What do you share?",
          choices: [
            ["one", "One window", "Share only the movies"],
            ["all", "All of it", "Share my whole screen"],
            ["tell", "Tell her", "Read the list to her"]
          ],
          message: "One moment. I’m choosing what to share."
        };
      case "all":
        return {
          words: "Nia sees the movies. She sees your messages and your bank, too.",
          choices: [
            ["one", "One window", "Share only the movies"],
            ["stop", "Stop it", "Stop sharing"],
            ["fine", "It’s OK", "Leave it like this"]
          ],
          message: "I want to share only one window."
        };
      case "pick":
        return {
          words:
            {
              one: "Nia sees the movies and nothing else.",
              tell: "You read the list. Your screen stays yours.",
              stop: "You stop. Nia sees only your face. You read her the list.",
              fine: "You leave it. You can stop at any time."
            }[how] + " “Space or dogs? You choose!” she says.",
          choices: [
            ["space", "Space", "The space movie"],
            ["dogs", "Dogs", "The dog movie"]
          ],
          message: "I want to choose the movie."
        };
      case "popup":
        return {
          words: "You show Nia and Kwame your pictures. Dana’s message pops up. “About your doctor visit…” They can see it too.",
          choices: [
            ["stop", "Stop sharing", "Stop sharing my screen"],
            ["close", "Hide note", "Hide the message and keep sharing"],
            ["on", "Go on", "Keep showing the pictures"]
          ],
          message: "I need to stop sharing for a moment."
        };
      case "noticed":
        return {
          words: noticed[how],
          choices: [
            ["private", "Private", "Say that it’s private"],
            ["fine", "I’m OK", "Say that I’m OK"],
            ["tell", "Tell them", "Tell them about my visit"]
          ],
          message: "That was private. Please don’t ask about it."
        };
      case "again":
        return {
          words:
            {
              private: "“Sure,” says Kwame. Nobody asks again.",
              fine: "“Good!” says Kwame.",
              tell: "You tell them what you want to tell. They listen."
            }[how] + " Do you want to show more pictures?",
          choices: [
            ["quiet", "Quiet first", "Turn messages off, then share"],
            ["enough", "Not now", "Stop here for today"]
          ],
          message: "I’d like to turn off my messages first."
        };
      case "caller":
        return {
          words: "Someone you don’t know calls. “Computer help here. Your computer is sick! Share your screen.”",
          choices: [
            ["hang", "Hang up"],
            ["who", "Ask", "Ask who sent him"],
            ["share", "Share it", "Share my screen"]
          ],
          message: "I didn’t ask for help. I’m hanging up."
        };
      case "hurry":
        return {
          words: "“No time for questions! Quick, share it,” he says. He doesn’t say who sent him.",
          choices: [
            ["hang", "Hang up"],
            ["share", "Share it", "Share my screen"]
          ],
          message: "No. I’m hanging up now."
        };
      case "seen":
        return {
          words: "Now he sees your screen. “Open your bank,” he says.",
          choices: [
            ["stop", "Stop it", "Stop sharing and hang up"],
            ["bank", "Open it", "Open my bank"]
          ],
          message: "No. I’m stopping this now."
        };
      case "over":
        return {
          words:
            (seen ? "You stop sharing and hang up. He can’t see your screen anymore." : "You hang up. He never saw your screen.") +
            " What now?",
          choices: [
            ["dana", "Tell Dana"],
            ["call", "My bank", "Call my bank and ask"],
            ["rest", "Nothing", "Do nothing more"]
          ],
          message: "A stranger wanted to see my screen. Can you help me?"
        };
      case "done":
        return {
          words: {
            space: "“Space it is!” says Nia. You start the movie at the same time.",
            dogs: "“Dogs it is!” says Nia. You start the movie at the same time.",
            quiet: "The moon means quiet. You show the last pictures, and nothing pops up.",
            enough: "“Next time, then!” says Nia. You all wave.",
            dana: "Dana looks at the computer with you. She knows about calls like this one.",
            call: "You use the number on your card. The bank looks at your account with you.",
            rest: "You go on with your day. If he calls again, you can hang up again."
          }[ending]
        };
    }
  }
  /** The only thing that never happens is a bank page in front of a stranger. Sharing with him can be stopped, so it can be tried. */
  function choose(state, id) {
    const { step } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "movies":
      case "all":
        return id === "all" ? go("all") : go("pick", { how: id });
      case "popup":
        return go("noticed", { how: id, off: id === "stop" });
      case "noticed":
        return go("again", { how: id });
      case "caller":
      case "hurry":
      case "seen":
        if (id === "bank") return { state, note: "Keep your bank closed. You can stop sharing and hang up." };
        if (id === "who") return go("hurry");
        return id === "share" ? go("seen") : go("over", { seen: id === "stop" });
      default:
        return go("done", { ending: id });
    }
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = shareScreenTrip;
