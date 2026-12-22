/** story-paths-care.js — More ways the short stories about offices, urgent care, plans with friends, safety, loss and rides can go. See story-paths-life.js for how to read it. */
const storyPathsCare = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const me = ["Player"];
  return Object.freeze({
    /* ── ID office ── */
    "skill-id-number": {
      "start.0": [or("letters", "Your ticket says “B48.” The screen says “C12.”")],
      letters: n("You don’t know what the letters mean.", [
        c("Ask Omar", "take", "“B is for ID cards,” says Omar. “Watch for the B numbers.”"),
        c("Ask someone with a B ticket", "take", "“Me, too! They’re on B31,” she says."),
        c("Wait and hope", "missed", "They call B48, and you’re looking at the wrong line.")
      ]),
      book: n(
        "You look up from your book. The screen says 50. You were 48.",
        [
          c("Go to the window and explain", "yours", "“That’s fine. Come on over,” says Omar.", {
            or: [or("newticket", "“Sorry, you’ll need a new number,” says the worker.")]
          }),
          c("Take a new number", "newticket", "Number 71."),
          c("Go home", "home", "You came all this way on two buses.")
        ],
        { time: "Half an hour later" }
      ),
      missed: n("Your number is gone.", [
        c("Tell Omar what happened", "yours", "“It’s confusing, I know,” he says. He takes you next."),
        c("Take a new number", "newticket", "B71. This time you know which line to watch.")
      ]),
      yours: end("Five minutes later, you’re done. It’s okay to say, “I missed my number.”"),
      newticket: end("It’s another 40 minutes. You put your number on your knee and look up after every page."),
      home: end("At home, you book a time on the computer. Next week, you wait only five minutes.", { time: "The next week" })
    },
    "skill-id-form": {
      "ask.0": [or("mistake", "You write your old address by mistake.")],
      mistake: n("It’s in pen, and you can’t erase it.", [
        c("Ask for a new form", "sign", "“Everyone does that,” says Omar. He gives you a clean one."),
        c("Cross it out and write the new one", "where", "“That’s okay. Put your initials next to it,” says Omar."),
        c("Leave it. It’s almost right", "wrongaddress", "You hand it in.")
      ]),
      wrongaddress: end("Your ID goes to your old home! You call the office, and they send a new one. That takes three weeks.", {
        time: "Two weeks later",
        at: "home",
        with: me
      }),
      support: n("One box asks for your Social Security number. The man next to you is looking at your paper.", [
        c("Cover it with my hand", "private", "You turn your chair a bit. Now only you can see it."),
        c("Ask Omar for a private place", "private", "Omar lets you sit at the side desk."),
        c("Say it out loud so my support person can write it", "loud", "“Shh! Write it down instead,” she whispers.")
      ]),
      private: end("Form done! Some numbers are only for you and the office."),
      loud: end("You only said the first three numbers. Next time, you point to it on your card. Form done!")
    },
    "skill-id-photo": {
      "start.0": [or("messy", "Your hair is sticking up from the hat.")],
      messy: n("You’ll have this picture for five years.", [
        c("Ask for a minute to fix it", "off", "“Take your time,” says Omar. There’s a mirror on the wall."),
        c("Don’t mind and stand on the line", "off", "It’s only hair."),
        c("Put the hat back on", "keep", "“Sorry, no hats,” says Omar.")
      ]),
      smile: n("Omar turns the screen to show you. Your eyes are closed.", [
        c("Ask for another one", "second", "Click! “That’s a good one,” says Omar.", {
          or: [or("last", "“You get one more try,” says Omar. Click! Your eyes are open, but you look surprised.")]
        }),
        c("Say it’s okay", "closed", "Omar prints it.")
      ]),
      second: end("You like this one. You asked, and it took ten seconds."),
      last: end("You laugh when you see it. It’s you, and it works."),
      closed: end("The man at the bank asks, “Are you asleep in this?” You laugh, too. But next time, you’ll ask for another.", {
        time: "A month later",
        at: "bank",
        with: ["Jordan"]
      })
    },
    "skill-id-missing": {
      "ask.0": [or("nophone", "“It has to be on paper today,” says Omar. “The rule is new.”")],
      nophone: n("The library is two streets away. The office closes in an hour.", [
        c("Print it at the library", "printed", "It costs ten cents. You’re back in 25 minutes."),
        c("Ask if they can print it here", "printed", "“Send it to this email,” says Omar. The printer hums."),
        c("Come back tomorrow", "tomorrow", "Omar gives you a checklist.")
      ]),
      printed: end("Your ID is on its way. There was a way to fix it today, and you found it."),
      super: n("You still feel mad. You took a day off work for this.", [
        c("Say “I took a day off for this”", "phonecall", "“Let me see what we can do,” she says. She calls your bank with you."),
        c("Go home", "homeangry", "You slam the door. Then you wish you hadn’t.")
      ]),
      phonecall: end("The bank sends a letter by email in ten minutes. You told her why it mattered, and she helped."),
      homeangry: end("You go back on Friday with everything on the list. Omar says, “Good to see you again.”", { time: "On Friday" })
    },
    /* ── Urgent care ── */
    "skill-uc-checkin": {
      "start.0": [or("quietdesk", "“What’s wrong with you today?” says Nia loudly. Everyone can hear.")],
      quietdesk: n("You don’t want the whole room to know.", [
        c("Say “Can I write it down?”", "say", "“Of course. Sorry,” says Nia. She gives you a paper."),
        c("Hold up my hand and show her", "say", "Nia sees the cut and nods. She asks for your insurance card."),
        c("Say it out loud. I don’t mind", "say", "“I cut my hand.” An old man says, “Ouch!”")
      ]),
      fill: n("While you wait, your bandage turns red. The cut is bleeding more.", [
        c("Go to the desk and show Nia", "now", "“Come with me right now,” says Nia."),
        c("Press on it and wait for my turn", "press", "You press hard. It slows down."),
        c("Say nothing", "press", "A woman next to you sees it. “You need to tell them!” she says. You do.")
      ]),
      now: end("A nurse sees you in one minute. When something gets worse, you don’t have to wait your turn."),
      press: end("When they call you, the nurse says, “Pressing was right. And next time, tell us, too.”")
    },
    "skill-uc-explain": {
      "tell.0": [or("fasttalk", "Priya talks fast. You hear “tetanus,” “ten years” and “allergies.”")],
      fasttalk: n("You didn’t understand most of that.", [
        c("Say “One question at a time, please”", "number", "“Sorry! First: how bad is the pain, 0 to 10?” You say, “About a 4.”"),
        c("Give her my health card", "card", "Priya reads it. “This is great. It’s all here.”"),
        c("Say yes to everything", "yesyes", "“So you’re allergic to that medicine?” she asks. You aren’t.")
      ]),
      yesyes: n("Priya stops writing. “I want to be sure that I have this right.”", [
        c("Say “I said yes because I was confused”", "card", "“Thank you for telling me. Let’s start again, slowly,” says Priya."),
        c("Call my support person", "card", "She answers the questions with you on speaker.")
      ]),
      card: end("Now Priya knows what is true. That’s how she can give you the right medicine."),
      point: n("Priya says, “This needs a shot. Is that okay?”", [
        c("Ask what it’s for", "shot", "“So the cut doesn’t make you sick,” says Priya."),
        c("Say “I need a minute”", "shot", "“Take your time,” says Priya. You breathe. Then you nod."),
        c("Say no", "noshot", "“Okay. It’s your choice. Let me tell you what could happen,” says Priya.")
      ]),
      shot: end("You look at the wall and count to three. It’s done. Your body, your questions, your choice."),
      noshot: end("You listen, and you decide to call your own doctor first. Priya writes down what to tell her.")
    },
    "skill-uc-wait": {
      "start.0": [or("dontknow", "“I really don’t know,” says the desk. “Someone very sick just came in.”")],
      dontknow: n("You’re hungry, and it could be a long time.", [
        c("Ask if I have time to get food", "snack", "“Yes. I’ll text you when it’s close,” says the desk."),
        c("Ask for a quiet place to wait", "breathe", "They let you sit in a small room with the lights low."),
        c("Leave", "leave", "Your hand still hurts.")
      ]),
      snack: end("You eat a sandwich outside. Your phone buzzes just as you finish."),
      back: n(
        "“You left, so you’re at the end of the line again,” says the desk.",
        [
          c("Say okay and sit down", "seen", "It’s quieter now. You wait 30 minutes."),
          c("Ask if tomorrow morning is quicker", "morning", "“Yes. We open at 8, and it’s empty,” they say.")
        ],
        { time: "An hour later" }
      ),
      seen: end("The nurse cleans it and says, “I’m glad you came back.”"),
      morning: end("At 8:05, you’re the first one in. The nurse asks you to come sooner next time if it gets red or hot.", {
        time: "The next morning"
      })
    },
    "skill-uc-instructions": {
      say: n(
        "Two days later, the skin around the cut is red and hot.",
        [
          c("Call the number on the sheet", "call2", "“Come in today,” says the nurse. “It’s good that you called.”"),
          c("Wait and see", "worse", "The next morning, it’s bigger."),
          c("Show my support person", "call2", "“That doesn’t look right,” she says. You call together.")
        ],
        { time: "Two days later", at: "home", with: me }
      ),
      worse: n(
        "Now you have a fever, too.",
        [
          c("Go to urgent care now", "call2", "They take you right in."),
          c("Take a nap first", "ride2", "Your support person sees you at lunch and drives you in right away.")
        ],
        { time: "The next morning" }
      ),
      call2: end("You get medicine, and in three days it’s better. Red, hot or fever: those are the signs to call."),
      ride2: end("They take care of you. “This could have been very serious,” says Priya. “Call us at the first sign.”", {
        time: "That afternoon",
        at: "urgentcare",
        with: ["Priya"]
      }),
      "start.0": [or("hurry", "“It’s all on the sheet,” says Priya. She’s already at the door.")],
      hurry: n("The words are long, and Priya is in a hurry.", [
        c("Say “Please wait. I need you to show me”", "again", "Priya comes back and sits down. “You’re right. Let me show you.”"),
        c("Ask Nia at the desk", "again", "“Let’s read it together,” says Nia."),
        c("Take it home", "fold", "At home, you don’t remember what to do.")
      ])
    },
    /* ── Plans with friends ── */
    "skill-plan-invite": {
      "start.0": [or("busy", "“I can’t,” says Nia. “I’m working.” Mei looks at her phone.")],
      busy: n("Nia said no. Mei hasn’t answered.", [
        c("Ask Mei, “What about you?”", "ask", "Mei looks up. “Oh! Yes, I’d love to. What movie?”"),
        c("Ask for another day", "sunday", "“Sunday!” they both say."),
        c("Think they don’t like me", "homealone", "You go quiet for the rest of the day.")
      ]),
      sunday: end("On Sunday, all three of you share one big popcorn. “No” was only about Saturday.", { time: "On Sunday", at: "theater" }),
      homealone: n(
        "That night, Mei texts you. “You got so quiet. Are you okay?”",
        [
          c("Text “I wanted to go with you two”", "sunday", "“We want to go, too! How about Sunday?”"),
          c("Text “I’m fine”", "alone", "“Okay 😊” writes Mei.")
        ],
        { time: "That night", at: "home", with: me }
      ),
      alone: end("You go to the movie by yourself, and you like it. Next week, you ask them again. They say yes."),
      time: n(
        "It’s 6:55 on Saturday. Nia is here. Mei isn’t.",
        [
          c("Text Mei", "inside", "“Two minutes! Go in without me!” she writes."),
          c("Give Nia the tickets and wait outside", "missedstart", "You wait 15 minutes. You miss the start."),
          c("Go in and leave her ticket at the desk", "inside", "Lena keeps it for her.")
        ],
        { time: "On Saturday", at: "theater" }
      ),
      inside: end("Mei slides into her seat just as the lights go down. You made a plan, and it worked."),
      missedstart: end("Nia whispers what you missed. It was kind of you to wait. A ticket at the desk works, too.")
    },
    "skill-plan-yes-no": {
      "start.0": [or("push", "“Oh, come on! It’s only five miles!” says Andre.")],
      push: n("Andre really wants you to come.", [
        c("Say “No, but save me a seat at lunch”", "no", "“Deal!” says Andre."),
        c("Ask if there’s a shorter walk", "short", "“The lake walk is one mile,” says Kwame. “Let’s do that!”"),
        c("Say “Okay, fine”", "yes", "Sunday comes, and you feel tired and grumpy.")
      ]),
      short: end("One mile, a lot of ducks, and lunch after. You all liked it better.", { time: "On Sunday" }),
      lunch: n(
        "At lunch, they talk about the hike the whole time. You feel left out.",
        [
          c("Ask “What was the best part?”", "part", "Kwame shows you pictures. “You’d like this place. It has a bench!”"),
          c("Say “Let’s talk about something else”", "part", "“Sorry! How was your morning?” asks Andre."),
          c("Go home early", "lefteat", "“Are you okay?” asks Andre. You say yes.")
        ],
        { time: "On Sunday", at: "restaurant" }
      ),
      part: end("Now you’re in it, too. Saying no to the hike didn’t mean no to your friends."),
      lefteat: end("Andre texts you: “We talked too much. Sorry! Movie on Friday?”", { time: "That evening", at: "home", with: me }),
      quiet: n("Your foot hurts. You’re far behind them now.", [
        c("Call out “Wait for me!”", "break", "They run back. “Why didn’t you say something?”"),
        c("Sit down on a rock", "break", "They come back to look for you. Kwame has a bandage.")
      ])
    },
    "skill-plan-cancel": {
      "start.0": [or("upset", "Lena writes, “Again? You canceled last time, too.”")],
      upset: n("That hurts. You’re really sick this time.", [
        c("Write “I know. I’m sorry. I do want to see you”", "early", "“Okay. I just miss you,” writes Lena."),
        c("Write “I’m sick! That’s not fair!”", "fight", "Nobody writes back for an hour."),
        c("Call her", "early", "She hears your voice. “Oh, you sound awful! Rest!”")
      ]),
      fight: end("In the morning, you both say sorry. It’s hard to hear a sad voice in a text, and it’s easy to hear a mad one.", {
        time: "The next morning"
      }),
      ghost: n(
        "Nia texts, “Are you okay?”",
        [
          c("Say sorry and explain", "sorry", "“Thanks for telling us. Feel better!”"),
          c("Don’t answer", "door", "An hour later, there’s a knock on your door.")
        ],
        { time: "At 6:30" }
      ),
      door: n("It’s Nia and Lena, with soup. “We were so worried!”", [
        c("Say “I’m sorry. I’m sick”", "sorry", "“We can see that! Go to bed,” says Lena."),
        c("Don’t open the door", "none", "They leave the soup on the step.")
      ]),
      none: end("The soup is still warm. You text them: “Thank you. I’m sorry I didn’t answer.”")
    },
    "skill-group-join": {
      "pause.0": [or("fastgroup", "They all start to talk at the same time. You can’t get a word in.")],
      fastgroup: n("Every time you start, someone else talks.", [
        c("Raise my hand a little", "song", "“Wait, what did you want to say?” asks Mei. You name your favorite song."),
        c("Talk only to Lena, next to me", "one", "Lena turns to you. Two people is much easier."),
        c("Listen today", "hear", "Mei looks over. “Listen to this one!” She plays you a song.")
      ]),
      one: end("You and Lena talk for half an hour. You don’t need the whole group to have a good talk."),
      walk: n("You stand by the window. They’re laughing. Is it about you?", [
        c("Go back and ask “What’s so funny?”", "sorry", "“Andre’s singing!” says Lena. It wasn’t about you."),
        c("Think they’re laughing at me", "asked", "Your stomach feels tight. Mei comes over.")
      ]),
      asked: end("“Come back! Andre is singing,” says Mei. When you don’t know why people laugh, you can ask."),
      song: n("“There’s one more ticket for Friday,” says Andre. “Do you want it? It’s $25.”", [
        c("Say yes", "friday", "“It’ll be loud, so bring your headphones!” says Lena."),
        c("Say “I need to check my money first”", "friday", "“Sure. Tell me by tomorrow,” says Andre. You have enough."),
        c("Say “No, thanks. Too loud for me”", "after", "“Then meet us for ice cream after!” says Mei.")
      ]),
      friday: end("On Friday, all four of you sing along. It started with one good question.", { time: "On Friday", at: "park" }),
      after: end("At 10, you eat ice cream and they tell you all about it. You got the best part.", { time: "On Friday", at: "cafe" })
    },
    "skill-group-subject": {
      "start.0": [or("nopause", "There is no pause. Kwame just keeps going.")],
      nopause: n("He hasn’t stopped once.", [
        c("Say “Kwame, can I ask Nia something?”", "trip", "“Oh, sure!” says Kwame. Nia tells everyone about her trip."),
        c("Talk to Nia softly while he talks", "side", "Now there are two talks at the table."),
        c("Say “Stop!”", "boring", "Kwame looks hurt.")
      ]),
      side: end("Nia is happy to talk. Sam still listens to Kwame. A group can have two talks at once."),
      change: n("Kwame hasn’t said a word for ten minutes.", [
        c("Ask him “Which car would you buy?”", "sorry", "His whole face lights up. “The blue one!”"),
        c("Let him be", "quietk", "He goes home early.")
      ]),
      quietk: end("You text him that night: “Sorry about before. I do like hearing about your car.” He sends you six pictures.", {
        time: "That night",
        at: "home",
        with: me
      })
    },
    /* ── Home safety ── */
    "skill-alarm-chirp": {
      "tell.0": [or("nobodycomes", "“I’ll come on Friday,” they say. It’s Monday.")],
      nobodycomes: n("Chirp. Chirp. You can’t sleep, and the alarm may not work.", [
        c("Call again: “I need a working alarm tonight”", "know", "They come that evening. “You’re right. It can’t wait.”"),
        c("Ask Nia if she has a battery", "know", "Nia has one. She holds the chair, and you put it in."),
        c("Take it down so I can sleep", "off", "It’s quiet. But now there’s no alarm to warn you.")
      ]),
      still: n(
        "In the night, you wake up. You smell smoke.",
        [
          c("Get out and call 911 from outside", "out", "You knock on Nia’s door on the way. You’re both safe."),
          c("Look for where it comes from", "out", "Nia bangs on your door. “Out! Now!” You both run.")
        ],
        { time: "Two weeks later", with: ["Nia"] }
      ),
      out: end("It was a small fire downstairs. You woke up in time by luck. The next day, you get a new battery.")
    },
    "skill-knock": {
      "look.0": [or("heavy", "“I need you to sign for it,” they say.")],
      heavy: n("You didn’t order anything.", [
        c("Ask “Who is it from?”", "gift", "“It says ‘Mom,’” they say. It’s your birthday next week!"),
        c("Say “I didn’t order that. No, thank you”", "sentback", "“No problem. I’ll take it back,” they say."),
        c("Open the door and sign", "take", "You take the box and close the door. It’s from your mom.")
      ]),
      gift: end("You keep the chain on and sign through the gap. Asking who it’s from told you what you needed."),
      sentback: end("Your mom calls. “Did my box come?” Oh no! They bring it again the next day. You were careful, and that’s okay.", {
        time: "That evening"
      }),
      let: n("He’s in your kitchen. He uses your phone. Then he looks around.", [
        c("Say “You need to go now”", "gonenow", "You hold the door open. He leaves."),
        c("Go out in the hall and call for Ray", "gonenow", "Ray comes up. The man walks out fast."),
        c("Wait until he’s done", "wallet", "He’s there for ten minutes. Then he goes.")
      ]),
      gonenow: end("You check your things, and it’s all there. Tell someone you trust. Next time, the door stays closed."),
      wallet: end("Your wallet is gone. You call your bank, and then the police. It’s not your fault that he stole it.", {
        time: "An hour later",
        with: me
      })
    },
    "skill-maintenance-knock": {
      "start.0": [or("nobadge", "“I left my badge in the truck,” he says.")],
      nobadge: n("The notice says someone would come. He has tools with him.", [
        c("Say “Please go and get it. I’ll wait”", "badge", "Three minutes later, he holds it up to the window."),
        c("Call the office", "call", "“Tall man, red hat? Yes, that’s him,” says Ray."),
        c("Let him in anyway", "open", "He is the maintenance worker, this time.")
      ]),
      stay: n("He says, “The heater is fine. But you have a leak here. I could fix it now for $50 cash.”", [
        c("Say “I’ll ask the office first”", "nocash", "“Oh. Sure. Okay,” he says. He packs up fast."),
        c("Pay him $50", "paid", "He fixes it. He doesn’t give you a receipt."),
        c("Ask why it isn’t free", "nocash", "He looks at the floor. “I guess it is,” he says.")
      ]),
      nocash: end("“We never ask for cash!” says Ray. “Thank you for telling me.” The leak is fixed the next day, for free.", {
        time: "Ten minutes later"
      }),
      paid: end("Ray gives you your $50 back and talks to the worker. Repairs in your apartment are free.", { time: "The next day" })
    },
    "skill-kitchen-fire": {
      "start.0": [or("nolid", "You can’t find the lid. The flame is growing.")],
      nolid: n("The fire is getting bigger.", [
        c("Use a big metal tray to cover it", "lid", "You slide it over the pan and turn off the stove. The flame goes out."),
        c("Get out and call 911", "out", "You close the door behind you."),
        c("Carry the pan outside", "burn", "Hot oil spills on your arm.")
      ]),
      burn: end("You drop it and run out. Nia calls 911. Never move a pan that’s on fire. Cover it, or get out."),
      window: n("The fire is out. The smoke alarm is still loud, and Nia is knocking.", [
        c("Tell her what happened", "told", "“Are you hurt?” she asks. She stays with you for a while."),
        c("Say “It’s nothing!”", "told", "Nia smells the smoke. “Let me look, just to be sure.”")
      ]),
      told: end("You tell your support person, too. You put the lid next to the stove, where you can reach it.")
    },
    "skill-power-out": {
      "start.0": [or("deadlight", "You turn it on. Nothing. The batteries are dead.")],
      deadlight: n("It’s very dark.", [
        c("Use the light on my phone", "flash", "You have 60% left. It’s enough to walk around."),
        c("Knock on Kwame’s door", "flash", "Kwame opens the door with a lamp on his head. “I have a spare one!”"),
        c("Light candles", "candles", "One stands close to the curtain.")
      ]),
      wait: n(
        "Three hours have gone by. You use a machine at night to help you breathe.",
        [
          c("Call my support person", "plan", "“Pack your machine. You can sleep here,” she says."),
          c("Call the power company and tell them", "plan", "“We’ll put you at the top of the list,” they say."),
          c("Go to bed without it", "badnight", "You wake up many times.")
        ],
        { time: "Three hours later", with: me }
      ),
      plan: end("Now you’re on a special list. When the power goes out, they call you first."),
      badnight: end("You feel awful in the morning. You and your support person write a plan for next time.", { time: "The next morning" }),
      leave: n("The curtain starts to burn.", [
        c("Get out and call 911", "outsafe", "You shout “Fire!” in the hall. Everyone gets out."),
        c("Pull it down and step on it", "outsafe", "It’s too hot. You run out, and Kwame calls 911.")
      ]),
      outsafe: end("Nobody is hurt. There are new batteries in your flashlight now, and no candles.")
    },
    /* ── Feeling well, and loss ── */
    "skill-noisy-night": {
      "start.0": [or("grumpy", "“It’s my home, too,” says Drew.")],
      grumpy: n("That’s true. You still have to sleep.", [
        c("Say “It is. Can we find a way for both of us?”", "asked", "Drew breathes out. “Okay. My show ends in 20 minutes.”"),
        c("Go back to bed with headphones", "sounds", "Rain sounds cover some of it."),
        c("Turn off the TV myself", "yell", "“Hey!” says Drew. Now you’re both angry.")
      ]),
      wait: n(
        "The next night, the TV is loud again.",
        [
          c("Say “Can we make a rule for work nights?”", "rule", "“Quiet at 10:30?” says Drew. You write it on the fridge."),
          c("Say nothing and be tired", "tired", "You yawn all day at work.")
        ],
        { time: "The next night" }
      ),
      rule: end("The rule helps you both. On Fridays, you watch the loud show together."),
      tired: end("Your boss asks if you’re okay. That night, you talk to Drew. It takes two minutes.", { time: "The next day" })
    },
    "skill-staff-leaves": {
      who: n(
        "Robin comes to meet you. Robin is nice, and it still feels strange.",
        [
          c("Tell Robin how I like things", "robin", "Robin writes it down: tea first, then talking."),
          c("Say “You’re not Dana”", "robin", "“No, I’m not,” says Robin. “What did Dana do that you liked?”"),
          c("Stay in my room today", "robin", "“That’s fine,” says Robin. “I’ll be in the kitchen.”")
        ],
        { time: "The next day", with: ["Robin"] }
      ),
      robin: end("Someone new is here. You can like Robin and still miss Dana."),
      friday: n(
        "It’s a week after Dana left. You reach for the phone to call her.",
        [
          c("Look at our picture", "miss", "You both have ice cream on your noses."),
          c("Tell someone that I miss her", "miss", "They sit down with you. “Tell me about her,” they say."),
          c("Write her a card", "write", "You tell her about your week.")
        ],
        { time: "A week later", with: me }
      ),
      miss: end("On Friday, you ate ice cream and said goodbye. You might miss her for a while. That’s because she mattered.")
    },
    "skill-moving-away": {
      first: n(
        "It’s the first night. The sounds are different here.",
        [
          c("Leave the lamp on", "lamp", "The light is the same as in your old room."),
          c("Call someone I know", "lamp", "You tell them about the big window."),
          c("Go for a walk in the hall", "met", "A door opens. “Are you new? I’m Lena.”")
        ],
        { time: "Moving day" }
      ),
      lamp: end("You sleep a little. Each night, it sounds more like home."),
      met: end("Lena shows you where the mail is. Now you know one person here."),
      alone: n("Later, you walk through every room one last time.", [
        c("Say goodbye out loud", "bye", "“Goodbye, kitchen. Goodbye, window.”"),
        c("Close the door softly", "bye", "Click.")
      ]),
      bye: end("You said goodbye in your own way.")
    },
    "skill-pet-died": {
      sit: n(
        "It’s two weeks later. You see a cat that looks like Biscuit, and you start to cry on the street.",
        [
          c("Sit down for a moment", "wave", "You sit on a wall until you can breathe again."),
          c("Call Rosa", "wave", "“It happens to me, too,” says Rosa."),
          c("Look at the cat for a while", "wave", "It blinks at you, slowly, like Biscuit did.")
        ],
        { time: "Two weeks later", at: "street", with: me }
      ),
      wave: end("Being sad can come and go for a long time. That’s okay."),
      story: n(
        "Your neighbor says, “You could get a new cat!”",
        [
          c("Say “Not now. Maybe one day”", "notnow", "“Of course,” she says."),
          c("Say “I don’t want another cat. I want Biscuit”", "notnow", "She nods. “I’m sorry. That was too soon.”"),
          c("Say “I’d like to think about it”", "notnow", "You can take as long as you want.")
        ],
        { time: "A month later", with: me }
      ),
      notnow: end("Nobody else can say when, or if. You tell her about the time that Biscuit slept in the sink.")
    },
    "skill-program-closes": {
      speak: n(
        "It’s Thursday. The room is full, and your name is called.",
        [
          c("Read what I wrote", "heard", "“This is where I learned to cook,” you read. It’s very quiet."),
          c("Ask Kwame to stand next to me", "heard", "You both walk to the front. Your voice shakes, and you say it anyway."),
          c("Hand in my page. I don’t want to talk", "heard", "“Thank you,” they say. They read it out loud for you.")
        ],
        { time: "On Thursday", at: "townhall", with: ["Kwame"] }
      ),
      heard: end("The center may still close. You used your voice, and people heard you."),
      plan: n(
        "At the meeting, they show you two other programs.",
        [
          c("Ask to visit both", "visit", "You make a list of what you like about each one."),
          c("Ask which one my friends will go to", "visit", "Kwame likes the one with the garden."),
          c("Say “I don’t want either”", "visit", "“Okay,” they say. “What would you want?” You talk about a job.")
        ],
        { time: "Two weeks later", at: "office", with: ["Lena"] }
      ),
      visit: end("You don’t have to pick today. You can take someone with you, and you can change your mind.")
    },
    /* ── Bullying, home and rides ── */
    "skill-bully-help": {
      "get.0": [or("again", "Mei says, “Thank you. But they’ll be here tomorrow, too.”")],
      again: n("Mei doesn’t want to come back to this café.", [
        c("Ask if Mei wants to eat together tomorrow", "food", "“Really? Yes,” says Mei."),
        c(
          "Ask the staff what they’ll do about it",
          "tell",
          "“They can’t come in anymore,” the manager says. “Please tell me if you see them.”"
        ),
        c("Go to another place with Mei", "move", "You find a small place with a quiet table.")
      ])
    },
    "skill-home-tour": {
      "start.0": [or("rushy", "Drew looks at the clock. “Someone else wants it. You have to decide today.”")],
      rushy: n("You feel your heart beat faster. You do like it.", [
        c("Say “I need until tomorrow”", "pay", "“Okay. Tomorrow at noon,” says Drew. “And you pay for the lights. The rest is included.”"),
        c("Call my support person now", "read", "“Don’t sign anything yet. I’m on my way,” she says."),
        c("Sign it, so I don’t lose it", "sign", "Drew hands you a long paper.")
      ]),
      sign: n("The paper has eight pages. Drew holds out a pen.", [
        c("Ask to take it home and read it", "read", "Drew says, “Of course.”"),
        c("Ask someone to read it with me", "read", "You make a plan for tomorrow."),
        c("Sign it", "signed", "You sign on page eight. You didn’t read page five.")
      ]),
      signed: n(
        "Page five says, “No visitors after 9.” You didn’t know that.",
        [
          c("Ask Drew to change it", "changed", "“Nobody ever asked,” says Drew. “Let me see what I can do.”"),
          c(
            "Call someone who knows about rules for renting",
            "changed",
            "They read it with you. “They can’t make a rule like that here,” they say."
          )
        ],
        { time: "A week later" }
      ),
      changed: end("It takes three calls, but it gets fixed. Next time, you’ll read all eight pages first.")
    },
    "skill-thrift-size": {
      "try.0": [or("nobigger", "Rosa looks through the rack. “That’s the biggest one I have today.”")],
      nobigger: n("It’s cold out, and you need a coat.", [
        c("Ask Rosa to call me when one comes in", "later", "She writes your number on the wall list."),
        c("Look at the men’s and the women’s racks", "bigger", "You find a green one on the other side!"),
        c("Buy the tight one", "buy", "At home, you can’t lift your arms.")
      ]),
      bigger: n(
        "At home, you put your hand in the pocket. There’s a $20 bill in it!",
        [
          c(
            "Take it back to Rosa",
            "honest",
            "“You’re the first person who ever did that,” says Rosa. “Keep it. We can’t find out whose it was.”"
          ),
          c("Keep it", "kept20", "You buy a hat and a coffee."),
          c("Ask my support person", "honest", "“What feels right to you?” she asks. You take it to Rosa, and Rosa says you can keep it.")
        ],
        { time: "Later, at home", at: "home", with: me }
      ),
      honest: end("The green coat closes, you can move your arms, and you have $20. A good day."),
      kept20: end("You found it in your own coat, so nobody is upset. You put $2 in the store’s jar the next time.")
    },
    "skill-ride-cancel": {
      "start.0": [or("hold", "“All our lines are busy. Please hold.” Music plays.")],
      hold: n("You’ve been on hold for ten minutes. You feel awful.", [
        c("Put it on speaker and lie down", "ok", "After five more minutes, Pat says, “Hello! Thanks for waiting.”"),
        c("Use the app to cancel", "ok", "One tap. Then Pat calls to check on you."),
        c("Hang up and sleep", "sleep", "The van comes, and no one is there.")
      ]),
      told: n(
        "Next month, you need a ride. The app says “1 missed ride.” They said they took it off.",
        [
          c("Call and ask", "cleared", "“You’re right. It should be gone,” says Pat. “There. Zero.”"),
          c("Leave it. One is okay", "oneleft", "You’re careful all year."),
          c("Look for the letter", "cleared", "It says “Removed” with a date. You read it to Pat on the phone.")
        ],
        { time: "A month later" }
      ),
      cleared: end("You kept the letter, and that made it easy. Calling helped two times."),
      oneleft: end("You never miss another one. But a mark that isn’t yours is worth a phone call.")
    }
  });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsCare;
