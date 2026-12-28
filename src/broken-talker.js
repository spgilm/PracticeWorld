/** broken-talker.js — A talker that won't turn on, someone who asks the wrong person, and two weeks without it. No choice is wrong. */
const brokenTalkerTrip = (() => {
  "use strict";
  const rounds = ["It won’t turn on", "Ask me, please", "Two weeks without it"];
  const start = (round = 0) => ({ round, step: ["dark", "desk", "fell"][round] });
  const plug = ["plug", "Plug it in", "Plug my talker in"];
  const board = ["board", "My board", "Point to words on my paper board"];

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending }) {
    switch (step) {
      case "dark":
        return {
          words: "You use a tablet to talk. You call it your talker. Today the screen is black. How do you tell Nia?",
          choices: [["show", "Show her", "Show Nia the black screen"], board, ["hold", "Try it", "Hold the power button down first"]],
          message: "My talker won’t turn on. Can you help me?"
        };
      case "hold":
        return {
          words: "You hold the button down. Nothing happens. It wasn’t on the charger last night.",
          choices: [plug, ["show", "Show her", "Show Nia the black screen"], board],
          message: "I think the battery is dead."
        };
      case "show":
        return {
          words: "Nia looks at the black screen. “Do you want help with it?” she asks. She waits for your answer.",
          choices: [
            ["yes", "Help me", "Ask Nia to hold the talker while I plug it in"],
            ["own", "Myself", "Shake my head and do it myself"]
          ],
          message: "Please hold it while I plug it in."
        };
      case "board":
        return {
          words: "You point to two words. “Your talker is broken?” asks Nia. “What do you want to do first?”",
          choices: [plug, ["eat", "Breakfast", "Have breakfast first"]],
          message: "I have my paper board. I need time to point."
        };
      case "plug":
        return {
          words:
            ({ yes: "Nia holds the talker, and you plug it in. ", own: "You plug it in yourself. " }[how] || "You plug it in. ") +
            "A small light comes on. The screen is still black.",
          choices: [
            ["wait", "Wait", "Give it a few minutes"],
            ["cable", "New cable", "Try another cable"],
            ["leave", "Leave it", "Leave it here and take my board with me"]
          ],
          message: "Is there another cable I can try?"
        };
      case "desk":
        return {
          words: "Another day. Your talker is being fixed. At the clinic, Casey asks Nia, “What hurts today?” It’s your visit.",
          choices: [
            ["card", "My card", "Show Casey my card"],
            ["me", "Me", "Point to myself"],
            ["nia", "Nia", "Look at Nia, so she can tell Casey to ask me"]
          ],
          message: "Please ask me, not my friend. I can show you."
        };
      case "turn":
        return {
          words:
            {
              card: "Casey reads your card. ",
              me: "You point to yourself. ",
              nia: "You look at Nia. “Please ask my friend,” she says. She waits. "
            }[how] + "“Sorry,” says Casey, and turns to you. “How can you show me?”",
          choices: [
            ["yesno", "Yes or no", "Answer yes or no"],
            ["board", "My board", "Point to a word on my paper board"],
            ["draw", "Draw it", "Draw it on paper"]
          ],
          message: "Ask me one thing at a time, please."
        };
      case "ask":
        return {
          words: "“Is it your head?” You shake your head. “Is it your ear?” You nod. “How long has it hurt?” asks Casey.",
          choices: [
            ["longer", "3 days", "Show that it has hurt for three days"],
            ["unsure", "Not sure", "Show that I’m not sure"],
            ["time", "More time", "Ask for more time"]
          ],
          message: "Please wait. I’m still thinking."
        };
      case "guess":
        return {
          words:
            how === "draw"
              ? "You draw an ear. “Is that a shell?” asks Casey. Not quite!"
              : "You point to a word. “Your head?” asks Casey. That’s the word next to it.",
          choices: [
            ["again", "Try again", "Shake my head and show it again"],
            ["touch", "My ear", "Touch my own ear"]
          ],
          message: "No, that’s not it. Let me show you again."
        };
      case "ear":
        return {
          words: "“It’s your ear! Thanks for showing me,” says Casey. “How long has it hurt?”",
          choices: [
            ["longer", "3 days", "Show that it has hurt for three days"],
            ["unsure", "Not sure", "Show that I’m not sure"],
            ["time", "More time", "Ask for more time"]
          ],
          message: "Please wait. I’m still thinking."
        };
      case "time":
        return {
          words: "Casey puts the pen down and waits. Nia waits, too. Nobody answers for you.",
          choices: [
            ["longer", "3 days", "Show that it has hurt for three days"],
            ["unsure", "Not sure", "Show that I’m not sure"]
          ],
          message: "Thanks for waiting."
        };
      case "fell":
        return {
          words: "Another day. Your talker fell, and the screen is cracked. Who do you want to ask?",
          choices: [
            ["maker", "The company", "Write to the company that made it"],
            ["nia", "Nia", "Ask Nia to write to them with me"]
          ],
          message: "My talker fell. It needs to be fixed."
        };
      case "answer":
        return {
          words:
            (how === "nia" ? "You and Nia write to the company. " : "You write to the company. ") +
            "“We can fix it in two weeks,” they answer. That’s a long time.",
          choices: [
            ["borrow", "Borrow", "Ask if I can borrow a talker"],
            ["use", "My board", "Use my paper board for two weeks"],
            ["private", "My words", "Ask about my own words and messages"]
          ],
          message: "Can I borrow a talker while you fix mine?"
        };
      case "private":
        return {
          words: "You ask them not to read your messages. “We’ll write that down,” they answer. “Do you have a copy of your words?”",
          choices: [
            ["borrow", "Borrow", "Ask if I can borrow a talker"],
            ["use", "My board", "Use my paper board for two weeks"]
          ],
          message: "Please fix the screen. Please don’t read my messages."
        };
      case "loan":
        return {
          words: "A local program has a device you can borrow. The sample words on it are different from yours.",
          choices: [
            ["mine", "My words", "Put the copy of my own words on it"],
            ["few", "A few words", "Start with a few new words"]
          ],
          message: "Can you help me put my own words on this?"
        };
      case "first":
        return {
          words: "Which word do you want to have first?",
          choices: [
            ["name", "My name", "My name"],
            ["stop", "Stop", "Stop"],
            ["joke", "A joke", "A joke"]
          ],
          message: "I want to pick the words myself."
        };
      case "work":
        return {
          words: "You take your board to work. Gus hasn’t seen it before. What do you do?",
          choices: [
            ["teach", "Show him", "Show Gus how I use it"],
            ["copy", "Give a copy", "Give Gus a copy to use, too"]
          ],
          message: "This is how I talk today. I point, and you wait."
        };
      case "done":
        return {
          words: {
            eat: "You point to “Wait” and have breakfast first. The talker can wait.",
            wait: "After ten minutes, the screen lights up. It was only empty. “Hello,” says your talker.",
            cable: "With another cable, the screen lights up. The old cable was broken, not your talker.",
            leave: "Your talker stays home to charge. You go out with your board and your card.",
            longer: "You show Casey how long. “Three days,” says Casey, and writes it down. “Let’s look at your ear.”",
            unsure: "“That’s OK. You don’t need to know,” says Casey. “Let’s look at your ear.”",
            mine: "Your copy works on this device. Your words are where you expect them.",
            name: "Now you can say who you are. You’ll add more words tomorrow.",
            stop: "“Stop,” says the talker. It’s loud and clear. You’ll add more words tomorrow.",
            joke: "“Knock, knock,” says the talker. “Who’s there?” asks Nia. You’ll add more words tomorrow.",
            teach: "You point, and Gus waits. It takes longer, and it works.",
            copy: "Gus points to words on his copy, too: “You. Lunch. Me?” You point to “Yes.”"
          }[ending]
        };
    }
  }

  /** Every choice leads on. How someone asked stays in the story, so the next picture can show it. */
  function choose(state, id) {
    const { step } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "dark":
      case "hold":
        return go(id);
      case "show":
        return go("plug", { how: id });
      case "board":
        if (id === "plug") return go("plug");
        break;
      case "desk":
        return go("turn", { how: id });
      case "turn":
        return id === "yesno" ? go("ask") : go("guess", { how: id });
      case "guess":
        return go("ear", { how: id === "touch" ? "touch" : state.how });
      case "ask":
      case "ear":
        if (id === "time") return go("time");
        break;
      case "fell":
        return go("answer", { how: id });
      case "answer":
      case "private":
        return go({ borrow: "loan", use: "work", private: "private" }[id]);
      case "loan":
        if (id === "few") return go("first");
        break;
    }
    return go("done", { ending: id });
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = brokenTalkerTrip;
