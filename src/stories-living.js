/** stories-living.js — Running my home: shopping, meals, mail, repairs, chores, a full day and help with care
 * (roadmap items 321–333). Same shape as job-community.js. Each story can go more than one way. */
const storiesLiving = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, time, with: who });
  const end = text => ({ text, end: true });
  const groups = [["homelife", "Running my home", "Shopping, meals, mail, repairs, chores and help with care, your way."]];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "homelife", title, setting, cast, card, start: "start", nodes });

  add("hl-out", "The store is out of it", "store", ["Kwame"], "Shopping list · Pasta, sauce, your usual bread. You have $12.", {
    start: n(
      "The shelf where your bread goes is empty.",
      c("Ask Kwame if there’s more in the back", "found", "“Let me look,” says Kwame. He comes back with one loaf.", [
        "none",
        "“Let me look,” says Kwame. He comes back with empty hands."
      ]),
      c("Pick a different bread", "other", "There are two kinds left."),
      c("Skip the bread today", "nobread", "You have crackers at home.")
    ),
    nobread: n(
      "Pasta and sauce are in your basket. The rolls are next to the bread.",
      c("That’s all I need", "skip", "You pay, and you still have money left."),
      c("Look at the rolls and the other bread", "other", "The rolls are gone, too. There are two breads left.")
    ),
    none: n(
      "“More comes in tomorrow morning,” he says.",
      c("Pick a different bread", "other", "There are two kinds left."),
      c("Come back tomorrow", "tomorrow", "You put a note in your phone."),
      c("Skip the bread today", "skip", "You have crackers at home.")
    ),
    other: n(
      "One costs $3. One costs $6 and says “May contain nuts.”",
      c("Take the $3 bread", "till", "It’s not your usual, but it fits your money.", [
        "badge",
        "You turn the bag over. The words about what’s in it are too small to read."
      ]),
      c("Ask which one is most like mine", "ask", "“This one is soft, like yours,” says Kwame. It’s the $3 one."),
      c("Put both back", "skip", "None of these is what you want. That’s okay.")
    ),
    badge: n(
      "You can’t tell what is in this bread.",
      c("Ask Kwame to read it to me", "till", "“Wheat, water, salt and yeast,” he reads. “No nuts.”"),
      c("Take a picture and make it bigger", "till", "Now you can read it. It’s fine for you."),
      c("Leave it if I’m not sure", "skip", "You put it back. Not sure is a good enough reason.")
    ),
    ask: end("You found a bread that works. Kwame told you, and you still picked."),
    found: n(
      "It’s the last one. It’s a little squashed.",
      c("Take it", "till", "Squashed bread tastes the same."),
      c("Ask for a lower price", "less", "“Sure,” says Kwame. “A dollar off.”", [
        "till",
        "“I can’t do that,” says Kwame. “Sorry.” You take it anyway."
      ])
    ),
    till: at(
      "checkout",
      "At the checkout",
      n(
        "It comes to $13.50. You have $12.",
        c("Take one thing off", "paid", "You leave the fancy sauce. Now it’s $9.75."),
        c("Ask for a cheaper sauce", "swap", "“Aisle two, bottom shelf,” says Kwame. You go and swap it."),
        c("Leave it all and go home", "home", "You put the basket down. You can try again another day.")
      ),
      ["Kwame"]
    ),
    paid: end("You got the pasta and the bread. You decided what mattered most."),
    swap: end("The cheaper sauce was fine. You had 50 cents left."),
    less: end("You asked, and it worked this time. Asking is free."),
    skip: end("You leave with what you need. A list is a plan, and plans can change."),
    tomorrow: end("The next morning, your bread is there. It’s still warm."),
    home: end("You had soup at home. Nobody minds a basket that gets left.")
  });

  add("hl-receipt", "I paid for it twice", "checkout", ["Mei"], "Receipt · Milk $3, Milk $3, Eggs $4. You bought one milk.", {
    start: n(
      "You look at your receipt outside. It says milk two times.",
      c("Go back in and show it", "desk", "You keep the bag and the receipt with you.", [
        "line",
        "You go back in. There’s a long line at the desk now."
      ]),
      c("Check my bag first", "bag", "One milk, one box of eggs. You were right."),
      c("Let it go", "sure", "You put the receipt in your pocket.")
    ),
    sure: n(
      "It’s $3. You think about it on the way home.",
      c("It’s fine. I’m tired", "letgo", "You go home and put your feet up."),
      c("Turn around and go back", "desk", "It’s only a few steps.")
    ),
    line: n(
      "The line isn’t moving.",
      c("Wait my turn", "desk", "It takes ten minutes. Now it’s your turn."),
      c("Come back tomorrow with the receipt", "nextday", "You put the receipt where you’ll see it."),
      c("Ask a worker if there’s a faster way", "desk", "“Come over here,” says Mei. “I can help you.”")
    ),
    bag: n(
      "There’s one milk in your bag. You paid for two.",
      c("Go back in and show it", "desk", "Mei looks at the receipt and the bag."),
      c("Call the store from home", "phone", "The number is at the top of the receipt."),
      c("Ask a friend to look, too", "friend", "“You’re right,” your friend says. “Do you want me to come with you?”")
    ),
    friend: n(
      "Your friend can come in with you.",
      c("Say yes, and do the talking myself", "desk", "Your friend stands next to you. You show the receipt."),
      c("Go in on my own", "desk", "Your friend waits by the door.")
    ),
    desk: n(
      "“Hmm,” says Mei. “It could be two milks. Do you still have the bag?”",
      c("Show the bag", "back", "“One milk. You’re right,” says Mei. “I’m sorry about that.”", [
        "manager",
        "“I believe you,” says Mei. “But only the manager can give money back.”"
      ]),
      c("Say or show “I only got one”", "manager", "“Okay,” says Mei. “I’ll ask the manager.”"),
      c("Say “Never mind” and go", "letgo", "Mei says, “Come back any time.”")
    ),
    manager: n(
      "The manager will be back in 20 minutes.",
      c("Wait on the bench", "back", "She comes. She looks. She gives you $3."),
      c("Ask Mei to write it down for me", "nextday", "Mei writes her name and the time on your receipt.")
    ),
    phone: n(
      "“Bring the receipt any time this week,” says the person on the phone.",
      c("Go on my next shopping trip", "nextday", "You don’t have to make an extra trip."),
      c("Decide it isn’t worth it", "letgo", "It’s $3. Your time counts, too.")
    ),
    nextday: end("They look at the receipt and give you $3. Keeping the paper made it easy."),
    back: end("You have your $3. Stores make mistakes, and they fix them when you show them."),
    letgo: end("You let it go this time. You know how to check, and what to bring.")
  });

  add(
    "hl-dinner",
    "A table that works for me",
    "restaurant",
    ["Rosa", "Sofia"],
    "Dinner with Rosa · You need a quieter table and a menu you can read.",
    {
      start: n(
        "Sofia walks to a table next to the kitchen door. It bangs every minute.",
        c("Ask for a quieter table", "quiet", "“Of course,” says Sofia. “By the window?”", [
          "full",
          "“I’m sorry,” says Sofia. “This is the only one free right now.”"
        ]),
        c("Tell Rosa it’s too loud", "rosa", "“Thanks for telling me,” says Rosa. “What would help?”"),
        c("Sit down and put on my headphones", "menu", "That’s better. You can still hear Rosa.")
      ),
      full: n(
        "The window tables are taken until seven.",
        c("Wait for one", "quiet", "You and Rosa sit on the bench and talk."),
        c("Ask to get the food to go", "togo", "“We can do that,” says Sofia."),
        c("Take this one and move later", "menu", "“I’ll come and get you when one opens,” says Sofia.")
      ),
      rosa: n(
        "Rosa waits for you to decide.",
        c("Ask Sofia for another table", "quiet", "Sofia finds one by the window."),
        c("Go somewhere else", "other", "“There’s a small place around the corner,” says Rosa."),
        c("Ask Rosa to ask for me", "quiet", "Rosa asks. Sofia nods and takes you to the window.")
      ),
      quiet: n(
        "It’s calm here. The menu has tiny words and no pictures.",
        c("Ask for a menu with pictures", "order", "“It’s on this tablet,” says Sofia. You can make it bigger, too.", [
          "nopics",
          "“We don’t have one,” says Sofia. “I can tell you what we have.”"
        ]),
        c("Ask Rosa to read it to me", "order", "Rosa reads the parts you point to."),
        c("Look at the menu on my phone", "order", "On your phone, you can make the words big.")
      ),
      menu: n(
        "The menu has tiny words and no pictures.",
        c("Ask for help to read it", "order", "Sofia crouches down and goes through it with you."),
        c("Order what I always like: chicken and rice", "order", "“We have that,” says Sofia.")
      ),
      nopics: n(
        "Sofia lists six dinners. That’s a lot to remember.",
        c("Ask for just two that aren’t spicy", "order", "“Chicken and rice, or the soup,” says Sofia."),
        c("Ask her to write them down", "order", "She writes six words on her pad. You point to one.")
      ),
      order: n(
        "Your food comes. It’s good. Rosa asks about dessert. You’re getting tired.",
        c("Say “I’m ready to go soon”", "early", "“Me too,” says Rosa. “Let’s ask for the bill.”"),
        c("Share a dessert", "sweet", "One cake, two forks."),
        c("Step outside for five minutes first", "sweet", "The air is cool. You come back in, and there’s cake.")
      ),
      togo: end("You eat at home with Rosa. Same food, no banging door."),
      other: end("The small place is quiet, and the menu has pictures. You’ll go there again."),
      early: end("You had a good night, and it was long enough."),
      sweet: end("You got a table, a menu and an evening that worked for you.")
    }
  );

  add("hl-washer", "The washers are broken", "laundromat", ["Omar"], "Laundry day · No clean work shirt. You work tomorrow at nine.", {
    start: n(
      "Two washers have a sign: “Out of order.” The other two are running.",
      c("Wait for one", "wait", "One says 12 minutes left.", ["long", "You look closer. One says 48 minutes left."]),
      c("Ask Omar how long he’ll be", "omar", "“I’m almost done,” says Omar. “You can go next.”"),
      c("Go home and wash one shirt in the sink", "onesink", "The rest can wait.")
    ),
    onesink: at(
      "home",
      "At home",
      n(
        "You have soap, a sink and one work shirt.",
        c("Wash it in cold water", "sink", "It takes five minutes."),
        c("Look for a clean shirt I forgot about", "backup", "There’s a plain blue one at the back.")
      )
    ),
    long: n(
      "It’s late already. 48 minutes is a long time.",
      c("Wash one shirt in the sink at home", "sink", "You only need one for tomorrow."),
      c("Come back early in the morning", "morning", "They open at six. You set an alarm."),
      c("Call the number on the sign", "call", "“Someone will come tomorrow,” they say. “There’s another laundromat on Elm Street.”")
    ),
    omar: n(
      "Omar takes his clothes out. “This one gets very hot,” he says.",
      c("Look at the tags on my clothes", "label", "Your work shirt says “Cold wash only.”", [
        "noTag",
        "Your work shirt has no tag. You cut it off, because it was itchy."
      ]),
      c("Put everything in", "shrunk", "You press start. It’s nice to sit down."),
      c("Ask Omar what he would do", "label", "“Cold is safe for most things,” says Omar.")
    ),
    wait: n(
      "It’s your turn. The machine has four buttons.",
      c("Look at the tags on my clothes", "label", "Most of them say warm or cold is fine."),
      c("Press the first button", "shrunk", "The first button is “Hot.”")
    ),
    noTag: n(
      "You don’t know if it can go in hot water.",
      c("Use cold, to be safe", "clean", "Cold water is kind to most clothes."),
      c("Wash that shirt by hand", "sink", "It takes five minutes in the sink.")
    ),
    label: n(
      "Now you know what goes in.",
      c("Wash it all on cold", "clean", "It fits in one load."),
      c("Wash only what I need for tomorrow", "clean", "A small load is quick. You’ll do the rest on Saturday.")
    ),
    call: n(
      "Elm Street is two stops on the bus.",
      c("Go to Elm Street", "clean", "It’s bright, and there’s nobody there."),
      c("Do it at home in the sink", "sink", "One shirt, some soap, and a hanger.")
    ),
    shrunk: at(
      "home",
      "That evening",
      n(
        "Your work shirt is too small now.",
        c("Wear another shirt that’s okay for work", "backup", "The blue one is fine."),
        c("Text my boss and ask", "backup", "“Any plain shirt is okay,” she writes."),
        c("Ask Omar if it can be fixed", "gave", "“Sorry, no,” says Omar. “It happened to me, too.”")
      )
    ),
    clean: end("You have a clean shirt for tomorrow. You found a way around the broken machines."),
    sink: end("It dries on a hanger all night. In the morning it’s ready."),
    morning: end("At six in the morning, all the machines are free. You’re at work by nine."),
    backup: end("Work goes fine. Next time, you’ll look at the button first."),
    gave: end("You give the shirt to a friend who is smaller. Everybody shrinks something once.")
  });

  add("hl-leak", "They still haven’t fixed it", "home", ["Player"], "Repair · You asked nine days ago. The sink still drips.", {
    start: n(
      "The bucket under the sink is half full again.",
      c("Take a picture, with today’s date", "send", "Now you can show how much water there is."),
      c("Call the office", "call", "“Oh,” they say. “I don’t see a request from you.”", [
        "booked",
        "“You’re on the list,” they say. “Someone comes Thursday, between nine and noon.”"
      ]),
      c("Wait a few more days", "worse", "You empty the bucket.")
    ),
    call: n(
      "They have no note of your first call.",
      c("Send it in writing, with a picture", "send", "Now there’s a record of it."),
      c("Ask for the person’s name and write it down", "booked", "“I’m Lee,” he says. “I’ll book it right now. Thursday, nine to noon.”"),
      c("Hang up", "worse", "You don’t know what to say.")
    ),
    send: n(
      "Ten minutes later, there’s an answer: “Thursday, between nine and noon.”",
      c("Say yes", "thursday", "You put it on your calendar."),
      c("Ask for another time", "changed", "You work on Thursdays. “How about Friday at three?” they write."),
      c("Ask “Do I have to be home?”", "changed", "“No, but you can be,” they write. You choose Friday at three, when you’re home.")
    ),
    booked: n(
      "You have work on Thursday morning.",
      c("Ask for another time", "changed", "“Friday at three?” says Lee. That works."),
      c("Ask someone I trust to be there", "thursday", "“I can sit at your place,” says your friend."),
      c("Say yes, and tell them I won’t be home", "thursday", "“We’ll leave a note,” says Lee.")
    ),
    worse: {
      ...n(
        "Now there’s water on the floor. The wood is wet.",
        c("Call and say “It’s urgent now”", "tonight", "“We’ll send someone tonight,” they say."),
        c(
          "Ask a neighbor how to turn the water off",
          "tonight",
          "Under the sink, there’s a small handle. You turn it. The drip stops for now."
        )
      ),
      time: "Two days later"
    },
    thursday: at(
      "home",
      "On Thursday",
      n(
        "The worker looks. “I need a part,” he says. “I’ll come back.”",
        c("Ask “When?” and write it down", "partday", "“Monday at ten,” he says. He writes it on a card."),
        c("Ask what I should do until then", "partday", "He turns the water off under the sink. “Use the bathroom sink until Monday.”"),
        c("Say “Okay”", "again", "He leaves. You don’t know when he’ll be back.")
      ),
      ["Walt"]
    ),
    again: n(
      "It’s Tuesday. Nobody came.",
      c("Send a message with the dates", "partday", "“You asked on the 3rd. You were here on the 14th.” It’s clear now."),
      c("Ask someone I trust to help me write", "partday", "You write it together. The answer comes the same day.")
    ),
    changed: end("On Friday, the drip stops. You asked for a time that worked for you."),
    tonight: end("The worker comes at eight. The floor will dry. Next time, you’ll call sooner."),
    partday: end("On Monday it gets fixed. Dates and pictures helped you keep track.")
  });

  add("hl-turns", "Whose turn is it?", "kitchen", ["Omar"], "Sharing a home · The dishes have been in the sink for three days.", {
    start: n(
      "You cooked on Monday. Omar cooked on Tuesday. Nobody washed up.",
      c("Ask Omar to talk about it", "talk", "“Yeah, okay,” says Omar. He turns the TV off.", [
        "busy",
        "“Not now,” says Omar. “I had a bad day.”"
      ]),
      c("Wash them all myself", "alone", "It takes a long time. Omar says nothing."),
      c("Leave a note on the sink", "note", "You write “Your turn!!!”")
    ),
    busy: n(
      "Omar goes to his room.",
      c("Ask “Can we talk tomorrow at six?”", "talk", "“Okay,” he says through the door. The next day, he’s there at six."),
      c("Wash only my own dishes", "own", "Your plate and your pan are clean."),
      c("Tell him it can’t wait", "note", "“I said not now,” says Omar.")
    ),
    note: n(
      "Omar doesn’t like the note. “You could just ask me,” he says.",
      c("Say “You’re right. Can we talk?”", "talk", "Omar sits down. “I forgot,” he says. “I’m tired after work.”"),
      c("Say “I felt annoyed”", "talk", "“I get that,” says Omar. “The note felt mean.”")
    ),
    alone: {
      ...n(
        "The next night, there are more dishes.",
        c("Tell Omar it isn’t fair", "talk", "“I thought you liked doing it,” says Omar. He looks surprised."),
        c("Stop washing his", "own", "Now there’s a pile that’s only his.")
      ),
      time: "The next night"
    },
    talk: n(
      "“What do you want to do about it?” asks Omar.",
      c("The one who cooks doesn’t wash up", "deal", "“Deal,” says Omar. “I like cooking more anyway.”", [
        "pushback",
        "“But I cook more than you,” says Omar."
      ]),
      c("We each wash our own", "own2", "“Simple,” says Omar. “I like simple.”"),
      c("Make a chart for the week", "chart", "You put it on the fridge.")
    ),
    pushback: n(
      "He’s right. He cooks four nights a week.",
      c("Offer to take out the trash, too", "deal", "“That’s fair,” says Omar."),
      c("Ask “What do you think is fair?”", "chart", "“A chart,” says Omar. “Then nobody has to remember.”"),
      c("Say I need to think about it", "later", "“Take your time,” says Omar.")
    ),
    own: end("Your side of the sink is clean. You may want to talk about the rest one day."),
    own2: end("There are two racks now. Yours and his."),
    deal: end("It isn’t perfect every night. But you both know the plan."),
    chart: end("The chart says it, so nobody has to. You change it together after two weeks."),
    later: end("You talk again on Sunday. You both had better ideas by then.")
  });

  add("hl-double", "Two things at four o’clock", "home", ["Player"], "Today · 2:00 Clean my room. 4:00 Art club. 4:00 Lena comes over.", {
    start: n(
      "You said yes to two things at the same time.",
      c("Tell Lena I mixed up the times", "lena", "“No problem,” Lena writes. “Five thirty?”", [
        "sad",
        "“Oh,” Lena writes. “I got the afternoon off for this.”"
      ]),
      c("Skip art club this week", "club", "They like to know who’s coming."),
      c("Not answer anybody", "nobody", "You put your phone in a drawer.")
    ),
    sad: n(
      "Lena is disappointed.",
      c("Say sorry, and offer another time", "lena", "“Okay. Five thirty,” she writes. “You make the tea.”"),
      c("Choose Lena, and skip art club", "club", "You haven’t seen her in a month."),
      c("Ask Lena to come to art club, too", "both", "“Can I?” writes Lena. “I love clay.”")
    ),
    lena: n(
      "Room, art club, then Lena. That’s a lot for one day.",
      c("Leave the cleaning for tomorrow", "easy", "The room will still be there."),
      c("Do it all", "tired", "You clean fast. You run to art club."),
      c("Put 20 minutes of rest before Lena comes", "easy", "You lie down with the lights off.")
    ),
    club: n(
      "Art club has a phone number.",
      c("Send “I can’t come today”", "kept", "“Thanks for telling us,” they write. “See you next week.”"),
      c("Just don’t go", "missed", "They save you a chair.")
    ),
    nobody: at(
      "home",
      "At four o’clock",
      n(
        "The doorbell rings. It’s Lena. Your phone is buzzing, too.",
        c("Open the door and explain", "kept", "“You could have told me,” says Lena. She comes in anyway."),
        c("Ask for a minute, then call art club", "kept", "“Next week, then,” they say."),
        c("Stay in my room", "missed", "After a while, it’s quiet.")
      ),
      ["Lena"]
    ),
    tired: at(
      "home",
      "At half past five",
      n(
        "Lena is here. You can hardly keep your eyes open.",
        c("Tell her I’m worn out", "easy", "“Then we just watch something,” says Lena."),
        c("Ask to do it another day", "kept", "“Of course,” she says. She leaves you a cookie.")
      ),
      ["Lena"]
    ),
    both: end("You and Lena make two crooked bowls. It’s a good day."),
    easy: end("You did two nice things and left one for later. That’s a full day."),
    kept: end("You chose one thing and told the other people. They’re okay with it."),
    missed: end("Tomorrow, you can send a message. “Sorry, I got mixed up” is enough.")
  });

  add("hl-shower", "Help with my shower", "home", ["Nia"], "Morning · Nia helps you today. You usually have someone else.", {
    start: n(
      "“Ready for your shower?” asks Nia. She opens the bathroom door.",
      c("Tell her how I like it done", "how", "“Good, tell me,” says Nia.", [
        "rush",
        "“We have to be quick today,” says Nia. She turns the water on."
      ]),
      c("Say “I want to do it myself today”", "self", "“Okay,” says Nia. “Where should I be?”"),
      c("Say “Not now”", "notnow", "Nia stops. “When would you like it?”")
    ),
    rush: n(
      "It’s going too fast. You don’t like it.",
      c("Say or show “Stop”", "how", "Nia turns the water off. “Sorry. I’ll slow down. What do you want first?”"),
      c("Say “Please wait outside”", "self", "Nia goes out and closes the door."),
      c("Say nothing", "quiet", "You feel tight inside.")
    ),
    how: n(
      "You can tell her what matters to you.",
      c("“Knock, and wait for my answer”", "good", "“Knock and wait. Got it,” says Nia."),
      c("“I wash my own private parts”", "good", "“Of course,” says Nia. “I’ll hand you the cloth and look away.”"),
      c("“Tell me before you touch me”", "good", "“I’ll say it every time,” says Nia. And she does."),
      c("“I want a woman to help me” or “I want a man to help me”", "ask", "“I’ll tell the team what you want,” says Nia.")
    ),
    self: n(
      "You want to be alone, and you want to be safe.",
      c("Ask her to wait outside the door", "good", "“Call me if you need me,” says Nia."),
      c("Ask her to set out my towel first", "good", "She puts it where you can reach it. Then she goes.")
    ),
    notnow: n(
      "It’s your shower. You can pick the time.",
      c("“After breakfast”", "after", "“After breakfast it is,” says Nia."),
      c("“Tonight”", "after", "Nia writes it down, so the evening person knows.", [
        "ask",
        "“I won’t be here tonight,” says Nia. “I’ll ask who can help you then.”"
      ]),
      c("“Just a wash at the sink today”", "after", "“That works,” says Nia.")
    ),
    quiet: {
      ...n(
        "You still feel bad about this morning.",
        c("Tell someone I trust", "told", "They listen. “That’s not how it should go,” they say. “Let’s talk to the team.”"),
        c("Tell Nia “This morning was too fast”", "told", "“I’m glad you told me,” says Nia. “It won’t happen again.”")
      ),
      time: "After lunch",
      with: ["Player"]
    },
    good: end("It’s your body and your bathroom. Now Nia knows how you like it."),
    ask: end("You asked for what you want. If nobody answers by Friday, you can ask again."),
    after: end("You picked the time. Changing your mind tomorrow is fine, too."),
    told: end("You told someone. Help with care should feel okay to you. If it doesn’t, keep telling.")
  });

  add(
    "hl-meals",
    "What do we eat this week?",
    "kitchen",
    ["Casey", "Drew"],
    "Meal plan · You, Casey and Drew cook together. You don’t eat meat.",
    {
      start: n(
        "Casey writes the list. “Meatballs, chicken, tacos,” she says. “Done!”",
        c("Say or show “I don’t eat meat”", "swap", "“I forgot. Sorry,” says Casey. She turns the list to you.", [
          "again",
          "“You can pick the meat out,” says Drew."
        ]),
        c("Ask to pick one night", "swap", "“Sure,” says Casey. “Which one?”"),
        c("Say nothing", "nothing", "The list goes on the fridge.")
      ),
      again: n(
        "You don’t want to pick it out.",
        c("Say “That doesn’t work for me”", "swap", "“Okay,” says Drew. “What does?”"),
        c("Offer to make the sauce without meat", "both", "“Then everybody adds what they like,” says Casey."),
        c("Cook my own food this week", "own", "“That’s fine,” says Casey. “You can use the stove first.”")
      ),
      swap: n(
        "The pen is in your hand.",
        c("Bean tacos on Tuesday", "store", "“Ooh, yes,” says Drew."),
        c("Pasta, with the meat on the side", "both", "“Easy,” says Casey."),
        c("Everyone picks one night", "store", "Now there are three names on the list.")
      ),
      nothing: at(
        "kitchen",
        "On Monday night",
        n(
          "It’s meatballs. You eat the bread.",
          c("Tell them now", "both", "“Why didn’t you say so?” says Casey. She makes you an egg."),
          c("Make a sandwich", "own", "The sandwich is good. You’re still a little sad.")
        ),
        ["Casey", "Drew"]
      ),
      store: at(
        "store",
        "The next day",
        n(
          "The store has no beans today.",
          c("Use cheese and corn", "tacos", "“That sounds even better,” says Drew.", [
            "both",
            "“I can’t eat cheese,” says Casey. So you put it on the side."
          ]),
          c("Swap Tuesday with Thursday", "tacos", "There’ll be beans by then."),
          c("Ask Casey for an idea", "tacos", "“Eggs and peppers!” says Casey.")
        ),
        ["Casey"]
      ),
      tacos: end("It isn’t what the list said, and it’s good. The list is for you, not the other way around."),
      both: end("One pot, and everyone adds what they want. You’ll do that again."),
      own: end("You ate what you wanted. You can ask for a turn next week.")
    }
  );

  add(
    "hl-notice",
    "A letter that says “Final notice”",
    "home",
    ["Player"],
    "Mail · A red letter: “FINAL NOTICE. Pay $89 today or lose your service.”",
    {
      start: n(
        "Your heart beats fast. The letter has a phone number and a big red box.",
        c("Read who it’s from", "who", "It says “Town Electric.” You do pay Town Electric.", [
          "odd",
          "It says “Electric Payment Center.” Your bill comes from Town Electric."
        ]),
        c("Call the number in the letter", "called", "A man answers right away. “You must pay now,” he says."),
        c("Put it in a drawer", "drawer", "You don’t have to look at it now.")
      ),
      who: n(
        "It could be real. It could be a trick that looks real.",
        c("Find my last bill, and call that number", "real", "The number on your old bill is different from the one in the letter."),
        c("Ask someone I trust to look at it", "trust", "“Let’s look at your last bill together,” they say."),
        c("Pay it right now", "paid", "You read the card number into the phone.")
      ),
      odd: n(
        "The name isn’t right.",
        c("Find my last bill, and call that number", "real", "You use the number you know."),
        c("Show it to someone I trust", "trust", "“That’s a trick,” they say. “I got one, too.”"),
        c("Tear it up", "torn", "It goes in the recycling.")
      ),
      called: n(
        "“Read me your card number,” says the man. “Or we turn off your lights tonight.”",
        c("Hang up", "real", "You hang up. Then you find your last bill and call the number on it."),
        c("Say “I’ll call you back”", "trust", "“There’s no time!” he says. You hang up and ask someone you trust."),
        c("Read him the number", "paid", "“Thank you,” he says. The line goes quiet.")
      ),
      paid: {
        ...n(
          "You have a bad feeling about it.",
          c("Call my bank now", "bank", "“You did the right thing,” they say. “We’ll stop the card.”"),
          c("Tell someone I trust", "bank", "“Let’s call your bank together,” they say. They sit with you.")
        ),
        time: "A little later"
      },
      drawer: {
        ...n(
          "The letter is still in the drawer. You think about it at night.",
          c("Take it out and show someone", "trust", "You read it together. It’s less scary with two."),
          c("Call the number on my last bill", "real", "It takes four minutes.")
        ),
        time: "Three days later"
      },
      real: end("“You don’t owe anything,” says Town Electric. The letter was a trick. Tell someone you trust, so they know."),
      trust: end("You sorted it out together. A letter that scares you is a good one to share with someone you trust."),
      torn: end("It was a trick, and it’s gone. Tell someone you trust, so they can watch for one, too."),
      bank: end(
        "You get a new card. It happens to a lot of people. The person who tricked you did something wrong, not you. Next time, tell someone you trust first."
      )
    }
  );

  add("hl-moved", "Someone moved my things", "home", ["Drew"], "My room · You come home. Your shelf looks different.", {
    start: n(
      "“I tidied up for you!” says Drew. Your headphones aren’t where you keep them.",
      c("Ask where my headphones are", "where", "“In the box with the cables,” says Drew.", [
        "lost",
        "“Hmm,” says Drew. “I don’t remember.”"
      ]),
      c("Say “Please ask me before you move my things”", "rule", "“I wanted to help,” says Drew. “I should have asked.”"),
      c("Go in and close the door", "alone", "You need a minute.")
    ),
    lost: n(
      "You need them for the bus.",
      c("Ask Drew to look with me", "where", "You find them behind the lamp."),
      c("Ask “What did you move? Show me”", "rule", "Drew goes shelf by shelf with you.")
    ),
    where: n(
      "You have them back. The rest of the shelf is still wrong.",
      c("Put it all back my way", "mine", "It takes ten minutes. Now you can breathe."),
      c("Keep one thing the new way", "mix", "The basket by the door is a good idea."),
      c("Tell Drew how I feel", "rule", "“I felt upset,” you say. “It’s my room.”")
    ),
    alone: n(
      "It’s quiet in here. The shelf still looks strange.",
      c("Put it all back my way", "mine", "Things are where your hands expect them."),
      c("Go and talk to Drew", "rule", "“Are you upset with me?” asks Drew. You tell him why.")
    ),
    rule: n(
      "“How should I do it next time?” asks Drew.",
      c("“Ask me first, every time”", "asked", "“Every time,” says Drew."),
      c("“You can clean the floor, not the shelves”", "asked", "“Floor yes, shelves no,” says Drew."),
      c("“Let’s tidy together on Sundays”", "sunday", "“I’d like that,” says Drew.", [
        "asked",
        "“I don’t work on Sundays,” says Drew. “Can I just ask you?”"
      ])
    ),
    mine: end("You know where everything is. Your room can look any way you like."),
    mix: end("You kept what you liked and changed the rest. You can move it again next week."),
    asked: end("The next time, Drew knocks and asks. You say no, and that’s fine."),
    sunday: end("On Sunday, you point and Drew carries. It’s still your way.")
  });
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesLiving;
