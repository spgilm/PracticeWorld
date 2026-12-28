/** stories-messages.js — When a message, a screen or a talk app goes wrong (after item 500). Same shape as job-community.js.
 * The fake virus warning follows the FTC, read December 23, 2026. See docs/roadmap/wave-21-later-and-together.md. */
const storiesMessages = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, ...(time ? { time } : {}), with: who });
  const end = text => ({ text, end: true });
  const groups = [["messages", "When a message goes wrong", "Not delivered, wrong person, too many, or a screen that lies."]];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "messages", title, setting, cast, card, start: "start", nodes });

  add("ms-fail", "“Not delivered”", "street", ["Player"], "My phone · “I’m running late!” Not delivered.", {
    start: n(
      "Rosa is waiting for you. Your message has a red mark. It didn’t go.",
      c("Send it again", "again", "It thinks for a while.", ["again2", "The red mark comes back."]),
      c("Call her", "call", "It doesn’t ring. There are no bars at the top of your phone."),
      c("Keep walking", "walk", "Rosa doesn’t know where you are.")
    ),
    again: n(
      "This time, it says “Delivered.” Rosa hasn’t read it.",
      c("Keep walking. She’ll see it", "there", "You’re ten minutes late."),
      c("Call her, too", "there", "“I just saw it!” says Rosa. “Take your time.”")
    ),
    again2: n(
      "You have no signal here.",
      c("Walk to the corner and try again", "again", "Two bars! You send it again."),
      c("Ask a store for their Wi-Fi", "again", "“It’s on the sign,” says the man."),
      c("Keep walking", "walk", "You walk faster.")
    ),
    call: n(
      "The phone can’t find a signal.",
      c("Turn airplane mode on and off", "again", "The bars come back."),
      c("Walk to the corner", "again", "There’s a signal here."),
      c("Ask to use the phone at the bakery", "bakery", "“Of course,” says the baker.")
    ),
    walk: at(
      "cafe",
      "Twenty minutes later",
      n(
        "“There you are!” says Rosa. “I was worried.”",
        c("“My message didn’t go. Look”", "showed", "You show her the red mark."),
        c("“Sorry I’m late”", "there", "“I’m glad you’re here,” says Rosa.")
      ),
      ["Rosa"]
    ),
    bakery: n(
      "You need Rosa’s number. It’s in your phone.",
      c("Look it up in my contacts", "there", "You read it out. Rosa picks up."),
      c("Look at the card in my wallet", "card", "You wrote three numbers on it last year.")
    ),
    there: end("Rosa saved you a seat. “Not delivered” only means: try another way."),
    showed: end("“That happens to me on this street, too,” she says. She isn’t angry."),
    card: end("The card doesn’t need a signal or a battery. That was a good idea.")
  });

  add("ms-wrong", "I sent it to the wrong person", "home", ["Player"], "My phone · “Pat is so annoying!!” Sent to: Pat.", {
    start: n(
      "You wanted to send that to Lena. It went to Pat. Pat is your boss.",
      c("Delete it for everyone, fast", "deleted", "It’s gone. It says “You deleted a message.”", [
        "seen",
        "It’s too late. It says “Read.”"
      ]),
      c("Say sorry right away", "sorry", "You write: “I’m sorry. That was unkind.”"),
      c("Put the phone under a pillow", "pillow", "Your stomach hurts.")
    ),
    deleted: n(
      "“What did you delete?” writes Pat.",
      c("“Something I shouldn’t have written. Sorry”", "sorry", "Pat is typing. Then she stops."),
      c("“Wrong person, sorry!”", "small", "“Happens to me all the time,” she writes.")
    ),
    seen: n(
      "Pat has read it.",
      c("Say sorry", "sorry", "You type it three times until it’s right."),
      c("Call her", "talk", "“I saw it,” says Pat. She doesn’t sound happy.")
    ),
    pillow: n(
      "An hour later, there’s a message from Pat: “Can we talk tomorrow?”",
      c("“Yes. I’m sorry about that message”", "sorry", "“Okay. See you at nine,” she writes."),
      c("Ask Lena what to do", "sorry", "“Say sorry, and mean it,” writes Lena.")
    ),
    sorry: at(
      "office",
      "The next day",
      n(
        "“That hurt,” says Pat. “What’s going on?”",
        c("“You changed my shift without asking”", "talk", "“I did,” says Pat. “I didn’t think about you.”"),
        c("“I was angry. I shouldn’t have written it”", "talk", "“Thank you for saying that,” says Pat.")
      ),
      ["Pat"]
    ),
    talk: n(
      "It’s quiet for a moment.",
      c("“Next time, I’ll tell you, not Lena”", "better", "“Please do,” says Pat."),
      c("“Can we start over?”", "better", "“Yes,” says Pat. She holds out her hand."),
      c("“Can we talk about my shift?”", "shift", "“Sit down,” says Pat.")
    ),
    small: end("It’s over. You look at the name twice now before you press send."),
    better: end("You feel bad for a day. Then it’s okay again. People send wrong messages."),
    shift: end("You get your old shift back on Mondays. You could have asked first. Now you know.")
  });

  add("ms-screen", "Can you share your screen?", "home", ["Priya"], "Video call · Priya helps you with a form.", {
    start: n(
      "“I can’t see the form,” says Priya. “Can you share your screen?”",
      c("Close my messages first, then share", "form", "Only the form is open. “I see it,” says Priya."),
      c("Share it right away", "saw", "Your messages are open. She can read them.", ["form", "Good. Only the form was open."]),
      c("“I don’t want to share it”", "read", "“That’s fine. Read it to me,” says Priya.")
    ),
    saw: n(
      "Priya looks away. “I can see your messages,” she says. “You may want to stop.”",
      c("Press “Stop sharing”", "form", "You close the messages. Then you try again."),
      c("“Don’t read them!”", "form", "“I didn’t,” she says. She waits until you’re ready.")
    ),
    form: n(
      "“May I take control and fill it in for you?” asks Priya.",
      c("“No. Tell me where to click”", "me", "“Top left. The blue button,” she says."),
      c("“Yes, but only this page”", "control", "The mouse moves by itself. You watch."),
      c("“What will you do?”", "control", "“Only this box, and this one,” she says.")
    ),
    control: n(
      "The form wants your bank number.",
      c("“Stop. I’ll type that myself”", "me", "“Good,” says Priya. She lets go of the mouse."),
      c("Stop sharing, then type it", "me", "Nobody sees the number.")
    ),
    read: n(
      "You read the first question to her.",
      c("Do it all by reading aloud", "aloud", "It takes half an hour."),
      c("Send her a picture of the page", "picture", "You check the picture first. Only the form is on it.")
    ),
    me: end("The form is done. You decided what she saw, and when it stopped."),
    aloud: end("It was slow, and it worked. Your screen stayed yours."),
    picture: end("She writes back what goes in each box. Easy.")
  });

  add("ms-popup", "“Your computer has a virus!”", "library", ["Player"], "Library computer · A red box fills the screen.", {
    start: n(
      "It beeps. “DANGER! Call 555-0144 now or lose everything!” You can’t close it.",
      c("Take my hands off, and breathe", "stop", "It’s only a picture on a screen."),
      c("Call the number", "called", "“Hello, this is computer support,” says a man.", [
        "stop",
        "The line is busy. You look at the box again."
      ]),
      c("Ask the librarian", "lib", "“Oh, that one again,” she says.")
    ),
    called: n(
      "“I can fix it,” he says. “Let me into your computer. It costs $199.”",
      c("Hang up", "stop", "It’s quiet. Nothing bad happens."),
      c("“I’ll ask someone here first”", "lib", "“No! There’s no time!” he shouts. You hang up."),
      c("Read him my card number", "paid", "He says thank you very fast.")
    ),
    paid: n(
      "The box is still there. Something is wrong.",
      c("Call my bank right now", "bank", "“You called fast. We stopped it,” says the bank."),
      c("Tell the librarian", "bank", "She helps you find your bank’s number. You call together.")
    ),
    stop: n(
      "Real warnings never ask you to call a number.",
      c("Close the whole browser", "closed", "The box is gone. So is the beeping."),
      c("Turn the computer off and on", "closed", "It starts up, and it’s fine."),
      c("Show the librarian", "lib", "“Good that you didn’t call,” she says.")
    ),
    lib: n(
      "She presses three keys. The box is gone.",
      c("Ask her to show me how", "learned", "You write the keys on a card."),
      c("“Is my computer at home okay?”", "learned", "“If you see this there, close it and don’t call,” she says.")
    ),
    closed: end("There was no virus. The box was the trick."),
    learned: end("Now you can do it yourself. You show Omar, too."),
    bank: end("You get a new card in the mail. The trick works on many people. You told someone fast, and that helped.")
  });

  add("ms-group", "The group chat won’t stop", "home", ["Player"], "“Bowling Buddies” · 86 new messages.", {
    start: n(
      "Your phone buzzes and buzzes. It’s eleven at night.",
      c("Turn off the sound for this group", "quiet", "It’s quiet. The messages still come in."),
      c("Write “STOP!!!”", "stopmsg", "It’s quiet. Then someone writes, “Are you okay?”"),
      c("Leave the group", "leftgroup", "It says “You left.” Everyone can see it.", ["quiet", "It asks, “Mute instead?” You try that."])
    ),
    stopmsg: n(
      "They didn’t mean to bother you.",
      c("“I’m trying to sleep. Good night!”", "quiet", "Nine people send a moon."),
      c("“Could we stop at ten?”", "rule", "“Good idea,” writes Lena.")
    ),
    leftgroup: n(
      "The next day, Lena asks, “Are you mad at us?”",
      c("“No. It was too many messages”", "rule", "“Same here!” says Lena."),
      c("“I like you. I don’t like group chats”", "one", "“Then I’ll just call you,” says Lena.")
    ),
    quiet: at(
      "home",
      "The next morning",
      n(
        "Somewhere in 112 messages is the time for bowling.",
        c("Ask Lena: “What time is it?”", "one", "“Saturday at two,” she writes. That was easy."),
        c("Scroll until I find it", "found", "It takes ten minutes. Saturday at two."),
        c("Write: “Can someone pin the time?”", "rule", "Now it stays on top.")
      )
    ),
    rule: end("The group has two rules now: quiet after ten, and the plan stays on top."),
    one: end("Lena tells you what you need to know. You don’t have to read it all."),
    found: end("You didn’t miss it. You can keep the sound off all week.")
  });

  add("ms-update", "Everything moved!", "home", ["Player"], "Monday · Your phone changed in the night.", {
    start: n(
      "The buttons look different. You can’t find your messages. You feel hot and angry.",
      c("Put it down for ten minutes", "calm", "You drink some water. It’s only a phone."),
      c("Press everything", "worse", "Now the letters are tiny, too.", ["calm", "You find the messages. They have a new picture."]),
      c("Search for the word “messages”", "search", "There they are.")
    ),
    worse: n(
      "The letters are too small to read.",
      c("Ask someone to help me", "helper", "“Mine changed, too,” says Omar."),
      c("Turn it off and on", "calm", "The letters are still small, but you feel calmer.")
    ),
    calm: n(
      "What do you need first?",
      c("My messages and my phone calls", "search", "You look for just those two."),
      c("Big letters again", "size", "Settings, then “Accessibility.”"),
      c("Someone to show me", "helper", "“Let’s do it together,” says Omar.")
    ),
    search: n(
      "You found them. You don’t want to search every day.",
      c("Put them on the first page", "first", "You hold the picture and pull it over."),
      c("Ask for that at the phone shop", "shop", "“That takes one minute,” says the woman.")
    ),
    size: n(
      "There it is: “Text size.”",
      c("Make it bigger, one step at a time", "first", "Three steps. Now it’s good."),
      c("Turn on bold letters, too", "first", "That’s even better than before.")
    ),
    helper: n(
      "Omar holds out his hand for your phone.",
      c("“Show me. Let me press it”", "learned", "He points. You press."),
      c("“Okay, you do it”", "did", "He does it very fast. You didn’t see how.")
    ),
    first: end("The phone works for you again. New isn’t always better, but you can move things."),
    shop: end("She also shows you how to say “not now” to the next update for a day or two."),
    learned: end("You know where it is now. Next time it changes, you can help Omar."),
    did: end("It works. If you want to learn it, ask him to go slowly next time.")
  });

  add("ms-talker", "My talk app won’t open", "cafe", ["Mei"], "Café counter · Your talk app is stuck on a white page.", {
    start: n(
      "You talk with an app on your tablet. It’s stuck. Mei says, “What can I get you?”",
      c("Hold up one finger: wait", "wait", "“Take your time,” says Mei.", ["next", "Mei nods. She helps the next person first."]),
      c("Point at the menu on the wall", "point", "“The soup? Or the sandwich?” asks Mei."),
      c("Take out my paper card", "card", "It has twelve pictures on it. You keep it in your wallet.")
    ),
    wait: n(
      "You turn the tablet off and on. It takes a minute.",
      c("Wait for it", "back", "The app opens. All your words are there."),
      c("Use my paper card in the meantime", "card", "You put it on the counter.")
    ),
    next: n(
      "A man orders. You’re still at the front. The tablet is black.",
      c("Point at the menu when he’s done", "point", "“The soup? Or the sandwich?” asks Mei."),
      c("Use my hands: drink, hot", "card", "“Hot tea?” asks Mei. You nod.")
    ),
    point: n(
      "She’s not sure which one you mean.",
      c("Nod for yes, shake my head for no", "yes", "“Soup?” No. “Sandwich?” Yes."),
      c("Ask for a pen with my hand", "pen", "She gives you a pen and a napkin.")
    ),
    card: n(
      "Mei looks at your card. “Tea, and a sandwich?”",
      c("Nod", "yes", "“Coming right up,” says Mei."),
      c("Point to “something else”", "pen", "“What else?” she asks. She gives you a pen.")
    ),
    pen: n(
      "You have a napkin and a pen.",
      c("Draw a bowl with steam", "drew", "“Soup!” says Mei. “Nice drawing.”"),
      c("Write the first letter", "drew", "You write S. “Soup?” asks Mei. Yes!")
    ),
    back: end("You order with your own voice. The rest of the day, it works fine."),
    yes: end("You get your lunch. You had more than one way to say it."),
    drew: end("She keeps your drawing next to the register. It says “Today’s soup” now.")
  });
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesMessages;
