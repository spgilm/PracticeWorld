/** story-paths-places.js — More ways the short stories at Main Street places can go. See story-paths-life.js for how to read it. */
const storyPathsPlaces = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const has = (fact, text) => ({ has: fact, text });
  const me = ["Player"];
  return Object.freeze({
    /* ── Pharmacy ── */
    "skill-rx-pickup": {
      "start.0": [or("notfound", "Priya types it in. “Hmm. I don’t see anything for you.”")],
      notfound: n("Your doctor said it would be here today.", [
        c("Ask “Can you call my doctor?”", "sent", "Priya calls. “They forgot to send it. It’s coming now.”"),
        c("Ask her to spell my name back", "check", "“Oh! I typed it wrong,” says Priya. “Here it is.”"),
        c("Leave without it", "without", "You go home with no medicine.")
      ]),
      sent: end("You wait 20 minutes and walk out with your medicine. One question got it moving."),
      without: end("The next day you feel worse. You call the pharmacy, and they fix it on the phone.", {
        time: "The next day",
        at: "home",
        with: me
      }),
      when: n(
        "At home, the pills look different from last month. They used to be white. These are blue.",
        [
          c("Call Priya before I take one", "sure", "“Same medicine, new maker,” says Priya. “Good call.”", {
            or: [or("wrong", "“Blue? Don’t take it!” says Priya. “Bring it back. We made a mistake.”")]
          }),
          c("Take it. It’s probably fine", "worried", "You take it. Then you worry about it all evening.")
        ],
        { time: "Later, at home", at: "home", with: me }
      ),
      sure: end("Now you know. If your pills look different, call first and take them after."),
      wrong: end("Priya gives you the right ones and says sorry. You looked closely, and that kept you safe."),
      worried: end("It was the same medicine. Next time, one phone call can save you the worry.")
    },
    "skill-rx-question": {
      "start.0": [or("line", "There are four people waiting behind you. Priya looks busy.")],
      line: n("Your question feels small now.", [
        c("Ask anyway", "ask", "“I’m glad you asked,” says Priya. “Let me check.”"),
        c("Ask if there’s a quiet place to talk", "ask", "Priya takes you to the side window. “This is better for private questions.”"),
        c("Say “Never mind”", "guess", "You go home and still don’t know.")
      ]),
      write: end("You put the note on your fridge.", { time: "At home" }),
      repeat: n(
        "Two days later, you can’t remember. Was it vitamins first, or medicine first?",
        [
          c("Read the label on the bottle", "label", "“Take at bedtime.” So vitamins are in the morning."),
          c("Call the pharmacy", "call", "The pharmacist looks it up in one minute."),
          c("Take both now", "both", "Then you see the label. It says bedtime.")
        ],
        { time: "Two days later", at: "home", with: me }
      ),
      label: end("The answer was on the bottle. You put a sticker on it: a moon for night."),
      both: end("You call the pharmacy. “You’ll be okay this time,” they say. “Next time, call before you take it.”")
    },
    "skill-rx-not-ready": {
      wait: n(
        "An hour goes by. Nobody has called your name.",
        [
          c("Go to the counter and ask", "found", "“Oh no! It was ready. I called ‘Joan,’” says Kwame."),
          c("Keep waiting", "late", "Your support person’s ride is outside now."),
          c("Get angry", "loud", "You say it loudly. People look over.")
        ],
        { time: "An hour later" }
      ),
      found: end("Kwame says sorry and gives you your medicine. It’s okay to check when it takes too long."),
      late: n("You have to go, and it still isn’t ready.", [
        c("Ask if someone else can pick it up", "other", "“Yes. Give me their name,” says Priya."),
        c("Sign up for a text", "text", "Priya adds your phone number.")
      ]),
      other: end("Your support person picks it up that evening. You wrote down what she needs: your name and birth date."),
      "plan.1": [or("notext", "It’s 6 o’clock. No text has come.")],
      notext: n(
        "The pharmacy closes at 7.",
        [
          c("Call and ask", "closing", "“It’s ready! Our texts are down today,” says Kwame."),
          c("Wait for the text", "missed", "At 7:05 you find out they’re closed.")
        ],
        { time: "At 6 o’clock", at: "home", with: me }
      ),
      closing: end("You get there at 6:40. When a text doesn’t come, a call still works."),
      missed: end("You pick it up in the morning. You ask Priya if it’s okay to take it late. It is.", { time: "The next morning" })
    },
    "skill-rx-line": {
      "turn.0": [or("sharp", "“I only have one question!” they say. They stay where they are.")],
      sharp: n("They won’t move. Your heart beats faster.", [
        c("Tell Kwame at the counter", "kind", "“The line starts back there, please,” says Kwame. They go."),
        c("Let them ask their question", "let", "It takes two minutes. Then it’s your turn."),
        c("Say “Everybody else is waiting, too”", "kind", "Nia says, “That’s right.” They go to the back.")
      ]),
      let: n("It’s your turn at last. But your bus leaves in five minutes.", [
        c("Ask if they can bring it to my home", "deliver", "“Yes, for free, on Tuesdays,” says Kwame."),
        c("Get it now and take the next bus", "nextbus", "You sit outside in the sun and wait 20 minutes."),
        c("Run for the bus without it", "run", "You make the bus, but you don’t have your medicine.")
      ]),
      deliver: end("You never have to stand in that line again. It was worth asking."),
      nextbus: end("You have your medicine, and you got home a little later. That’s all that happened."),
      run: end("You have to go back tomorrow. Next time you’ll go when it’s quiet, around 10 in the morning.")
    },
    /* ── Salon ── */
    "skill-salon-what": {
      "start.0": [or("inch", "Andre holds up his fingers. “This much?” It looks like a lot more than an inch.")],
      inch: n("You and Andre don’t mean the same thing.", [
        c("Show him with my own fingers", "clear", "“Ah, just that! Got it,” says Andre."),
        c("Show him a photo", "photo", "“Oh, like this. Easy,” Andre says."),
        c("Nod, because he knows best", "whatever", "He starts to cut. It’s shorter than you wanted.")
      ]),
      quiet: n("It’s very short. Andre holds up the mirror. “What do you think?”", [
        c("Tell the truth: “It’s shorter than I wanted”", "truth", "“I’m sorry,” says Andre. “Let me show you how to style it.”"),
        c("Say “It’s great”", "hat", "You pay and pull up your hood.")
      ]),
      truth: end("It will grow back. Andre writes “one inch only” on your card for next time."),
      hat: end("You wear a hat for two weeks. Hair grows back, and next time you’ll say stop.", {
        time: "Two weeks later",
        at: "street",
        with: me
      })
    },
    "skill-salon-talk": {
      "relax.0": [or("keepstalking", "Mei turns it up. Then she starts to tell you about her weekend.")],
      keepstalking: n("You said you wanted quiet. She forgot.", [
        c("Say “I like quiet when I get a haircut”", "eyes", "“Oh, right! Sorry,” says Mei. She hums softly."),
        c("Listen for a while", "listen", "It’s a funny story about a goat."),
        c("Put in my earphones", "ears", "Mei taps your shoulder. She can’t cut around them.")
      ]),
      ears: end("You take them out, and she turns the music on low. You found something that works for both."),
      dog: n("“Do you have any pets?” asks Mei.", [
        c("Tell her about my cat", "cat", "You show her a picture. “Look at those eyes!”"),
        c("Say “No, but I’d like one”", "cat", "“The shelter needs people to walk dogs,” says Mei."),
        c("Say “I don’t want to talk about that”", "private", "“No problem,” says Mei. She asks about the music.")
      ]),
      cat: end("Now when you come in, Mei always has something to ask you about. That’s how you get to know someone."),
      private: end("You can stop a topic at any time. Mei was fine with it.")
    },
    "skill-salon-dislike": {
      "start.0": [or("cowlick", "“That’s how your hair grows,” says Andre. “If I cut more, it will stick up.”")],
      cowlick: n("He might be right. You still don’t like how it looks.", [
        c("Ask “What could we do?”", "more", "“I can cut the top to match,” says Andre. That looks better."),
        c("Ask him to do it anyway", "sticks", "He cuts it. It sticks up, just like he said."),
        c("Leave it like this", "used", "You look in every window on the way home.")
      ]),
      sticks: end("Andre shows you how to keep it flat with water. It was your hair and your choice."),
      used: end("By the third day, you like it. Sometimes you need time to get used to a change.", {
        time: "Three days later",
        at: "home",
        with: me
      }),
      leave: n(
        "You feel upset at home. You still paid $20.",
        [
          c("Call and say what’s wrong", "freefix", "“Come in tomorrow. I’ll fix it for free,” says Andre."),
          c("Ask Sam to cut it", "samcut", "Sam gets the kitchen scissors. Oh no."),
          c("Go to another salon", "otherplace", "They fix it, but it costs $20 more.")
        ],
        { time: "That evening", at: "home", with: me }
      ),
      freefix: end("It takes Andre five minutes. He’s glad you called and didn’t just stay away."),
      samcut: end("Now both sides are wrong. You and Sam laugh until you cry. Andre fixes it the next day."),
      otherplace: end("It looks good now. Next time, you can say something before you pay.")
    },
    "skill-salon-pay": {
      "start.0": [or("cardonly", "Andre says, “Sorry, the card machine is broken. Cash only today.”")],
      cardonly: n("You have $12 in cash, and your card.", [
        c("Ask where the closest cash machine is", "tip", "“At the corner,” says Andre. You go and come back."),
        c("Give him $12 now and the rest tomorrow", "owe", "“Okay. I trust you,” says Andre."),
        c("Leave and hope he forgets", "called", "Andre stands at the door and looks after you.")
      ]),
      owe: end("You bring $12 more the next day: $8 for the haircut and $4 for the tip. Andre shakes your hand.", { time: "The next day" }),
      called: end("Your phone rings. “I think you forgot to pay,” says Andre. You go back and make it right.", {
        time: "An hour later",
        at: "home",
        with: me
      }),
      book: n(
        "It’s the day of your haircut. You feel sick.",
        [
          c("Call and move it to next week", "moved", "“Thanks for calling. Get well soon,” says Andre."),
          c("Just don’t go", "noshow", "Andre waits for you for half an hour.")
        ],
        { time: "Six weeks later", at: "home", with: me }
      ),
      moved: end("One call, and someone else got your spot today. Your next haircut is booked."),
      noshow: end("Next time you go in, Andre says, “I waited for you.” You say sorry. He says to call next time.")
    },
    /* ── Gym ── */
    "skill-gym-desk": {
      "start.0": [or("red", "The screen turns red. It says “Payment due.”")],
      red: n("People are behind you, and the screen is red.", [
        c("Ask Lena quietly what it means", "fixpay", "“Your card on file is too old,” says Lena softly. “It’s an easy fix.”"),
        c("Leave, because it’s embarrassing", "left", "You walk out fast. You wanted to work out today.")
      ]),
      fixpay: n("You have your new card with you.", [
        c("Give Lena the new card number now", "own", "It takes two minutes. The screen turns green."),
        c("Do it at home with my support person", "guest", "“Sure. I’ll let you in today,” says Lena.")
      ]),
      guest: end("You work out today and fix the card tonight. You had time to do it with someone you trust."),
      left: end("At home you look at your email. The gym wrote to you twice about it. You call Lena and fix it.", {
        time: "That evening",
        at: "home",
        with: me
      }),
      towel: n("In the gym, all the lights are bright and the music is loud.", [
        c("Ask Lena when it’s quiet here", "quiet", "“Before 9, and after lunch,” says Lena."),
        c("Put on my headphones and start", "own", "Your own music is much better."),
        c("Do ten minutes and go home", "ten", "Ten minutes on the bike. Then you’re done.")
      ]),
      quiet: end("The next day you go at 8. There are only three people, and it’s calm.", { time: "The next day" }),
      ten: end("Ten minutes counts. You can go again on Thursday.")
    },
    "skill-gym-machine": {
      "start.0": [or("wrongperson", "“I don’t work here,” says the man. “But I can show you how!”")],
      wrongperson: n("He seems nice, but he isn’t staff.", [
        c("Say “Thanks, I’ll ask the staff”", "ask", "“Good idea,” he says. You find Omar in the red shirt."),
        c("Let him show me", "stranger", "He puts it on level 10. “No pain, no gain!”")
      ]),
      stranger: n("It’s very hard. Your arms shake.", [
        c("Stop and say “That’s too much for me”", "late", "You stop and find Omar. He sets it to level 2."),
        c("Keep going, because he’s watching", "sore", "You do five minutes. It hurts.")
      ]),
      sore: end("You can’t lift your arms for three days. Next time, ask the staff, and start easy.", {
        time: "The next day",
        at: "home",
        with: me
      }),
      easy: n("You row for 10 minutes. It feels good. Omar asks, “Do you want a plan for next week?”", [
        c("Say yes", "plan", "He writes it down: two days, ten minutes, level 2."),
        c("Say “I’ll just come when I like”", "relaxed", "“That works, too,” says Omar.")
      ]),
      plan: end("After a month, you’re at level 4. You have a picture of the first plan on your fridge.", { time: "A month later" }),
      relaxed: end("You come when you feel like it, and you always start with the rower.")
    },
    "skill-gym-share": {
      "start.0": [or("hour", "“About an hour,” says Kwame. He doesn’t look up.")],
      hour: n("The sign says 30 minutes when people are waiting.", [
        c("Say “There’s a sign. It says 30 minutes”", "sign", "Kwame looks at it. “Huh. I never saw that. Five more minutes?”"),
        c("Ask Omar to help", "sign", "Omar talks to Kwame. He gets off after five minutes."),
        c("Use the bike today", "bike", "The bike is free, and you like the view from there.")
      ]),
      sign: end("You used the rule and stayed calm. You get your 30 minutes, too."),
      after: n(
        "Ten minutes later, Kwame gets off. A woman jumps on right away.",
        [
          c("Say “I was next. Kwame said so”", "yours", "“She’s right,” says Kwame. The woman gets off."),
          c("Ask her how long she needs", "yours", "“Oh, were you waiting? Go ahead!”"),
          c("Let it go and walk away", "walk", "You find another treadmill across the room.")
        ],
        { time: "Ten minutes later" }
      ),
      yours: end("You get on and find your speed. Asking to go next is a fair way to share.")
    },
    "skill-gym-wipe": {
      "start.0": [or("sting", "The spray smells strong and makes you cough.")],
      sting: n("Your eyes sting a bit.", [
        c("Ask Lena if there’s something else", "dispenser", "“Try the wipes. They don’t smell,” says Lena."),
        c("Hold my breath and finish", "tell", "You finish fast. Lena sees you. “Is it the spray? I’ll get another kind.”")
      ]),
      "wipe+": c("Dry it with my own towel", "dispenser", "It’s dry. Then you see the wipes by the door, and you use one, too."),
      know: n(
        "The next day, someone leaves the bench all sweaty. You want to use it.",
        [
          c("Say “Could you wipe that, please?”", "asked", "“Oh! Sorry!” they say, and they do.", {
            or: [or("rude", "“Do it yourself,” they say.")]
          }),
          c("Wipe it myself", "asked", "Ten seconds, and it’s clean.")
        ],
        { time: "The next day" }
      ),
      rude: n("That wasn’t nice.", [
        c("Wipe it and don’t think about it", "asked", "You wipe it. You came here to work out, not to fight."),
        c("Tell Lena", "asked", "“I’ll talk to them,” says Lena. “Thanks for telling me.”")
      ]),
      asked: end("Now you know how it works here, and you help other people know it, too.")
    },
    "skill-gym-locker": {
      "space.0": [or("full", "All the stalls are full.")],
      full: n("You don’t want to change in front of people.", [
        c("Wait for a stall", "stall", "A door opens after two minutes."),
        c("Ask Omar for a private room", "private", "Omar opens a small room with a lock. “You can always ask for this one.”"),
        c("Go home in my gym clothes", "sweaty", "You put your coat on over your gym clothes.")
      ]),
      private: end("Now you know about the small room. You use it every time."),
      sweaty: end("You take a shower at home. That’s fine, too. You don’t have to change here."),
      quick: n("A man holds up his phone. You think he’s taking a picture.", [
        c("Say “No phones in here, please”", "phone", "“Oh! I was reading a message. Sorry,” he says. He puts it away."),
        c("Cover up and tell Omar", "phone", "Omar comes in right away. The man puts the phone away and leaves."),
        c("Think I got it wrong and say nothing", "later", "You feel bad about it all day.")
      ]),
      phone: end("You have a right to be private here. If you see a phone, speak up or get staff."),
      later: end("You tell your support person at dinner. You call Omar together. “Thank you. I’ll look into it,” he says.", {
        time: "That evening",
        at: "home",
        with: me
      })
    },
    /* ── Post office ── */
    "skill-post-package": {
      "start.0": [or("closed", "The machine says, “Window 2 is closed until 1:00.”")],
      closed: n("It’s 12:15. You have to be home by 1.", [
        c("Use the kiosk", "kiosk", "Ray helps you start it. “Put the box here.”"),
        c("Come back tomorrow", "tomorrow", "You carry the box home again."),
        c("Ask at another window", "number", "“I can do it,” says Ray. “Come on over.”")
      ]),
      tomorrow: end("You come at 10 the next day, and there’s no line at all.", { time: "The next day" }),
      cost: n("Ray asks, “Is there anything that could break?”", [
        c("Say “Yes, a cup”", "cup", "Ray wraps it better and puts a red sticker on the box."),
        c("Say “No”", "broke", "You forgot about the cup inside."),
        c("Ask how much it is to cover it if it’s lost", "cup", "“Two dollars,” says Ray. You think that’s worth it.")
      ]),
      cup: end("Four days later, your sister sends a picture. She’s drinking tea from the cup.", {
        time: "Four days later",
        at: "home",
        with: me
      }),
      broke: end("Your sister calls. “I love it! But the cup broke.” Next time, you’ll tell Ray.", {
        time: "Four days later",
        at: "home",
        with: me
      })
    },
    "skill-post-stamps": {
      "start.0": [or("choose", "Ray puts out six kinds. “Which ones? We have flowers, dogs, flags…”")],
      choose: n("That’s a lot to pick from. People are waiting.", [
        c("Pick the dogs", "book", "“My favorite,” says Ray. “A book of 20 is about $14.”"),
        c("Say “You pick, please”", "book", "“Dogs it is,” says Ray. “A book of 20 is about $14.”"),
        c("Ask for a minute to look", "book", "“Step over here. No hurry,” says Ray. You pick the birds. A book is about $14.")
      ]),
      card: n(
        "You mail your cards. A week later, one comes back to you.",
        [
          c("Read the yellow sticker on it", "address", "It says “No such number.” You wrote 81, not 18."),
          c("Ask Ray what went wrong", "address", "Ray points to the house number. “Is this right?”"),
          c("Throw it away", "nocard", "Your aunt doesn’t get a card this year.")
        ],
        { time: "A week later" }
      ),
      address: end("You write it on a new envelope and send it again. It gets there one day late, and your aunt loves it."),
      nocard: end("You call your aunt and sing to her. She likes that, too.", { at: "home", with: me })
    },
    "skill-post-pickup": {
      "start.0": [or("name", "Nia looks at your ID. “This box is for ‘Sam Lee.’ Is that you?”")],
      name: n("Sam is your roommate. The slip was for him.", [
        c("Say “No, that’s my roommate”", "roommate", "“Then he has to come, or sign the back of the slip,” says Nia."),
        c("Say yes and take it", "opened", "Nia looks at your ID again. “This says another name. I can’t give it to you.”")
      ]),
      roommate: end("Sam signs the slip, and you go back tomorrow. He buys you lunch for going twice.", { time: "The next day" }),
      opened: end("You say sorry and tell her about Sam. “It’s the law,” says Nia. “Mail is private.”"),
      carry: n(
        "Halfway home, your arms are tired. The box is too big to see over.",
        [
          c("Put it down and call for help", "help2", "Sam comes with a shopping cart."),
          c("Rest every block", "slow", "You sit on the box and watch the birds. It takes a while."),
          c("Keep going", "trip", "You don’t see the step. You trip and land on your knees.")
        ],
        { at: "street", with: me }
      ),
      help2: end("The two of you push it home in the cart. Asking for help late is still asking for help."),
      slow: end("You got home without any help. It took an hour, and you’re proud of it."),
      trip: end("Your knees hurt, and the box has a hole in it. The next time, you’ll borrow the little cart.")
    },
    "skill-post-suspicious": {
      "start+": c("Move it outside myself", "open", "Powder gets on your hands and the floor."),
      "tell.0": [or("noone", "The phone rings and rings. The manager isn’t in.")],
      noone: n("The package is still on your table.", [
        c("Close the door to that room and call 911", "police", "“You did the right thing,” they say. “Don’t go back in.”"),
        c("Call my support person", "police", "“Leave it alone and call 911 now,” she says. She stays on the phone."),
        c("Put it in the trash", "wash", "It leaks on your hands. You wash them well and call for help.")
      ]),
      police: n(
        "Two helpers in gloves take the box. “It was only flour,” they say later.",
        [
          c("Say “I’m sorry I bothered you”", "glad", "“Don’t be. This is what we want people to do.”"),
          c("Ask who sent it", "glad", "“A bakery. The box broke on the way here,” they say.")
        ],
        { time: "An hour later" }
      ),
      glad: end("Most strange mail is nothing bad. You can’t tell by looking, so leaving it alone is right every time.")
    },
    /* ── Restaurant ── */
    "skill-rest-seat": {
      "start.0": [or("ignored", "Sofia walks past you with two menus. She doesn’t see you.")],
      ignored: n("Five more people come in behind you.", [
        c("Say “Excuse me, table for one”", "wait", "“Sorry! I didn’t see you,” says Sofia. “How many? One?”"),
        c("Wait a bit longer", "wait", "After five minutes, Sofia turns to you. “You were first, weren’t you?”"),
        c("Leave", "otherplace", "You’re hungry, and now you’re sad, too.")
      ]),
      otherplace: end("You find a small noodle place. They wave you in. There’s always another place to eat."),
      list: n(
        "They seat you next to the kitchen door. It bangs every minute.",
        [
          c("Ask for a quieter table", "booth", "“Of course,” says Sofia. She shows you a booth at the back.", {
            or: [or("stay", "“That’s the only one free,” says Sofia. “It’s 30 minutes for a booth.”")]
          }),
          c("Stay. I can live with it", "stay", "Bang. Bang. You try to read the menu.")
        ],
        { time: "Twenty minutes later" }
      ),
      booth: end("It’s calm in the booth. You can hear yourself think, and the soup is great."),
      stay: end("You put in your earplugs and enjoy your food. Next time, you’ll ask for a booth when you come in.")
    },
    "skill-rest-order": {
      "tell.0": [or("mixup", "Your sandwich comes. There’s a pink sauce on it that you didn’t ask about.")],
      mixup: n("Sam put it down and walked away.", [
        c("Don’t eat. Wave to Sam", "check", "Sam checks. “That’s the wrong plate! I’m so glad you asked.”"),
        c("Scrape the sauce off", "traces", "You take off most of it. A little is still there."),
        c("Ask Nia what the sauce is", "check", "“I don’t know. Ask Sam,” says Nia. Sam says it has peanuts. He takes it away.")
      ]),
      traces: n("Your mouth starts to itch.", [
        c("Tell Sam and follow my allergy plan", "treated", "Sam calls 911. You use your medicine and sit still."),
        c("Drink some water and wait", "treated", "It gets worse. Nia sees it and calls 911.")
      ]),
      treated: end("You’re okay. Even a tiny bit can be too much. When you aren’t sure, don’t eat it.", {
        time: "Two hours later",
        at: "urgentcare",
        with: ["Mei"]
      }),
      hope: n("Your food comes. It has a sauce you don’t know.", [
        c("Ask Sam if it has peanuts", "check", "Sam checks. It does. He brings you something safe."),
        c("Eat it anyway", "traces", "It tastes good. Then something feels wrong.")
      ]),
      eat: null
    },
    "skill-rest-bill": {
      "start.0": [or("wrong", "Sam brings two bills. Yours is $22, and Nia’s is $8.")],
      wrong: n("You and Nia ate the same thing.", [
        c("Say “I think this isn’t right”", "split", "Sam looks. “Oh, I put her drinks on yours!” He makes it $15 each."),
        c("Pay it and say nothing", "paid", "You pay $22. You think about it all the way home."),
        c("Ask Nia to read it with me", "split", "“Two of those are my lemonades,” says Nia. Sam makes it $15 each.")
      ]),
      paid: end("Nia says, “Wait, you paid for my drinks!” She gives you $7. Always read a bill before you pay.", {
        time: "The next day",
        at: "street"
      }),
      whole: n("Nia looks in her bag. “Oh no. I left my wallet at home.”", [
        c("Say “Pay me back on Friday”", "friday", "“I will. I promise,” says Nia."),
        c("Say “This one’s on me”", "treat", "“Really? Next one’s mine!” says Nia."),
        c("Say “I can’t pay for both”", "sam", "You have $18. The bill is $30.")
      ]),
      friday: n(
        "It’s Friday. Nia hasn’t said a word about the $15.",
        [
          c("Remind her: “Do you have my $15?”", "back", "“I forgot! Here you go,” says Nia."),
          c("Wait for her to remember", "waits", "Two weeks go by. You think about it every time you see her."),
          c("Tell other people about it", "gossip", "Andre tells Nia what you said.")
        ],
        { time: "On Friday", at: "street", with: ["Nia"] }
      ),
      back: end("One short question, and it’s done. Nia isn’t mad at all."),
      waits: end("You ask her in the end. “Oh no! Why didn’t you say something?” She pays you right away.", {
        time: "Two weeks later",
        at: "street",
        with: ["Nia"]
      }),
      gossip: end("Nia is hurt. “You could have asked me.” You say sorry, and she gives you the $15."),
      treat: end("Two weeks later, Nia takes you out for pizza. You had the money, so it was a nice thing to do."),
      sam: end("Sam holds the bill while Nia’s brother pays by phone. It’s okay to say what you can’t do."),
      fair: null,
      one: null
    },
    /* ── Theater ── */
    "skill-movie-tickets": {
      "start.0": [or("sold", "“Sorry, 7:00 is sold out,” says Lena.")],
      sold: n("You came all this way on the bus.", [
        c("Ask what else is on", "buy", "“There’s a funny one at 7:15,” says Lena. “Seat F8.”"),
        c("Ask about the 9:00 show", "late9", "“Yes, there are seats,” says Lena. Your last bus is at 10."),
        c("Go home", "home", "You take the next bus back.")
      ]),
      late9: n("The movie ends at 11. The last bus is at 10.", [
        c("Call someone for a ride home", "ride", "“I’ll be there at 11,” says your brother."),
        c("See the 7:15 one", "buy", "You take the funny one. Lena gives you seat F8."),
        c("Go anyway and think about it later", "stuck", "The movie is great. At 11, the street is empty.")
      ]),
      ride: end("You see the movie you wanted, and you have a safe way home."),
      stuck: end("You wait inside and call your support person. She comes, but it’s late. Plan the way home first.", {
        time: "At 11 o’clock"
      }),
      home: end("At home, you buy a ticket for tomorrow on your phone. Now your seat is safe.", { time: "At home", at: "home", with: me }),
      letters: n("You find F8. Someone is sitting in it.", [
        c("Show my ticket and say “I think this is my seat”", "myseat", "They look at theirs. “Oh! I’m E8. Sorry!”"),
        c("Ask an usher", "myseat", "The usher looks at both tickets. They move over one row."),
        c("Sit somewhere else", "bumped", "Ten minutes later, someone says, “That’s my seat.”")
      ]),
      myseat: end("You find seat F8 and sit down. The lights go out."),
      bumped: end("You have to get up in the dark. It’s a bit awkward, but you get your own seat back.")
    },
    "skill-movie-quiet": {
      "silent.0": [or("shh", "A woman turns around. “Shh!”")],
      shh: n("Your face feels hot. You weren’t that loud.", [
        c("Whisper “Sorry” and stop", "wait", "She nods. You laugh about the funny part after the movie."),
        c("Say “You can’t shush me!”", "usher", "Now other people turn around, too."),
        c("Go outside for a minute", "breath", "You stand in the hall and breathe.")
      ]),
      usher: n("An usher comes with a small light. “Is there a problem here?”", [
        c("Say “No. We’ll be quiet”", "breath", "“Thank you,” says the usher."),
        c("Leave the movie", "leftmovie", "You both walk out. You don’t know how the movie ends.")
      ]),
      breath: end("You go on watching. By the end, nobody thinks about it anymore."),
      leftmovie: end("The usher gives you a free ticket for another day. You go back on Sunday.", { time: "On Sunday" }),
      "answer.0": [or("urgent", "It’s your support person. “I’m locked out of your building,” she says.")],
      urgent: n("She needs you to open the door. The movie has an hour left.", [
        c("Ask if she can wait one hour", "hall", "“Sure. I’ll get a coffee,” she says."),
        c("Call Sam to open the door", "hall", "Sam is home. “I’ve got it. Enjoy your movie!”"),
        c("Leave the movie and go home", "helped", "She says, “Oh, you didn’t have to come!”")
      ]),
      helped: end("You helped, and you missed the end. Next time, you could ask if it can wait.")
    },
    "skill-movie-loud": {
      "start.0": [or("rude", "“Mind your own business,” says Kwame.")],
      rude: n("He’s still on the phone. You feel mad and a little scared.", [
        c("Get a theater worker", "staff", "The worker asks him to go outside with his phone."),
        c("Move to another seat", "move", "You find a seat far from him."),
        c("Say it again, louder", "yell", "Now more people are upset.")
      ]),
      staff: n(
        "At the end, Kwame walks up to you.",
        [
          c("Stay near other people", "sorryk", "“My mom is sick,” he says. “I was rude. Sorry.”"),
          c("Walk to the desk", "desk", "Lena sees you. “Do you want me to stand with you?”")
        ],
        { time: "After the movie" }
      ),
      sorryk: end("You didn’t know why he was on the phone. He was still too loud, and you were right to ask."),
      desk: end("Kwame walks past and goes home. It’s smart to stay where there are people."),
      ignore: n(
        "You missed half of the movie.",
        [
          c("Tell Lena what happened", "ticket", "“I’m so sorry,” says Lena. “Here’s a free ticket.”"),
          c("Go home upset", "upset", "You tell Sam about it. You feel a bit better.")
        ],
        { time: "After the movie" }
      ),
      ticket: end("You see it again on Tuesday, in a quiet room. You didn’t know that you could ask."),
      upset: end("Next time, you can get a worker right away. They want to know.", { at: "home", with: me })
    },
    "skill-movie-snacks": {
      "start.0": [or("change", "Mei hands you popcorn and $2.")],
      change: n("Popcorn is $7. You gave her $10.", [
        c("Say “I think it should be $3”", "pop", "Mei counts again. “You’re right! Here’s one more dollar.”"),
        c("Take it and go", "short", "You find out in your seat. It’s only a dollar. But still.")
      ]),
      short: end("You let it go this time. Next time, count it before you walk away."),
      "both+": c("Ask my friend to share with me", "share", "Nia gets the drink, and you get the popcorn. Two straws!"),
      share: end("You have popcorn and a drink, and you both have money left."),
      candy: n("You sit down and bump your cup holder. Half the popcorn falls on the floor.", [
        c("Tell Mei and ask if she can fill it again", "refill", "“Once is free,” says Mei with a smile.", {
          or: [or("norefill", "“Sorry, I can’t,” says Mei. “But let me get someone to clean it up.”")]
        }),
        c("Eat what’s left", "norefill", "Half a box is still a lot of popcorn."),
        c("Leave it on the floor and say nothing", "norefill", "People step on it all night. Crunch, crunch.")
      ]),
      refill: end("A full box again! It never hurts to ask kindly."),
      norefill: end("Popcorn on the floor isn’t the end of the world. You still have your candy.")
    },
    /* ── Community center ── */
    "skill-cc-club": {
      sign: n(
        "It’s Thursday. Five people are playing. They all know each other.",
        [
          c("Say “Hi, I’m new”", "welcome", "“Welcome! Sit here,” says Priya. She moves over.", {
            or: [or("busytable", "They’re in the middle of a game. Nobody looks up.")]
          }),
          c("Stand by the door and wait", "busytable", "You don’t know where to sit."),
          c("Go home", "homeclub", "You turn around at the door.")
        ],
        { time: "On Thursday" }
      ),
      busytable: n("You feel like leaving.", [
        c("Find Gus and tell him I’m new", "welcome", "“I’ll start a new game with you,” says Gus. Two more people join."),
        c("Watch until the game ends", "welcome", "“Oh, hi! Do you want to play the next one?” asks Priya."),
        c("Go home and try again next week", "homeclub", "That’s enough for today.")
      ]),
      welcome: end("By 8 o’clock, you have won one game and lost two. They ask, “See you next Thursday?”"),
      homeclub: end("You call Gus. “Come ten minutes early next week,” he says. “I’ll meet you at the door.”", {
        time: "The next day",
        at: "home",
        with: me
      })
    },
    "skill-cc-signup": {
      "start.0": [or("full", "All ten spots have names on them.")],
      full: n("You really wanted to cook.", [
        c("Ask Priya about a waiting list", "waitlist", "“Yes. You’re second on it,” says Priya."),
        c("Ask when the next class starts", "next", "“In March,” says Priya. She writes your name first."),
        c("Write my name at the bottom anyway", "eleven", "You’re number 11. The class has ten stoves.")
      ]),
      waitlist: end("On Monday, Priya calls. “Someone dropped out. Do you still want the spot?” Yes!", {
        time: "On Monday",
        at: "home",
        with: me
      }),
      next: end("In March, your name is at the top of the list."),
      eleven: end("“I’m sorry, there isn’t a stove for you,” says Priya. She puts you on the waiting list."),
      print: n(
        "The class is on Tuesdays at 6. You work until 6 on Tuesdays.",
        [
          c("Ask my boss to stop at 5 that day", "boss", "“For cooking class? Sure,” says your boss."),
          c("Ask Priya if I can come late", "latecook", "“The first ten minutes are only talking,” says Priya. “That’s okay.”"),
          c("Take my name off the list", "off", "You cross it out so someone else can have the spot.")
        ],
        { time: "The next day" }
      ),
      boss: end("You start at 6 with everyone else. It worked because you asked early."),
      latecook: end("You slip in at ten past six. Your apron is waiting on the chair."),
      off: end("You ask Priya to tell you when there’s a Saturday class. She puts a star by your name.")
    },
    "skill-cc-class": {
      "start.0": [or("shy", "She looks away and doesn’t say anything.")],
      shy: n("Maybe she didn’t hear you. Maybe she’s shy, too.", [
        c("Smile and get my things ready", "hi", "Five minutes later, she says softly, “I’m Lena.”"),
        c("Say hi to someone else", "hi", "“Hello! I’m Omar,” says the man on the other side."),
        c("Think she doesn’t like me", "back", "You move to the back row, by yourself.")
      ]),
      wash: n("You cut an onion. Your eyes burn, and tears run down your face.", [
        c("Laugh and say “It’s the onion!”", "cooked", "“Mine, too!” says Lena. You’re both crying and laughing."),
        c("Step back and rinse my eyes", "cooked", "The cold water helps. Lena finishes the onion."),
        c("Leave the room", "hallbreak", "You stand in the hall. Mei comes out. “Onions do that to everyone!”")
      ]),
      hallbreak: end("You go back in. Mei gives you the carrots. Carrots are much nicer."),
      cooked: end("You take home soup you made yourself. Next week it’s bread.", { time: "Two hours later" })
    },
    "skill-cc-contact": {
      "start.1": [or("pushy", "“Come on, just give it to me,” says Andre. “What’s the big deal?”")],
      pushy: n("You already said not yet.", [
        c("Say “I said not yet”", "wait", "Andre holds up his hands. “Okay, okay. Sorry. See you Thursday.”"),
        c("Give him my number so he stops", "many", "He texts you 20 times that night."),
        c("Go and stand with Gus", "gus", "“Is everything okay?” asks Gus. You tell him.")
      ]),
      many: n(
        "Your phone keeps buzzing. “Why don’t you answer??”",
        [
          c("Text “Please only text me on weekends”", "slower", "“Oh. Okay. I get excited. Sorry!” he writes."),
          c("Block his number", "blocked", "It’s quiet now."),
          c("Answer every message", "tiredtext", "It’s midnight, and you’re still texting.")
        ],
        { time: "That night", at: "home", with: me }
      ),
      slower: end("He keeps to it. A rule can save a friendship."),
      blocked: end("You see Andre on Thursday and say, “It was too much for me.” You can block anyone, for any reason."),
      tiredtext: end("You fall asleep at work. The next day, you tell him: no texts after 9.", { time: "The next day" }),
      gus: end("Gus talks to Andre about hearing the word no. The next week, Andre says sorry to you."),
      give: n(
        "Andre knocks on your door the next day. You didn’t invite him.",
        [
          c("Talk through the door: “Today isn’t good”", "door", "“Oh. Sorry! I should have asked,” says Andre."),
          c("Let him in", "stayed", "He stays for four hours. You wanted to rest.")
        ],
        { time: "The next day", at: "home", with: me }
      ),
      door: end("You tell him to text you first from now on. Next time, keep your address private until you know someone well."),
      stayed: end("He means well, but it was too much. You can ask someone to leave your home at any time.")
    },
    /* ── Apartment office ── */
    "skill-apt-rent": {
      "start.0": [or("noreceipt", "“I’m out of receipts,” says Ray. “I’ll remember!”")],
      noreceipt: n("Ray is nice, but he has 80 apartments.", [
        c("Ask him to write it on plain paper", "receipt", "Ray writes the date, the amount and his name."),
        c("Ask him to send me an email", "receipt", "Your phone buzzes. “Rent paid, March 1. Thanks! Ray.”"),
        c("Say “Okay”", "letterrent", "You walk home and don’t think about it.")
      ]),
      letterrent: n(
        "There’s a letter on your door. “Your March rent is late.”",
        [
          c("Go to Ray right away", "sorted", "Ray looks in his book. “You did pay! My mistake.”"),
          c("Pay it again", "twice", "You pay a second time, and now you have no money for food."),
          c("Look at my bank account with my support person", "sorted", "It shows the money went out on March 1. Ray fixes it.")
        ],
        { time: "Two weeks later", at: "home", with: me }
      ),
      sorted: end("It’s fixed. From now on, you wait at the desk until you have something on paper."),
      twice: end("Your support person sees it. Ray gives you the second payment back that same day.")
    },
    "skill-apt-notice": {
      "start.0": [or("hard", "There are a lot of long words. You don’t understand all of it.")],
      hard: n("You see “Tuesday,” “9” and “water.”", [
        c("Take a picture and send it to my support person", "read", "“No water on Tuesday, 9 to noon,” she writes."),
        c("Ask Nia what it says", "read", "Nia reads it out loud. “No water on Tuesday morning.”"),
        c("Put it in the drawer", "throw", "On Tuesday morning, no water comes out.")
      ]),
      fill: n(
        "It’s Tuesday, 3 o’clock. There’s still no water.",
        [
          c("Call the office", "longer", "“It’s taking longer. 5 o’clock,” says Ray. “I’ll bring you some bottles.”"),
          c("Ask Nia if she has water", "longer", "Nia doesn’t, either. You call Ray together."),
          c("Turn on the tap and leave it", "flood", "Nothing comes out. You go to the store.")
        ],
        { time: "On Tuesday", at: "home", with: me }
      ),
      longer: end("Now you know what’s going on. You have your bottles, and you wait."),
      flood: end("The water came back while you were out! The floor is wet. Always turn the tap off again.", { time: "Two hours later" })
    },
    "skill-apt-entry": {
      "start.0": [or("urgent", "“It’s beeping, and the people upstairs smell smoke,” says Ray.")],
      urgent: n("That sounds like an emergency.", [
        c("Let him in and get my shoes", "smoke", "Ray checks fast. The smoke is from upstairs. “Everybody out, please.”"),
        c(
          "Say “Not today”",
          "smoke",
          "“This one can’t wait,” says Ray. “The rules are different when it’s an emergency.” You go out with him."
        )
      ]),
      smoke: end("Someone upstairs burned their dinner. You did the right thing. In an emergency, he can come in."),
      agree: n(
        "It’s 10 o’clock. Ray is here, and he has someone with him you don’t know.",
        [
          c("Ask “Who is this?”", "helper", "“This is Kofi. He does the alarms,” says Ray. Kofi shows you his card."),
          c("Say “I only said yes to you”", "alone", "“That’s fair,” says Ray. Kofi waits outside."),
          c("Let them both in", "helper", "They’re done in five minutes. You wish you had asked.")
        ],
        { time: "The next day at 10" }
      ),
      helper: end("Now you know who is in your home and why. You can always ask."),
      alone: end("Ray checks the alarm alone. It’s your home, and you decide who comes in.")
    }
  });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsPlaces;
