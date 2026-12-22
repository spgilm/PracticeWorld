/** ai-smarts.js — AI helpers and fake pictures (roadmap item 139). Every example is written by hand. No AI is used here. */
const aiSmarts = (() => {
  "use strict";
  const examples = Object.freeze(
    [
      {
        id: "write",
        pic: "✍️",
        title: "Helping me write",
        good: true,
        text: "An AI helper can turn my notes into a nice email.",
        check: "Read it out loud. Does it say what I mean?"
      },
      {
        id: "facts",
        pic: "❓",
        title: "Facts",
        good: false,
        text: "It said the bus runs until midnight. The bus stops at 10.",
        check: "Look at the bus company’s own page, or call."
      },
      {
        id: "medicine",
        pic: "💊",
        title: "Medicine",
        good: false,
        text: "It gave an answer about pills. It can be wrong, and that is not safe.",
        check: "Ask a doctor, nurse or pharmacist."
      },
      {
        id: "picture",
        pic: "🖼️",
        title: "A picture that looks real",
        good: false,
        text: "A photo shows a shark on Main Street. A computer made it.",
        check: "Look for it on the news. Ask, “Who posted this?”"
      },
      {
        id: "voice",
        pic: "📞",
        title: "A voice I know",
        good: false,
        text: "A caller sounds like my cousin and wants money fast.",
        check: "Hang up. Call my cousin’s real number."
      },
      {
        id: "private",
        pic: "🔒",
        title: "Private things",
        good: false,
        text: "It asks for my address so it can “help more.”",
        check: "Leave out my address, passwords and health papers."
      }
    ].map(Object.freeze)
  );
  /** A chat with a pretend helper that makes a mistake. Shape: see engine.js. */
  const say = (speaker, text, choices) => ({
    speaker,
    text,
    ...(choices ? { choices: choices.map(([label, next, feedback]) => ({ label, next, feedback })) } : { end: true })
  });
  const chat = {
    id: "ai-chat",
    title: "Ask the pretend helper",
    start: "start",
    nodes: {
      start: say("Pretend helper", "Hi! I’m a pretend helper. I can sound sure and still be wrong. What do you need?", [
        ["What time does the library close?", "time", "Let me think."],
        ["Help me write to my boss", "write", "Sure!"]
      ]),
      time: say("Pretend helper", "The library closes at 9:00 tonight!", [
        ["How do you know?", "know", "Good question."],
        ["Thanks. I’ll check the library’s page", "checked", "Good idea."],
        ["Great, I’ll go at 8:30", "late", "Have fun!"]
      ]),
      know: say("Pretend helper", "I’m not sure. I guessed from other libraries.", [
        ["I’ll check the library’s page", "checked", "Good idea."],
        ["I’ll call the library", "called", "Good idea."]
      ]),
      write: say("Pretend helper", "Here you go: “Dear Boss, I quit.”", [
        ["That’s not what I want", "fix", "Oh no."],
        ["Read it out loud first", "fix", "Hmm. That sounds wrong."]
      ]),
      fix: say("Pretend helper", "Sorry! What do you want to say?", [
        ["“I’d like Friday off, please”", "sent", "Here it is: “Hi! May I have Friday off, please?”"],
        ["I’ll write it myself", "own", "Sounds good!"]
      ]),
      checked: say("Narrator", "The library’s own page says it closes at 6:00. You checked, so you got there in time."),
      called: say("Narrator", "The person at the desk says 6:00. A quick call is a great way to check."),
      late: say("Narrator", "The doors are locked at 8:30. The helper sounded sure, but it was wrong. Next time, check with the library."),
      sent: say("Narrator", "You read it again before you sent it. It said what you mean."),
      own: say("Narrator", "Your own words are good, too.")
    }
  };
  return { examples, chat };
})();
if (typeof module === "object" && module.exports) module.exports = aiSmarts;
