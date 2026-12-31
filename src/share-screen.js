/**
 * share-screen.js — Showing a screen to other people: one window for a friend, a private message on a group call, and a stranger who asks.
 * Then what a friend really sees, someone new on the call, and a friend who shares her own screen (items 686–688).
 */
const shareScreenTrip = (() => {
  "use strict";
  const rounds = [
    "Show Nia the movies",
    "A message pops up",
    "A stranger wants to look",
    "What Nia can see",
    "Someone else joins",
    "Nia shares her screen"
  ];
  const start = (round = 0) => ({ round, step: ["movies", "popup", "caller", "mine", "joins", "stuck"][round] });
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
      case "mine":
        return {
          words:
            how === "mail"
              ? "You read your mail. Nia still sees only the movies."
              : "You share only the movies. Your screen is on the left. What Nia sees is on the right.",
          choices: [
            how === "mail" ? ["film", "Movies", "Go back to the movies"] : ["mail", "My mail", "Look at my mail"],
            ["whole", "Share all", "Share my whole screen"],
            ["ask", "Ask Nia", "Ask Nia what she sees"]
          ],
          message: "What do you see on my screen?"
        };
      case "whole":
        return {
          words: "Now Nia sees your mail, too. It’s the same picture on both sides.",
          choices: [
            ["film", "Movies", "Share only the movies again"],
            ["face", "Stop it", "Stop sharing"]
          ],
          message: "I want to share only one window."
        };
      case "asked":
        return {
          words: "“Two movies, and nothing else,” says Nia. Now you know. What next?",
          choices: [
            ["together", "Watch", "Start a movie together"],
            ["face", "Stop it", "Stop sharing"]
          ],
          message: "Thanks for telling me what you see."
        };
      case "joins":
        return {
          words: "You show Nia your pictures. Then Alex joins the call. You didn’t know that.",
          choices: [
            ["cover", "Pause it", "Pause my sharing"],
            ["who", "Ask Nia", "Ask Nia about Alex"],
            ["keep", "Go on", "Keep sharing"]
          ],
          message: "Wait. I want to pause my pictures."
        };
      case "covered":
        return {
          words: "Your pictures are covered. Nobody sees them now. Who can see them next?",
          choices: [
            ["both", "Both", "Show them to Nia and Alex"],
            ["talk", "Nobody", "Go on without sharing"],
            ["alone", "Only Nia", "Show Nia another day"]
          ],
          message: "I’d like to talk without sharing now."
        };
      case "asking":
        return {
          words: "“Alex is from my work,” says Nia. “Is that OK for you?”",
          choices: [
            ["keep", "It’s OK", "Say yes and keep sharing"],
            ["cover", "Pause it", "Pause my sharing"]
          ],
          message: "Please ask me before someone joins."
        };
      case "kept":
        return {
          words: "Alex sees your pictures, too. “Nice lake!” You can still change your mind.",
          choices: [
            ["cover", "Pause it", "Pause my sharing"],
            ["same", "It’s OK", "Leave it like this"]
          ],
          message: "I want to pause my pictures now."
        };
      case "stuck":
        return {
          words:
            how === "wait"
              ? "You give her time. “Hm, not here,” says Nia. She’s still looking."
              : "Nia shares her screen with you. “I want to print this,” she says. “Where is it?”",
          choices: [
            ["offer", "Offer help", "Ask if she wants help"],
            how === "wait" ? ["longer", "Wait", "Wait a bit longer"] : ["wait", "Wait", "Give her some time"],
            ["tell", "Tell her", "Tell her where to press"]
          ],
          message: "Do you want help, or do you want to look?"
        };
      case "offered":
        return {
          words: "“Yes, please,” says Nia. “But I want to press it myself.”",
          choices: [
            ["point", "Show her", "Point at the three dots"],
            ["say", "Say it", "Say that it’s under the three dots"],
            ["take", "Do it", "Press it for her"]
          ],
          message: "It’s under the three dots at the top."
        };
      case "there":
        return {
          words:
            (how === "point" ? "You point at the three dots." : "“Under the three dots,” you say.") +
            " “Oh, there!” says Nia. Her arrow is on it.",
          choices: [
            ["press", "Wait", "Let her press it"],
            ["more", "Ask her", "Ask if she needs more help"]
          ],
          message: "You press it. I’ll wait."
        };
      case "done":
        return {
          words: {
            together: "The movie starts for both of you. Your mail stayed with you.",
            face: "You stop sharing. Nia sees only your face, and you talk about the movies.",
            both: "You press Go on. Now Nia and Alex both see the lake.",
            talk: "You stop sharing, and you all talk. Nobody asks why.",
            alone: "“Good idea,” says Nia. You show her the rest another day, just you two.",
            same: "You go on. You can pause at any time.",
            longer: "“Found it!” says Nia. She found it herself, under the three dots.",
            press: "Nia presses Print herself. Her paper comes out. “Thanks!”",
            more: "“No, I’ve got it,” says Nia. She presses Print herself.",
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
  /**
   * The only thing that never happens is a bank page in front of a stranger. Sharing with him can be stopped, so it can be tried.
   * Nia's own screen stays hers, too: two choices there get a reason.
   */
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
      case "mine":
      case "whole":
      case "asked":
        if (id === "mail" || id === "film") return go("mine", { how: id === "mail" ? "mail" : undefined });
        return id === "whole" ? go("whole") : id === "ask" ? go("asked") : go("done", { ending: id });
      case "joins":
      case "covered":
      case "asking":
      case "kept":
        return { cover: () => go("covered"), who: () => go("asking"), keep: () => go("kept") }[id]?.() || go("done", { ending: id });
      case "stuck":
      case "offered":
      case "there":
        // Nia said what she wants. A reason says so, and she keeps her own arrow.
        if (id === "tell") return { state, note: "“Wait, let me look first,” says Nia. You can ask if she wants help." };
        if (id === "take") return { state, note: "Nia wants to press it herself. You can show her where." };
        if (id === "wait") return go("stuck", { how: "wait" });
        if (id === "offer") return go("offered");
        return id === "point" || id === "say" ? go("there", { how: id }) : go("done", { ending: id });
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
