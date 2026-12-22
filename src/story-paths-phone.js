/**
 * story-paths-phone.js — More ways the pretend calls, video calls, texts, posts and longer conversations can go (roadmap items
 * 216–226). phone-sims.js and convo.js add them with story-paths.js. story-paths-life.js explains the keys.
 */
const storyPathsPhone = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or } : {}) });
  /** What someone says, and the answers. `t` is a person, `n` is what happens. */
  const t = (speaker, text, choices, cue = "Your turn") => ({ speaker, text, cue, choices });
  const n = (text, choices, cue = "What now?") => t("Narrator", text, choices, cue);
  const end = text => ({ speaker: "Narrator", text, cue: "Call over", end: true });
  const or = (next, feedback) => ({ next, feedback });
  const sims = {
    "call-reminder": {
      "a.0": [or("moved", "“Oh, wait. Dr. Lee is out on Thursday. Can we move it?”")],
      moved: t("Priya", "We have Wednesday at 8 in the morning, or next Monday at 3.", [
        c("Monday at 3, please", "monday", "“Monday at 3. Thank you for being so nice about it.”"),
        c("Is there anything else? Those don’t work for me", "friday", "“Friday at 10?” That works."),
        c("Can you send me both? I need to check my rides", "later", "“Sure, I’ll text you.”")
      ]),
      monday: end("Your new time is Monday at 3. You cross out Thursday and write it down."),
      friday: n("It’s Friday, 9:30. Your ride hasn’t come.", [
        c("Call the office now", "lateok", "“Thanks for telling us! We’ll fit you in at 10:30.”"),
        c("Wait and hope", "missed", "At 10:20 you’re still waiting. The office calls you.")
      ]),
      lateok: end("You got there at 10:25. A call before you’re late gives them time to help."),
      missed: end("They give you a new time on Tuesday. Next time, call as soon as you know that you’ll be late.")
    },
    "call-interview": {
      "a.1": [or("busytone", "“I have a meeting in ten minutes. Can we talk now, just for two?”")],
      busytone: t("Pat", "It won’t take long. Are you somewhere quiet?", [
        c("Yes. Go ahead", "good", "“Great! Can you come in for an interview Monday?”"),
        c("No, I’m on the bus. Can you send me an email?", "email", "“Sure. I’ll do it right now.”")
      ]),
      email: end("The email has the day, the time and the address. That’s easier than writing it down on a bus."),
      monday: n("On Sunday night, you can’t find what you wrote down. Was it 11, or 1?", [
        c("Look at the calls on my phone and call Pat in the morning", "checked", "“11 o’clock! See you soon,” says Pat."),
        c("Go at 11 to be safe", "checked", "It was 11. Being early is better than being late."),
        c("Go at 1", "toolate", "Pat waited for you at 11.")
      ]),
      checked: end("You’re there at 10:50. Pat says, “Nice and early!”"),
      toolate: end("Pat gives you another time on Wednesday. You put it in your phone while Pat is still there.")
    },
    "call-wrong": {
      "a.0": [or("again", "“Sorry!” Two minutes later, your phone rings. “Marcus?”")],
      again: t("Omar", "Is this 555-0142? I’m sure this is the number he gave me.", [
        c("It’s my number now. I’m not Marcus", "wrong", "“Oh! He must have a new one. Sorry!”"),
        c("Tell him my name and where I live", "toomuch", "“Uh… okay. I only want Marcus.”"),
        c("Stop calling me!", "hang", "“Okay, okay!” Click.")
      ]),
      toomuch: end("Omar was nice, but you don’t know him. “Wrong number” is all he needs to know.")
    },
    "call-scam": {
      "a.0": [or("callsback", "Your phone rings again. Now it says “YOUR BANK” on the screen.")],
      callsback: t("Ray", "Why did you hang up? This is your real bank. Look at your screen!", [
        c("Hang up and call the number on my card", "checkbank", "“We didn’t call you,” says the bank. “Good that you checked.”"),
        c("Tell someone I trust", "tell", "“They can fake the name on the screen,” she says."),
        c("Say “I’m sorry” and give the number", "give", "The voice gets friendly. That feels wrong.")
      ]),
      checkbank: end("A scammer can put any name on your screen. Hang up, call the number on your card, and tell someone you trust.")
    },
    "call-make": {
      "make.0": [or("gone", "“Oh, someone just took that one. I’m sorry.”")],
      gone: t("Mei", "I have Tuesday at 9, or I can call you if someone cancels.", [
        c("Tuesday at 9 is okay", "tue", "“You’re all set. Can I have your name?”"),
        c("Please call me if someone cancels", "list", "“You’re first on my list.”"),
        c("What about next week?", "later", "“How about Friday at 4?”")
      ]),
      tue: end("Tuesday at 9. You set two alarms, because it’s early."),
      list: end("Mei calls the next day. “Thursday at 3 is open again!” Asking about a list was a good idea.")
    },
    "call-voicemail": {
      "good.0": [or("nocallback", "Message saved. Two days go by. Pat doesn’t call back.")],
      nocallback: n("You still need an answer.", [
        c("Call again and leave a short message", "answered", "This time Pat picks up. “I’m so sorry! It’s been a busy week.”"),
        c("Send an email, too", "answered", "Pat writes back in ten minutes."),
        c("Think Pat is mad at me", "notmad", "You worry about it all evening.")
      ]),
      answered: end("People get busy. Two tries, two days apart, is polite."),
      notmad: end("You see Pat at the store. “I lost my phone!” says Pat. It wasn’t about you at all.")
    },
    "call-listen": {
      "note.0": [or("changed", "Nia writes back, “It’s at 2 now, because of the rain!”")],
      changed: n("Your calendar still says noon.", [
        c("Change it to 2 right away", "text", "Now it’s right. You bring a rain hat."),
        c("Remember it", "wronghour", "You’re sure that you’ll remember.")
      ]),
      wronghour: end(
        "You get there at noon, and nobody is there. You help Nia set up, and that’s fun, too. Next time, you’ll write it down."
      )
    },
    "video-team": {
      "hand.0": [or("silence", "You share it. Nobody says anything. Everyone just looks at you.")],
      silence: t("Pat", "Sorry, my screen froze! Can you say that again?", [
        c("Say it again", "share", "“That’s great! Thank you,” Pat says."),
        c("Type it in the chat", "chat", "Pat reads it out loud."),
        c("Say “Never mind”", "nevermind", "“No, I want to hear it!” says Alex.")
      ]),
      nevermind: end(
        "You type it to Alex after the meeting, and Alex tells Pat. When people are quiet on a call, it’s often the internet."
      ),
      "hand+": c("Say “I’d like to pass today”", "pass", "“No problem,” says Pat.")
    },
    "video-telehealth": {
      "hear.0": [or("notalone", "“I see. Is there someone else in the room with you?”")],
      notalone: t("Priya", "You can have someone with you, or we can talk with just us two. What would you like?", [
        c("I want my support person to stay", "show", "“Great. Hello, both of you!”"),
        c("Just us, please", "private", "Your support person closes the door. Now you can say anything."),
        c("Can they come back at the end?", "private", "“Of course,” says Priya.")
      ]),
      private: end("You told Priya something you’d only tell a doctor. You can always ask for that.")
    },
    "video-family": {
      "wave.0": [or("messy", "“Oh my! Look at all those boxes!” says Gus.")],
      messy: t("Rosa", "Are you okay, honey? That’s a big mess.", [
        c("I’m still unpacking. It’s going fine!", "tour", "“Then we’ll come and help on Sunday!” says Rosa."),
        c("I don’t want to talk about the mess", "okoff", "“Fair enough,” laughs Gus. “How’s work?”"),
        c("Actually, I need some help", "helpsunday", "“We’ll bring lunch and tape,” says Rosa.")
      ]),
      helpsunday: end("On Sunday, three people unpack ten boxes. You asked, and they came.")
    },
    "text-coworker": {
      "a.0": [or("please", "“Please 😢 it’s my mom’s birthday”")],
      please: t("Alex", "Nobody else can do it 🙏🙏", [
        c("I really can’t. Have you asked Lena?", "no", "“No! I’ll ask her now, thanks!”"),
        c("I can do half: 9 to 1", "half", "“That’s perfect!! Thank you!!”"),
        c("Okay, fine", "tiredsat", "You had plans. Now you don’t.")
      ]),
      half: end("You worked four hours, and Alex got to the party. A deal in the middle can work."),
      tiredsat: end("You did a kind thing, and you missed your own plans. Next time, you can say no the first time and mean it."),
      "check.0": [or("nochange", "On Saturday, you both show up. Alex forgot to tell Pat!")],
      nochange: n("Pat looks at the two of you. “Who’s working today?”", [
        c("Say “I am. We traded, and we forgot to tell you”", "yes", "“Okay! Please text me next time,” says Pat."),
        c("Go home and let Alex work", "gohome2", "Alex looks sad. It’s the birthday.")
      ]),
      gohome2: end("Alex works, and you both feel bad. When you trade, one of you has to tell the supervisor.")
    },
    "text-group": {
      "a.0": [or("noone", "An hour goes by. Nobody else answers.")],
      noone: t("Andre", "Hello?? 😅 only 2 people?", [
        c("Text “2 is still a game! 🎲”", "two", "“Haha true. See you Thursday!”"),
        c("Ask Mei and Lena in the group", "in", "“Oops, missed this! I’m in!” writes Mei. “Me too!” writes Lena."),
        c("Text “Then I don’t want to”", "off2", "Andre writes, “Oh. Okay.”")
      ]),
      two: end("You and Andre play until ten. Mei comes late with cake. Small plans can be good plans."),
      off2: end("You feel a bit bad. You write, “How about next week with everyone?” Andre sends a heart.")
    },
    "text-scam-prize": {
      "a.0": [or("friendsent", "Then the same text comes again. This time it’s from Nia’s number!")],
      friendsent: n("It’s from a friend, but it has the same strange link.", [
        c("Call Nia and ask", "safe", "“I didn’t send that! Someone got into my phone,” says Nia. You both tell someone."),
        c("Show it to someone I trust", "tell", "“Even a friend’s number can be used by a scammer,” they say."),
        c("Tap it. It’s from Nia", "tap", "A page asks for your bank card.")
      ])
    },
    "text-scam-package": {
      "a.0": [or("real", "You are expecting a package! From your sister.")],
      real: n("It could be real. The link still looks strange.", [
        c("Look it up on the post office’s own website", "realsite", "It says: “Arrives tomorrow.” No money needed."),
        c("Ask my sister", "tell", "“It’s fine! I already paid for it,” she says. So the text is a scam."),
        c("Pay the $1.99. It’s so little", "pay", "They ask for your card.")
      ]),
      realsite: end("You can check without the link. Tell someone you trust about the text, and don’t tap links in it.")
    },
    "social-post": {
      "a.0": [or("friendshares", "Lots of hearts! Then Lena shares it with everyone.")],
      friendshares: n("Now strangers can see your picture.", [
        c("Ask Lena to take it down", "friends2", "“Oh! Sorry, I didn’t think,” writes Lena. It’s gone."),
        c("Turn off “Others can share”", "friends2", "You find it in the settings. Now nobody can share it."),
        c("Leave it. It’s only my hair", "fine2", "A stranger writes, “Cool cut!”")
      ]),
      fine2: end("You decided it was okay this time. You can change your mind and take it down at any time.")
    },
    "social-mean": {
      "a.0": [or("friendsees", "He’s gone. But now three friends are asking, “What happened??”")],
      friendsees: n("You don’t want to talk about it with everybody.", [
        c("Tell one friend I trust", "tell", "“Want me to come over?” writes Mei."),
        c("Post “I’m okay. Please don’t ask”", "off", "They send hearts and leave it there."),
        c("Tell all of them the whole story", "tiredtell", "You type it three times. It hurts three times.")
      ]),
      tiredtell: end("You’re tired. Next time, you can tell one person and rest. You stayed safe, and that’s what counts.")
    },
    "social-stranger": {
      "a.0": [or("knowsnia", "Then he writes, “I’m a friend of Nia’s! She told me about you.”")],
      knowsnia: n("He knows Nia’s name. That doesn’t mean he knows Nia.", [
        c("Ask Nia", "decline", "“Omar who?” says Nia. She doesn’t know him."),
        c("Accept, because Nia knows him", "accept", "He messages you right away."),
        c("Block him", "block", "He can’t contact you.")
      ])
    },
    "social-photo-others": {
      "ask.0": [or("lenasad", "Then Lena writes, “So you cut me out? 😢”")],
      lenasad: n("She said no to the picture. Now she feels left out.", [
        c(
          "Write “You said no, so I took you out. Want to pick one?”",
          "together",
          "She laughs and sends you a better one of all three of you."
        ),
        c("Take it down, too", "none", "You keep them all on your phone."),
        c("Write “You can’t have it both ways!”", "sorry", "She’s quiet. You write, “Sorry. That was mean.” “It’s okay,” she writes.")
      ]),
      together: end("All three of you like the new one. Asking two times was worth it.")
    },
    "social-scroll": {
      "a.0": [or("buzz", "Then the phone buzzes. And buzzes again.")],
      buzz: n("You were almost asleep.", [
        c("Turn on bedtime mode", "bed", "The phone goes quiet until seven."),
        c("Put it in the kitchen", "kitchen", "Now you’d have to get up to look at it."),
        c("Just one quick look", "keep", "Another hour goes by.")
      ]),
      kitchen: end("You sleep until your alarm. It’s in the kitchen, too, so you have to get up. Two for one!")
    }
  };
  const talks = {
    "cv-lunch": {
      "c.0": [or("lost", "“They lost. I don’t want to talk about it,” says Alex.")],
      lost: t("Alex", "Sorry. I’m in a bad mood today.", [
        c("That’s okay. Do you want some of my cookies?", "d", "Alex takes one. “Thanks. …It was so close.”"),
        c("Want to just eat? No talking?", "quiet", "Alex nods. “That’d be nice.”")
      ])
    },
    "cv-neighbor": {
      "d.0": [or("notsat", "“Oh, I can’t this weekend. Next one?”")],
      notsat: t("Nia", "I work most Saturdays. Sundays are good.", [
        c("Sunday is good for me, too", "e", "“It’s a plan!”"),
        c("Just knock when you’re home", "e", "“I will!”")
      ])
    },
    "cv-new-friend": {
      "b.0": [or("hates", "“I don’t really like games,” says Andre. “My sister made me come.”")],
      hates: t("Andre", "Is there anything else to do here?", [
        c("We could get a snack and talk", "c", "“Now you’re talking,” says Andre."),
        c("There’s an art room. Want to see it?", "c", "“Yes! I like to draw.”"),
        c("Then why are you here?", "quiet", "Andre looks at the door.")
      ])
    },
    "cv-family-call": {
      "c.0": [or("bringfriend", "“Five o’clock. And your cousin’s coming, too.” You and your cousin had a fight.")],
      bringfriend: t("Rosa", "You went quiet. Is that okay with you?", [
        c("I’m still mad at him. Can I sit next to you?", "d", "“Always,” says Rosa."),
        c("Then I’d rather come another day", "no", "“I understand, sweetheart. Come on Tuesday.”"),
        c("It’s okay. I’ll talk to him", "d", "“That’s big of you,” says Rosa.")
      ])
    },
    "cv-bus": {
      "a.0": [or("grumpy", "“I hate the cold. I hate this bus,” says Kwame.")],
      grumpy: t("Kwame", "Sorry. Long night at work.", [
        c("I hope you can rest today", "b", "Kwame’s face gets softer. “Me too. Thanks.”"),
        c("Nod and look out the window", "quiet", "He closes his eyes. You both ride in peace.")
      ])
    },
    "cv-clerk": {
      "a.0": [or("newclerk", "“Um. It’s my first day,” says Casey. “I have no idea!”")],
      newclerk: t("Casey", "Can you help me look? I’m so sorry.", [
        c("Sure. Let’s read the signs together", "b", "“Aisle 6! Thank you,” says Casey."),
        c("No problem. I’ll ask someone else", "b", "A man by the bread says, “Aisle 6.” Casey writes it down."),
        c("You should know that!", "late", "Casey’s eyes get wet. Everyone has a first day.")
      ])
    }
  };
  return Object.freeze({ sims, talks });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsPhone;
