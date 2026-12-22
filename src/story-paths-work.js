/** story-paths-work.js — More ways the short stories about work, money, health and safety can go. See story-paths-life.js for how to read it. */
const storyPathsWork = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const has = (fact, text) => ({ has: fact, text });
  const me = ["Player"];
  return Object.freeze({
    "skill-sick": {
      "start.0": [or("noanswer", "It rings and rings. Nobody picks up.")],
      noanswer: n("It’s 8:30. Your shift starts at 10.", [
        c("Leave a message and call again at 9", "call", "At 9, Walt picks up. “I just heard your message.”"),
        c("Go back to sleep", "fix", "You wake up at 10:15. Your phone is ringing. It’s Walt."),
        c("Ask someone at home to keep trying", "call", "Sam gets through and hands you the phone.")
      ]),
      "call.0": [or("short", "Walt sighs. “We’re short today. Can you come in for just two hours?”")],
      short: n("You have a fever, and you feel bad for Walt.", [
        c("Say “I’m sorry. I’m too sick to work”", "done", "“Okay. Rest up,” says Walt. “I’ll call Lee.”"),
        c("Go in for two hours", "worse", "You shake the whole way there.")
      ]),
      worse: end("Walt sees your face and sends you home. Two coworkers are sick the next week. A fever means stay home.", {
        time: "An hour later",
        at: "store",
        with: ["Walt"]
      }),
      note: n(
        "Two days go by. You feel better, but not all the way.",
        [
          c("Call Walt and plan to come back tomorrow", "back", "“Good. Start slow,” says Walt."),
          c("Stay home and say nothing", "fix", "Walt calls. “Are you coming back? I need to know.”")
        ],
        { time: "Two days later" }
      ),
      back: end("You bring the doctor’s note. Walt gives you an easy job for the first day.", {
        time: "The next day",
        at: "store",
        with: ["Walt"]
      })
    },
    "skill-safety": {
      "start.0": [or("busy", "“I’m on the phone,” says Drew. “Can it wait ten minutes?”")],
      busy: n("The box is in the way, and people are walking by.", [
        c("Wait, and stand by the box", "stool", "Drew comes over. “Thanks for waiting. Let’s use the step stool.”"),
        c("Push it to the wall with my foot", "stool", "Now nobody will trip. Then Drew comes with the step stool."),
        c("Lift it myself", "fix", "It’s heavier than it looks. Something pulls in your back.")
      ]),
      "stool+": c("Stand on it anyway. It’s only for a second", "slip", "The stool tips. You land on your feet, and the box doesn’t."),
      slip: n("The box is broken, and there’s glass on the floor.", [
        c("Stop people from walking here and call Drew", "clean", "Drew brings the broom and a sign."),
        c("Clean it up fast so nobody sees", "cut", "You pick up the glass with your hands. Ow.")
      ]),
      clean: end("“Things break,” says Drew. “You didn’t, and that’s what counts.” The stool goes in the trash."),
      cut: end("Drew bandages your hand and writes a report. He isn’t mad about the box. He’s worried about you."),
      help: n(
        "The report asks, “What happened?”",
        [
          c("Write down what really happened", "honest", "“I lifted it alone,” you write. Drew nods."),
          c("Write “I don’t know”", "vague", "Drew reads it and frowns. “This won’t help us fix it.”")
        ],
        { time: "The next day", at: "office" }
      ),
      honest: end("Now there is a new sign and a better stool. Your report did that. Always tell your supervisor if you get hurt."),
      vague: end("A week later, someone else hurts their back the same way. You tell Drew the whole story.", { time: "A week later" })
    },
    "skill-bank": {
      "start.0": [or("name", "Jordan looks at the check. “Your name is spelled wrong here.”")],
      name: n("The check says “Jon.” You don’t spell it that way.", [
        c("Ask if the bank can still take it", "cash", "“Yes. Sign it both ways,” says Jordan."),
        c("Ask work to write a new one", "payday", "“Sorry about that!” says the office. “Tomorrow, okay?”")
      ]),
      payday: end("The new check is right. You ask about direct deposit, so there’s no paper next time.", { time: "The next day" }),
      "cash+": c("Yes, all of it please", "all", "Jordan counts out $312. That’s a lot of money in your pocket."),
      all: n("You have your whole paycheck in cash. Rent is on Friday.", [
        c("Put most of it back in my account", "twenty", "Jordan smiles. “Good thinking. It’s safer here.”"),
        c("Carry it home on the bus", "bus", "You hold your bag the whole way."),
        c("Go shopping first", "spent", "You see so many nice things.")
      ]),
      bus: end("You got home okay, but you worried all the way. Next time you’ll leave it in the bank."),
      spent: end("It’s Friday, and you’re $90 short for rent. You call your support person and make a plan.", {
        time: "On Friday",
        at: "home",
        with: me
      }),
      help: n("The line at the ATM is short.", [
        c("Use the ATM and ask Jordan to show me", "atm", "Jordan points at the screen. You press the buttons."),
        c("Come back tomorrow with my ID", "done", "You bring everything, and it takes three minutes.")
      ]),
      atm: end("You put in the check and get a paper receipt. You can do this on your own next time.")
    },
    "skill-pharmacy": {
      "start.0": [or("sure", "Pat says, “Are you sure? I just printed it.”")],
      sure: n("The name on the bag is “Joan.” That’s not you.", [
        c("Point to the name and show my ID", "questions", "“You’re right! I’m so sorry,” says Pat. “Here’s yours.”"),
        c("Take it, because Pat should know", "fix", "At home, you read the name again. It still isn’t yours.")
      ]),
      done: n(
        "You take it with food, like Pat said. An hour later, you feel sick to your stomach.",
        [
          c("Call the pharmacy and ask", "normal", "“That’s common the first week,” says Pat. “Call your doctor if it doesn’t stop.”", {
            or: [or("doctor", "“That shouldn’t happen,” says Pat. “Call your doctor today, before the next one.”")]
          }),
          c("Stop taking it and tell nobody", "stopped", "You feel better today."),
          c("Tell my support person", "normal", "You call the pharmacy together. They say to take it after dinner.")
        ],
        { time: "The next day", at: "home", with: me }
      ),
      normal: end("After a few days, your stomach feels fine. One call told you what to expect.", { time: "A few days later" }),
      doctor: end("The doctor changes it to another medicine. You called at the right time."),
      stopped: end("Two weeks later, the doctor asks how it’s going. You tell her. “Always call me first,” she says kindly.", {
        time: "Two weeks later",
        at: "clinic",
        with: ["Priya"]
      })
    },
    "skill-allergy": {
      "start.0": [or("quick", "Morgan says, “I don’t think so. It should be fine!”")],
      quick: n("“Should be fine” isn’t the same as “yes.”", [
        c("Ask “Can you check the box for me?”", "unsure", "Morgan reads the box. The words are very small."),
        c("Pick the fruit cup", "done", "Fruit is just fruit. You know it’s safe."),
        c("Trust Morgan and order it", "fix", "You take a bite. Your lips start to tingle.")
      ]),
      "unsure+": c("Say “It’s okay, I’ll risk it”", "fix", "You take one bite. Your lips start to tingle."),
      help: n(
        "You feel better. The helpers say you should still see a doctor today.",
        [
          c("Go with them", "checked", "The doctor keeps an eye on you for four hours."),
          c("Say “I’m fine now” and go home", "again", "Your support person hears about it and calls you right away.")
        ],
        { time: "Twenty minutes later" }
      ),
      checked: end("You’re safe. With an allergy, ask before you eat. Now you also carry a card that says “No peanuts.”"),
      again: end("“It can come back hours later,” she says. She drives you to the doctor. You’re okay.")
    },
    "skill-heavy-box": {
      "start.0": [or("nocart", "The cart isn’t there. Someone else is using it.")],
      nocart: n("You need to move the heavy box, and there’s no cart.", [
        c("Move the light boxes first", "cart", "When you’re done, the cart is back. The heavy box rolls easily."),
        c("Ask Lee to carry it with me", "team2", "You each take one side. “One, two, three, up!”"),
        c("Carry it by myself", "fix", "Halfway there, your back hurts.")
      ]),
      team2: n("Lee’s hands start to slip.", [
        c("Say “Stop. Let’s put it down”", "team", "You both bend your knees and set it down. Then you try again."),
        c("Say “We’re almost there!”", "dropped", "The box falls. It lands next to Lee’s foot.")
      ]),
      dropped: end("Nobody is hurt, but the jars inside are broken. You tell Drew together. Next time, you’ll stop."),
      help: n("Drew says, “Sit for a while. Can you still work today?”", [
        c("Say “I need to go home”", "home", "“Okay. Call me tomorrow,” says Drew."),
        c("Ask for a job where I can sit", "label", "“You can put labels on the small boxes,” says Drew."),
        c("Say “I’m fine” and keep lifting", "sore", "You lift three more boxes. It hurts every time.")
      ]),
      home: end("You rest with a warm pack on your back. Telling someone right away kept it small."),
      label: end("You finish your shift at a table. There’s often another job you can do."),
      sore: end("You can’t work for a week. Drew says, “I wish you’d told me the truth.”", { time: "A week later" })
    },
    "skill-food-hot": {
      "start.0": [or("wet", "The towel is wet. Heat comes right through it.")],
      wet: n("The pan is getting too hot to hold.", [
        c("Put it down on the stove right away", "mitt", "You set it down and find a dry mitt."),
        c("Hold on and run with it", "fix", "Your fingers burn. You put the pan down fast.")
      ]),
      "mitt.0": [or("nothear", "The fan is loud. Morgan doesn’t hear you.")],
      nothear: n("Morgan starts to turn around.", [
        c("Stop and say it louder", "warn", "“Behind you! Hot!” Now Morgan steps aside."),
        c("Walk around the other way", "warn", "It takes longer, and nobody gets hurt."),
        c("Try to squeeze past", "bump", "Morgan’s arm bumps the pan. Soup spills on the floor.")
      ]),
      report: n("Morgan asks, “Do you want to stop for today?”", [
        c("Say “I need ten minutes”", "rest", "You sit outside with a cold cloth on your hand."),
        c("Say “It’s not that bad”", "glove", "Morgan gives you a clean glove and an easy job.")
      ]),
      rest: end("After ten minutes, you go back in. You hang the dry towels next to the oven."),
      glove: end("The next day there’s a small blister. Tell your supervisor about any burn or cut, even a small one.", {
        time: "The next day"
      })
    },
    "skill-retail-find": {
      "start.0": [or("moved", "You walk to aisle 5. The peanut butter isn’t there anymore.")],
      moved: n("The shelf is full of crackers now. The shopper looks at you.", [
        c("Say “They moved it. Let’s find out”", "casey", "Casey calls across the store: “Aisle 7 now!”"),
        c("Say “I guess we don’t have it”", "left", "The shopper leaves without it.")
      ]),
      left: n("Ten minutes later, you see it in aisle 7.", [
        c("Look for the shopper and tell them", "found", "They’re in the checkout line. “Oh, thank you! You didn’t have to do that.”"),
        c("Remember it for the next person", "sign", "You read all the new signs, so you know for next time.")
      ]),
      found: end("The shopper tells Casey about you. That’s how a store gets regulars."),
      casey: n("The shopper says, “I really wanted a big jar. That’s so annoying.”", [
        c("Say “I’m sorry. We’ll have them on Friday”", "friday", "“Okay. I’ll come back Friday,” they say."),
        c("Offer two small jars", "small", "They do the math. “That’s cheaper, too!”", {
          or: [or("grump", "“No. Forget it,” they say, and walk off.")]
        }),
        c("Say “It’s not my fault”", "grump", "They shake their head and walk off.")
      ]),
      friday: end("On Friday they’re back. You take them right to the big jars.", { time: "On Friday" }),
      small: end("You found another answer. If you don’t know, asking a coworker is the right move."),
      grump: end("Some people have a bad day. You take a breath and go back to your shelf.")
    },
    "skill-cust-chemicals": {
      "safe.0": [or("worn", "The label is worn off. You can’t read it.")],
      worn: n("You don’t know what is in the bottle.", [
        c("Put it aside and ask Walt", "asked", "Walt smells the cap from far away. “That’s bleach! Good that you asked.”"),
        c("Try a little on the mirror", "spots", "It leaves white streaks and a strong smell.")
      ]),
      spots: n("Your eyes sting a little.", [
        c("Open the door, go out and get Walt", "air", "Walt airs out the room. You wash your hands and face."),
        c("Wipe it off fast and say nothing", "cough", "You cough for the rest of the shift.")
      ]),
      cough: end("Your support person hears the cough and asks. You tell Walt the next day. He throws the bottle out.", {
        time: "That evening",
        at: "home",
        with: me
      }),
      air: n("Walt asks, “How could we keep this from happening again?”", [
        c("Say “Put big labels on every bottle”", "labels", "“Do you want to make them?” asks Walt."),
        c("Say “Keep them on two different shelves”", "labels", "“Let’s do that right now,” says Walt."),
        c("Say “I don’t know”", "aired", "“That’s okay. Tell me if you think of something,” says Walt.")
      ]),
      labels: end("Your idea stays. Every new worker learns it that way now."),
      aired: end("Getting fresh air and telling your supervisor right away was the safe choice.")
    },
    "skill-cust-checklist": {
      "start.0": [or("late", "Walt looks at the clock. “Can you stay 20 minutes longer?”")],
      late: n("Your bus comes in 15 minutes. The next one is an hour later.", [
        c("Say “I can’t today. My bus is at 5”", "tell", "“That’s fine,” says Walt. “It goes first on tomorrow’s list.”"),
        c("Stay, and ask if I get paid for it", "paid", "“Of course. Write it on your sheet,” says Walt."),
        c("Say yes, and miss the bus", "missed", "You clean room 3. Then you sit at the bus stop for an hour.")
      ]),
      paid: end("You clean room 3 and write down 20 more minutes. Walt drives you to the bus."),
      missed: end("You get home cold and hungry. Next time, you can tell Walt about your bus."),
      honest: n("Walt says, “The people in room 3 were upset. What should we do?”", [
        c("Offer to clean it now and say sorry", "clean", "They see you with the mop. “Oh, thank you!”"),
        c("Ask Walt to talk to them", "clean2", "Walt tells them it won’t happen again.")
      ]),
      clean: end("You made it right yourself. Honesty builds trust at work, even after a mistake."),
      clean2: end("It’s sorted out. On your next shift, you start with room 3."),
      blame: n("Walt asks Lee about it. Lee wasn’t even here yesterday.", [
        c("Say “It was me. I’m sorry”", "honest", "Walt is quiet. Then he says, “Okay. Thank you for telling me.”"),
        c("Say nothing", "trust", "Walt writes something down. Lee won’t look at you.")
      ]),
      trust: end("For a while, Walt checks everything you do. Trust comes back slowly. Telling the truth is how it starts.", {
        time: "The next month"
      })
    },
    "skill-land-heat": {
      "start.0": [or("empty", "Your water bottle is empty.")],
      "start+": c(
        "Ask Drew if we can start earlier tomorrow",
        "water",
        "“Good idea. It’s cooler at 7,” says Drew. “Now go and get some water.”"
      ),
      empty: n("The closest tap is at the other end of the yard.", [
        c("Walk there and fill it", "water", "You drink half of it right there."),
        c("Ask Drew for some water", "water", "Drew has a whole box of bottles in the truck."),
        c("Wait until lunch", "fix", "Lunch is an hour away. The sun gets hotter.")
      ]),
      ok: n(
        "The truck is full of bottles, but Lee hasn’t had any water all morning.",
        [
          c("Take Lee a bottle", "lee", "Lee drinks it in one go. “I forgot!”"),
          c("Tell Drew", "lee", "Drew calls a break for everyone."),
          c("Keep working", "ambulance", "Lee sits down in the grass and doesn’t answer you.")
        ],
        { time: "An hour later", with: ["Lee"] }
      ),
      ambulance: n("Lee is hot, dry and confused.", [
        c("Call 911 and shout for Drew", "saved", "Drew pours cool water on Lee’s arms. Help comes fast."),
        c("Run to get Drew first", "saved", "Drew calls 911 while you hold a hat over Lee’s face.")
      ]),
      saved: end("Lee is back a week later. “You two saved me,” says Lee. Confused and very hot means call 911.", { time: "A week later" }),
      lee: end("You look out for each other. Water and shade breaks are part of working safely in the heat.")
    },
    "skill-rights-disclose": {
      "start+": c("I’m not sure. Can I think about it?", "think", "Yes. There’s no hurry, and you can ask someone you trust."),
      think: n("You ask your job coach. She says, “What would make your job easier?”", [
        c("Say “When people show me first”", "choice", "“Then you could tell Pat just that,” she says."),
        c("Say “Nothing right now”", "private", "“Then you don’t have to say anything,” she says.")
      ]),
      "choice.0": [or("why", "Pat looks up. “Why? Is something wrong with you?”")],
      why: n("That question feels bad.", [
        c("Say “It’s how I learn. Can you show me?”", "share", "“Oh. Sure. I’m sorry I said it like that,” says Pat."),
        c("Say “I’d rather not say why”", "share", "“That’s fine. You don’t have to,” says Pat."),
        c("Tell my job coach later", "coach", "She writes it down and calls the office with you.")
      ]),
      coach: end("The office talks to Pat. “You asked for something fair,” they say. “It was right to tell us.”", { time: "The next day" }),
      much: n(
        "Later, a coworker says, “I heard about your health stuff.”",
        [
          c("Tell Pat that was private", "sorry", "Pat’s face goes red. “I should not have said anything.”"),
          c("Say “I’d rather not talk about it”", "limit", "“Sure. Sorry,” says the coworker.")
        ],
        { time: "The next week", with: ["Lee"] }
      ),
      sorry: end("Pat says sorry and doesn’t do it again. What you tell your boss about your health must stay private."),
      limit: end("You closed that door kindly. You only need to share what helps you at work.")
    },
    "skill-co-conflict": {
      "start.0": [or("sharp", "“I’m already doing it!” says Lee. “Go find something else.”")],
      sharp: n("Lee didn’t mean to be rude. But it was rude.", [
        c("Say “Let’s ask Drew, so we both know”", "calm", "Lee shrugs. “Fine.” You walk over together."),
        c("Walk away and do another task", "another", "Drew thanks you for being flexible."),
        c("Say “You always do this!”", "fix", "Now you’re both loud.")
      ]),
      drew: n("Drew says, “My mistake. I told both of you.” There are 40 boxes.", [
        c("Split them: 20 for me, 20 for Lee", "split", "You race a little. You both win."),
        c("I write the labels, and Lee sticks them on", "split", "It goes twice as fast."),
        c("Say “I was right, wasn’t I?”", "right", "Lee rolls his eyes. Nobody was wrong.")
      ]),
      split: end("You finish before lunch. When two people disagree about a task, asking the supervisor is fair."),
      right: end("You get your boxes, but Lee eats lunch somewhere else today. Being right isn’t everything."),
      cooled: n("Lee looks tired, too.", [
        c("Say “I’m sorry I grabbed them”", "friends", "“I’m sorry, too. My kid was up all night,” says Lee."),
        c("Say “Drew gave me that job”", "drew", "“He told me, too!” says Lee. You both go to ask.")
      ]),
      friends: end("Taking a break before talking helps you say what you mean. Now you know why Lee was so sharp.")
    },
    "skill-lost-phone": {
      "think.0": [or("notthere", "Riley looks under the counter. “Sorry, nobody gave us a phone.”")],
      notthere: n("It isn’t at the café. You start to feel hot and shaky.", [
        c("Ask Riley to call my number", "ring", "You hear it ringing in your coat. It was in the inside pocket!"),
        c("Think about where I went after the café", "bus", "You took the number 4 bus."),
        c("Leave my name and a number for Riley", "wait", "“I’ll call if it turns up,” says Riley.")
      ]),
      bus: n("The bus office is on the next street.", [
        c("Ask at the bus office", "wait", "“Buses come back at 6. We’ll look,” they say."),
        c("Use the computer at the library to lock it", "locked", "You log in. The map shows your phone moving across town!")
      ]),
      wait: n(
        "Nobody has called. You can’t see your messages or your bus app.",
        [
          c("Tell my support person", "locked", "She helps you lock it from her computer."),
          c("Wait one more day", "back", "In the morning, the bus office calls your home phone.")
        ],
        { time: "That evening", at: "home", with: me }
      ),
      locked: end("Your phone is locked, so nobody can use it. Two days later, the bus office finds it.", { time: "Two days later" }),
      back: end("“Is this yours? It has a cat on it.” It is! You put your name on the case.", { time: "The next day" })
    },
    "skill-lost-place": {
      "safe.0": [or("rushed", "“I’m new here. I don’t know this area,” says the worker.")],
      rushed: n("This worker can’t help you.", [
        c("Ask if someone else knows", "worker", "“Casey! Can you help?” Casey comes with a map."),
        c("Show them the address on my card", "worker", "“Oh, I can look that up!” They show you on their phone."),
        c("Call my support person", "call", "“Read me the name on the store’s sign,” she says.")
      ]),
      worker: n("Casey says, “You got off one stop too early. It’s a ten-minute walk, or the next bus is in 20.”", [
        c("Walk, and ask Casey to draw the way", "walked", "Two lines and a star. You can follow that."),
        c("Wait for the bus", "bus", "You wait inside, where you can see the stop."),
        c("Say “I’d like someone to come and get me”", "call", "Casey lets you use the store phone.")
      ]),
      walked: end("You find it! You put the little map in your wallet. Workers in stores are good people to ask."),
      bus: end("This time, you ask the driver to tell you when it’s your stop. He does."),
      ride: n("He opens the car door. “Get in,” he says.", [
        c("Step back, say “No,” and go into a store", "worker", "Casey stands with you until the car is gone."),
        c("Say “No, thanks. My ride is coming”", "call", "He drives away. You call your support person from the store.")
      ])
    }
  });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsWork;
