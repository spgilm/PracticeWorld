/**
 * story-paths-life.js — More ways the short stories about people, home and town can go (roadmap items 216–230).
 * story-paths.js adds them to the stories in job-community.js. Each entry changes one story:
 *   "step": a new or replaced step          "step+": one more choice at that step
 *   "step.0": [or(…)] other ways choice 0 can go, or {…} to give that choice a fact or a face
 *   "step": null    the step is gone
 *   "step~": {…} words that remember, a later time, another place or other people
 */
const storyPathsLife = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const has = (fact, text) => ({ has: fact, text });
  const me = ["Player"];
  return Object.freeze({
    /* ── People ── */
    "skill-scam": {
      "start+": c("Reply and ask who it is", "reply", "“This is the prize office. Hurry! You have ten minutes.”"),
      reply: n("Now they say the money goes away in ten minutes.", [
        c("Put the phone down and show Taylor", "block", "“When someone rushes you, stop,” says Taylor. “It’s a scam.”"),
        c("Send my name and address", "letter", "They don’t have your card, but they know who you are.")
      ]),
      "block.0": [or("again", "The next day, a new number sends the same message.")],
      again: n("A new number, the same trick.", [
        c("Block that one, too", "done", "It takes two taps now that you know how."),
        c("Ask Taylor to help me stop these", "filter", "Taylor turns on the spam filter with you.")
      ]),
      letter: n(
        "A letter comes. “Last chance! Pay $50 to get your prize.”",
        [
          c("Throw it away and tell Taylor", "deleted", "“Good. You can’t win a prize you never signed up for,” says Taylor."),
          c("Call the number on the letter", "help", "They ask for your bank card. You hang up and call your bank.")
        ],
        { time: "A week later" }
      ),
      help: n("The bank asks, “Did you give them anything else?”", [
        c("Tell them everything I sent", "saved", "They write it all down and watch your account."),
        c("Say “No,” because I feel ashamed", "hidden", "You don’t tell them that you sent your PIN, too.")
      ]),
      saved: end("Acting fast protected your money. Next time, check with someone before replying."),
      hidden: end("Forty dollars is gone. You call the bank again and tell them all of it. It isn’t your fault.", {
        time: "Two days later"
      }),
      filter: end("Now most of these messages never reach you.")
    },
    "skill-stranger": {
      "start.0": [or("noid", "“I left it in my truck,” they say. “Just open the door.”")],
      "start+": c("Don’t answer the door", "gone", "They knock three more times. Then it’s quiet."),
      noid: n("They sound annoyed. “It will only take a minute!”", [
        c("Say “No. Come back with your ID”", "back", "You hear them walk away."),
        c("Call the front desk", "done", "“Nobody is working on the water today,” says the desk. “Keep your door closed.”"),
        c("Open the door a little", "fix", "They push the door and walk in. You feel unsafe.")
      ]),
      back: n(
        "They’re back, with an ID and a paper from the office.",
        [
          c("Call the desk to be sure", "real", "“Yes, that’s Ray’s helper. He’s okay,” says the desk."),
          c("Say “Not today. I have nobody with me”", "later", "“No problem. When is good?” they ask.")
        ],
        { time: "Ten minutes later" }
      ),
      gone: n("You wonder who it was.", [
        c("Call the front desk and tell them", "done", "“Thanks. We didn’t send anyone,” says the desk. They look at the camera."),
        c("Look outside to see if they left a note", "real", "There is a note from the office. It was about your water.")
      ]),
      real: end("It was real this time. You were right to check first, and nobody was upset.")
    },
    "skill-space": {
      "start.0": [or("sulk", "Alex looks hurt. “It’s only a hug.”")],
      sulk: n("Alex thinks you don’t like them.", [
        c("Say “I like you. I just don’t like hugs”", "later", "“Oh! Okay. High five?” says Alex."),
        c("Say “It’s still no”", "later", "Alex nods slowly. “Okay. I hear you.”"),
        c("Hug, so Alex isn’t sad", "fix", "Alex is happy. You feel bad all afternoon.")
      ]),
      "later.0": [or("jokes", "“You’re so sensitive!” says Alex, and laughs.")],
      jokes: n("You said it two times now.", [
        c("Say “I’m serious. Please stop”", "done", "Alex stops laughing. “I’m sorry. I didn’t get it. Now I do.”"),
        c("Tell my supervisor", "told", "Your supervisor talks with Alex that day.")
      ]),
      help: n(
        "A new coworker holds her arms out for a hug.",
        [
          c("Hold up my hand for a high five", "new", "She laughs and hits your hand. Easy."),
          c("Step back and say “No hugs, thanks”", "new", "“No problem!” she says.")
        ],
        { time: "The next week", with: ["Nia"] }
      ),
      new: end("You can say no to touch at any time, even with friends and coworkers. It gets easier each time.")
    },
    "skill-library-card": {
      "start.0": [or("old", "Pat looks closely. “This letter is from two years ago. I need a newer one.”")],
      old: n("You don’t have another letter with you.", [
        c("Ask what else I can use", "other", "“You can show me your bank app,” says Pat. Your address is in it."),
        c("Ask someone at home to send a picture", "pin", "Sam sends a picture of a bill. “That works,” says Pat.")
      ]),
      done: n(
        "You see a sign: “New! Free passes to the museum with your card.”",
        [
          c("Ask Pat how it works", "pass", "“You can take four people for free,” says Pat."),
          c("Borrow a movie and go home", "movie", "You pick a funny one."),
          c("Try the computer", "locked", "It asks for your card number and PIN. You forgot your PIN already.")
        ],
        { with: ["Pat"] }
      ),
      locked: n("You tried three times. Now the screen is locked.", [
        c("Tell Pat I forgot my PIN", "newpin", "“It happens every day,” says Pat. You make a new one."),
        c("Give up on the computer", "movie", "You look at the movies instead. You can ask about it next time.")
      ]),
      pass: end("On Sunday you and three friends see the dinosaurs for free.", { time: "On Sunday" }),
      movie: end("You have a library card. You can borrow books, movies and use the computers."),
      newpin: end("You keep the new PIN on a paper at home, not in your wallet with the card.")
    },
    "skill-online-friend": {
      "start+": c("Say I need to think about it", "wait", "“There’s no time!” they write. “Please, please.”"),
      wait: n("Six more messages come in two minutes.", [
        c("Turn the phone over and call Jordan", "no", "“Let’s look at it together,” says Jordan."),
        c("Send $20 to help a little", "fix", "“Thank you! But I need $180 more,” they write.")
      ]),
      "no.1": [or("call", "“Okay,” they write. “Let’s do a video call tonight.”")],
      call: n(
        "They keep the camera off. “It’s broken,” says the voice.",
        [
          c("Say “Then no money, and no more chat”", "block", "They hang up fast."),
          c(
            "Ask them something only my friend would know",
            "block",
            "They don’t know the name of your cat. You talked about it all month."
          ),
          c("Feel sorry for them and send it", "fix", "The voice says thank you. Then the chat goes quiet.")
        ],
        { time: "That evening" }
      ),
      told: n(
        "You feel sad. You liked talking to them every night.",
        [
          c("Tell Jordan that I miss them", "sad", "“That part was real for you,” says Jordan. “Want to eat dinner with me?”"),
          c("Look for a new group to join", "group", "You find a game night at the community center.")
        ],
        { time: "A week later" }
      ),
      sad: end("It’s not your fault. You lost money and someone you liked. Both can hurt."),
      group: end("The people at game night know your real name, and you know theirs.")
    },
    /* ── Apartment life ── */
    "skill-loud-neighbor": {
      "start.0": [or("rude", "Lena opens the door. “It’s my birthday! Go to bed!” She shuts it.")],
      "start+": c("Put in earplugs", "ears", "It helps a little. You can still feel the beat."),
      rude: n("It’s 11:30 now, and you have to work at 8.", [
        c("Put in earplugs and call the office tomorrow", "office", "You sleep some. In the morning, the office writes it down."),
        c("Bang on her door", "bang", "Nobody comes. The music gets louder."),
        c("Send a kind text: “Happy birthday! I work early”", "again", "Five minutes later, the music stops.")
      ]),
      ears: n(
        "You slept badly. You see Lena in the hall.",
        [
          c("Tell her the music kept me up", "knock", "“Oh no! Knock next time,” says Lena."),
          c("Say nothing", "grudge", "You look at the floor. Lena says good morning.")
        ],
        { time: "The next morning", at: "hallway" }
      ),
      grudge: n(
        "Two weeks go by. You’re tired and mad every Friday.",
        [
          c("Write her a note: “Can we talk about Fridays?”", "deal", "Lena knocks the same day. “I didn’t know! Let’s fix it.”"),
          c("Go to the office", "office", "“You could have come sooner,” says Ray. “I’ll talk to her.”")
        ],
        { time: "Two weeks later" }
      ),
      deal: end("Lena uses headphones after 10. On her birthday, she tells you first, and you go to the party.")
    },
    "skill-call-maintenance": {
      "start.0": [or("voicemail", "Nobody answers. A voice says, “Leave a message after the beep.”")],
      voicemail: n("Beep. You have one minute.", [
        c("Say my name, apartment and the problem, slowly", "clear", "They call you back in an hour."),
        c("Hang up. I don’t like talking to machines", "vague", "Nobody knows that you called."),
        c("Hang up, write it down, then call again", "clear", "You read it from your paper. That’s much easier.")
      ]),
      no: n(
        "It’s the next morning. Nobody came, and it’s 11 o’clock.",
        [
          c("Call and ask what time they’re coming", "today", "“Sorry! We’re running late. We’ll be there at 1.”", {
            or: [or("friday", "“We don’t have the part,” they say. “It will be Friday.”")]
          }),
          c("Wait all day", "waited", "You stay home and miss your bowling group.")
        ],
        { time: "The next morning" }
      ),
      friday: n("It’s Tuesday. That’s three more days with the water running.", [
        c("Ask how to turn off the water until then", "off", "They tell you about the small handle behind the toilet."),
        c("Say “That’s too long. Who else can help?”", "today", "They call another plumber. He comes at 4."),
        c("Say okay", "bill", "The water runs, day and night.")
      ]),
      today: end("Ray fixes it in ten minutes. One more call got it done."),
      waited: end("They came at 5. Next time, you can ask for a time, or ask them to call before they come.", { time: "At 5 o’clock" }),
      off: end("Now you know how to stop the water. You turn it on only when you need it."),
      bill: end("The water bill is $30 more than last month. You show it to Ray, and he takes it off.", { time: "A month later" })
    },
    "skill-rent-day": {
      "start.1": { feedback: "The days go by. On the 6th there’s a late fee." },
      "start+": c("Check how much money I have first", "check", "You have $40 less than you need. You bought shoes this week."),
      check: n("It’s the 1st. You get paid on the 5th.", [
        c("Tell Ray today that I’ll pay on the 5th", "grace", "“Thanks for telling me. The 5th is fine,” says Ray.", {
          or: [or("part", "“Pay what you have now, and the rest on the 5th,” says Ray.")]
        }),
        c("Wait and don’t tell anyone", "wait", "On the 6th there’s a late fee, and a letter."),
        c("Ask to take the shoes back", "back", "The store gives you your money. You have enough.")
      ]),
      part: n("You pay part of it. Ray says, “Do you want a receipt?”", [
        c("Say yes, and write down what I still owe", "grace", "You put it on the fridge: $40, by the 5th."),
        c("Say “No, that’s okay”", "mixup", "On the 5th, you and Ray don’t agree on what is left.")
      ]),
      mixup: end("Ray’s book is right, but it took an hour to work out. A receipt makes it easy."),
      grace: end("You pay the rest on the 5th. No late fee, because you spoke up early.", { time: "On the 5th" }),
      back: end("Rent first, then shoes. Next month you put the rent away on payday."),
      "wait.0": [or("no", "Ray shakes his head. “You’ll have to ask the main office.”")],
      no: n("The main office is across town.", [
        c("Ask my support person to call with me", "plan", "You call together. They let you pay $25 a week."),
        c("Give up", "ignore", "A second letter comes, with red words on it.")
      ])
    },
    "skill-guests": {
      "ready.0": [or("mei", "Andre turns it down. Mei laughs even louder. “It’s only ten!”")],
      mei: n("Mei isn’t listening.", [
        c("Say “I live here. Please help me out”", "quiet", "“You’re right. Sorry!” whispers Mei."),
        c("Suggest a walk outside", "walk", "You all go for ice cream. You can laugh out there."),
        c("Give up and laugh, too", "loud", "A neighbor knocks on the door.")
      ]),
      loud: n("Your neighbor has a baby. She looks tired.", [
        c("Say sorry and turn it down", "sorry", "“Thank you,” she says. “I like your laugh. Just not at ten!”"),
        c("Say “It’s my apartment”", "letter", "She goes away. You hear the baby crying.")
      ]),
      letter: end("There’s a note from the office about quiet hours. You take your neighbor some cookies and say sorry.", {
        time: "On Monday"
      }),
      sorry: end("Everyone went home happy, and your neighbor still says hello."),
      walk: end("You found a way to keep having fun without waking anyone."),
      help: n(
        "It’s midnight. You’re tired, and Andre is still talking.",
        [
          c("Say “I had fun. I need to sleep now”", "bye", "“Oh! Look at the time,” says Andre. They hug you and go."),
          c("Yawn and hope they see it", "yawn", "Andre starts another story.")
        ],
        { time: "Three hours later" }
      ),
      floor: n("You all eat on the floor. Something spills on the rug.", [
        c("Clean it up together right away", "bye", "Andre gets a towel. The spot comes out."),
        c("Leave it until tomorrow", "stain", "Nobody wants to stop the movie.")
      ]),
      bye: end("A good host can say when it’s time to stop. They’re already planning the next one."),
      yawn: end("They leave at 2 a.m. You love them, and you’re so tired. Next time, use your words.", { time: "The next day" }),
      stain: end("The spot is still there, shaped like a duck. It’s your duck rug now.", { time: "The next day" })
    },
    "skill-roommate": {
      "start.0": [or("busy", "“Not now,” says Sam. The door closes.")],
      "start+": c("Wash them myself again", "again", "It takes ten minutes. This is the third time this week."),
      busy: n("Sam had a bad day at work.", [
        c("Ask “Is after dinner better?”", "plan", "After dinner, Sam says, “Sorry about before. Let’s talk.”"),
        c("Say “You never listen!”", "note", "Sam gets loud. You get loud, too.")
      ]),
      again: n("Now you’re mad at Sam, and Sam doesn’t know.", [
        c("Tell Sam how I feel", "plan", "“I didn’t know you were doing them all!” says Sam."),
        c("Stop washing anything", "pile", "By Friday, there are no clean forks.")
      ]),
      pile: n(
        "There are no clean forks left. Sam laughs. “Are we in a fight?”",
        [
          c("Laugh and wash them together", "plan", "You wash and Sam dries. Then you talk."),
          c("Say “Yes!” and go to my room", "refuse", "You eat cereal with your hands.")
        ],
        { time: "On Friday" }
      ),
      own: n(
        "It works for two weeks. Then there are three plates in the sink.",
        [
          c("Remind Sam in a friendly way", "kept", "“Oops! Doing it now,” says Sam."),
          c("Wash them this time. Sam did the trash for me", "kept", "“Thanks. I owe you one,” says Sam."),
          c("Say “I knew you’d stop”", "sour", "Sam goes quiet. It was only one bad day.")
        ],
        { time: "Two weeks later" }
      ),
      kept: end("A plan doesn’t have to be perfect. You two can fix it when it slips."),
      sour: end("The plates get washed, but it isn’t a nice evening. Tomorrow you can say sorry, and so can Sam.")
    },
    "skill-landlord-rights": {
      "start.0": [or("cantmove", "“9 is the only time I have this week,” texts Ray.")],
      "start+": c("Text “I’m working at 9. Can you come at 4?”", "reply", "“4 is fine,” texts Ray."),
      cantmove: n("You don’t want him there when you’re out.", [
        c("Ask Sam to be home for it", "support", "“Sure, I start late tomorrow,” says Sam."),
        c("Say “Then next week, please”", "nextweek", "“The window can wait,” texts Ray. “Monday?”"),
        c("Say okay, and put my private things away", "myself", "You lock your papers in a drawer before you go.")
      ]),
      myself: n(
        "The window is done. Then Ray opens your closet. “I’ll just have a look.”",
        [
          c("Say “Please only do the window today”", "limit", "Ray closes it. “Sorry. Old habit.”"),
          c("Ask “Is something wrong in there?”", "limit", "“I’m looking for the pipe,” says Ray. “I should have asked first.”"),
          c("Say nothing", "silent", "He looks, and then he leaves. You feel strange about it.")
        ],
        { time: "The next morning at 9" }
      ),
      limit: end("It’s your home. He can fix what he came for, and he can ask about the rest."),
      silent: end("You tell your support person. Together you write to Ray: “Please ask before you open my things.”", {
        time: "Later that day"
      }),
      nextweek: end("You both picked a day. A window can wait. Water on the floor can’t."),
      none: n(
        "You were still in bed. Ray says, “I did text you!”",
        [
          c("Say “Please come back in ten minutes”", "dressed", "“Sure,” says Ray. He waits in the hall."),
          c("Let him in and feel upset", "upset", "He fixes the window. You hide in the bathroom."),
          c(
            "Ask the office about the rules",
            "rules",
            "“He told you the day before, so that’s okay,” they say. “And you can always ask for another time.”"
          )
        ],
        { time: "The next morning at 9" }
      ),
      next: null,
      dressed: end("Ten minutes was all you needed. Next time, you’ll text back the night before."),
      upset: end("Tell Ray how it felt. He says, “I’m sorry. Next time, I’ll wait for your answer.”", { time: "Later that day" })
    },
    "skill-laundromat-pay": {
      "start.0": [or("broken", "The machine buzzes and gives your bill back. It says “Out of order.”")],
      broken: n("No quarters. Your clothes are already in the washer.", [
        c("Ask Lena where I can get change", "change", "“The shop next door,” says Lena. She watches your clothes."),
        c("Ask if I can pay with my card", "card", "“Yes, tap here,” she shows you."),
        c("Take everything home", "home", "Wet bag, dirty clothes, long walk.")
      ]),
      home: end("You try again on Sunday, with a bag of quarters. Now you always keep some in a jar.", { time: "On Sunday" }),
      count: n(
        "The clothes are wet and clean. A dryer costs 25¢ for 8 minutes.",
        [
          c("Put in four quarters", "dry", "That’s 32 minutes. Your shirts come out warm."),
          c("Put in one quarter and check", "damp", "After 8 minutes, they’re still wet. You add more."),
          c("Take them home wet to save money", "hang", "You hang them on chairs and doors.")
        ],
        { time: "Half an hour later" }
      ),
      dry: end("$3.50 for clean, dry clothes. You fold them while they’re warm."),
      damp: end("It took five quarters in the end. Now you know what your clothes need."),
      hang: end("Your room looks like a sock forest. It works, and it’s free. Jeans take two days."),
      cold: n("The screen says it took $2.50 two times.", [
        c("Show Lena", "refund", "Lena looks at the screen. “It does that. Here’s your $2.50.”", {
          or: [or("number", "“I can’t fix cards,” says Lena. “Call the number on the wall.”")]
        }),
        c("Forget about it", "lost", "You shrug. It’s only $2.50.")
      ]),
      number: n("The number is on the wall, next to a long code.", [
        c("Take a picture of the code and call", "refund", "They put the money back on your card in three days."),
        c("Ask my support person to call with me", "refund", "You read the code out loud together.")
      ]),
      refund: end("Card paid, cold wash, and your money back. It was worth asking."),
      lost: end("It’s your choice to let it go. Next week you check the screen before you tap.")
    },
    "skill-laundromat-share": {
      "start.0": [or("nobody", "Fifteen minutes go by. Nobody comes.")],
      "start+": c("Ask Lena who they belong to", "wait", "“Kwame’s. He’s outside,” says Lena. She calls him."),
      nobody: n("You have been waiting for a long time.", [
        c("Put them on the clean folding table", "table", "You move them with care."),
        c("Ask Lena to move them", "table", "Lena puts them in a basket. “That’s my job, too.”"),
        c("Use another dryer", "np", "There’s one free at the back.")
      ]),
      table: n("Kwame comes in and sees his clothes. “Did you touch my stuff?”", [
        c("Say “I waited 15 minutes, so I put them on the table”", "fair", "He looks at the clock. “Oh. That’s fair. Sorry.”"),
        c("Say “It wasn’t me”", "lie", "Lena looks up. She saw you."),
        c("Say “You were late!”", "fault", "He gets loud. Everyone looks.")
      ]),
      fair: end("You told him what you did and why. That was the end of it."),
      lie: end("You feel bad all day. You did nothing wrong, so you could have told the truth."),
      sorry: n("Kwame still has to wash everything again. That’s $2.50.", [
        c("Offer to pay for it", "paid", "“Thanks. That’s decent of you,” says Kwame."),
        c("Help him pick everything up", "paid", "You shake out the shirts together. He nods."),
        c("Leave", "avoid", "You go home fast. You see him again next week.")
      ]),
      paid: end("You made a mistake, and then you made it right. Kwame saves you a dryer the next week."),
      avoid: end("It feels awkward. You say, “I’m sorry about your clothes.” “All good,” says Kwame.", { time: "The next week" })
    },
    "skill-gift-card-scam": {
      "start.0": [or("noanswer", "Omar doesn’t pick up. The message says, “My phone is broken. Hurry!”")],
      "start+": c(
        "Ask a question only Omar can answer",
        "check",
        "You write, “What’s your dog’s name?” There’s no answer. Then Omar calls: “That wasn’t me!”"
      ),
      noanswer: n("You can’t reach Omar, and the message says to hurry.", [
        c("Wait until I can talk to Omar", "check", "He calls back at lunch. “What? I’m fine! That’s not me!”"),
        c("Ask Sam what to do", "check", "“Nobody honest wants gift cards,” says Sam. You wait for Omar to call."),
        c("Go to the store and buy them", "till", "You put four cards on the counter.")
      ]),
      till: n(
        "The cashier asks, “Did someone tell you to buy these?”",
        [
          c("Tell her about the message", "stopped", "“That’s a scam,” she says. “I see it every week.” She puts the cards back."),
          c("Say “It’s for a present”", "buy", "You send the numbers. The money is gone.")
        ],
        { at: "store", with: ["Nia"] }
      ),
      stopped: end("The cashier asked because she cares. You kept your $200, and you told Omar about it."),
      call: n(
        "Omar hears what happened. He wants to give you the money.",
        [
          c("Say “It’s not your fault, and it’s not mine”", "both", "“Those people are thieves,” says Omar. “Let’s warn everyone.”"),
          c("Say nothing to anyone else", "secret", "A week later, Mei gets the same message.")
        ],
        { time: "The next day" }
      ),
      both: end("You both send a message to your friends. Two of them had the same scam that week."),
      secret: end("You tell Mei just in time. When you talk about scams, you keep other people safe.")
    }
  });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsLife;
