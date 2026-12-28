/** stories-years.js — Getting older, and living with someone (after item 500). Same shape as job-community.js.
 * Facts: NIA (hearing, memory, falls and canes) and SSA (someone moving in, marriage), read December 23, 2026. See docs/roadmap/wave-21-later-and-together.md. */
const storiesYears = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, ...(time ? { time } : {}), with: who });
  const end = text => ({ text, end: true });
  const groups = [
    ["older", "Getting older, my way", "Eyes, ears, work, sleep and being treated like an adult."],
    ["livewith", "Living with someone", "Ask, plan, share a home, and have time for yourself."]
  ];
  // Hard topics: there to open, and never offered on their own.
  const quiet = ["lw-ending"];
  const list = [];
  /** Adds one story to the list, with its id, group, title, place, people, card and steps. */
  const add = (group, id, title, setting, cast, card, nodes) =>
    list.push({
      id: "skill-" + id,
      group,
      title,
      setting,
      cast,
      card,
      start: "start",
      nodes,
      ...(quiet.includes(id) ? { quiet: true } : {})
    });

  add("older", "old-words", "The words are too small", "restaurant", ["Mei"], "Lunch menu · The letters look tiny today.", {
    start: n(
      "You hold the menu close. You hold it far away. It’s still a blur.",
      c("Ask Mei to read it to me", "read", "“Of course,” says Mei. She reads the lunch part out loud.", [
        "busy",
        "“One second!” says Mei. Four people just walked in."
      ]),
      c("Take a picture and make it bigger", "read", "You zoom in on your phone. Now you can read it."),
      c("Order what I always get", "usual", "The soup is good. You still don’t know what’s new.")
    ),
    busy: n(
      "Mei is with the new table. The menu is still a blur.",
      c("Wait until she’s free", "read", "“Thanks for waiting. What do you want to hear?”"),
      c("Turn on the light on my phone", "read", "More light helps. The words are easier to see."),
      c("Order what I always get", "usual", "You get your soup. It was quick.")
    ),
    read: at(
      "home",
      "That night",
      n(
        "You had something new for lunch. Now the words on a bottle at home are a blur, too.",
        c("Make an eye appointment", "eyes", "They have a time next Tuesday."),
        c("Try on reading glasses at the pharmacy", "glasses", "You try three pairs. One makes the words clear."),
        c("Use my phone to read, and wait", "wait", "It works for now.")
      )
    ),
    usual: at(
      "home",
      "That night",
      n(
        "Your mail has small words, too. You can’t read the date on a letter.",
        c("Show it to someone I trust", "told", "Rosa reads it to you. “My eyes did that, too,” she says."),
        c("Make an eye appointment", "eyes", "They have a time next Tuesday."),
        c("Hold it under the big lamp", "wait", "That helps a little.")
      )
    ),
    eyes: at(
      "eyeclinic",
      "Next Tuesday",
      n(
        "“Your eyes changed a bit,” says the eye doctor. “That’s common as people get older.”",
        c("Pick out new glasses", "newpair", "You try on six pairs. You like the blue ones."),
        c("Ask if anything else is wrong", "checked", "“Good question. I looked. Your eyes are healthy.”")
      )
    ),
    told: n(
      "Rosa says, “Do you want company at the eye doctor?”",
      c("“Yes, come with me”", "newpair", "She waits with you. She tells you which pair she likes."),
      c("“No, I’ll go on my own”", "checked", "You make the call yourself.")
    ),
    newpair: end("The menu is easy to read now. The glasses are yours, and you picked them."),
    checked: end("You know what’s going on with your eyes. You can go again next year."),
    glasses: end("Store glasses help you read. An eye doctor can still check that your eyes are healthy."),
    wait: end("You found a way for today. If it gets worse, an eye doctor can take a look.")
  });

  add("older", "old-hear", "Everyone mumbles now", "home", ["Omar"], "Evening · The TV is on.", {
    start: n(
      "You turn up the TV. Omar comes in. “That’s really loud!” he says.",
      c("Turn it down and put captions on", "caps", "Now you can read what they say.", [
        "off",
        "You press a button. The whole TV goes off."
      ]),
      c("“It isn’t loud. You’re loud!”", "tense", "Omar puts his hands up. “Okay, okay.”"),
      c("“Is it? It sounds normal to me”", "wonder", "“I heard it from the street,” says Omar.")
    ),
    off: n(
      "The TV is dark. You don’t know which button it was.",
      c("Ask Omar to help with the captions", "caps", "He finds them in the menu. “There.”"),
      c("Leave it off and talk with Omar", "wonder", "“Were you mad?” he asks. “I said your name three times.”")
    ),
    caps: n(
      "The captions help. At dinner, you still ask Omar “What?” four times.",
      c("Tell him to look at me when he talks", "face", "He turns to you. It’s much easier."),
      c("“I think my hearing changed”", "wonder", "“I wondered about that,” says Omar. He says it kindly.")
    ),
    tense: n(
      "It’s quiet for a while. You feel bad about it.",
      c("“Sorry. I think I don’t hear well”", "wonder", "“It’s fine,” says Omar. “Thanks for telling me.”"),
      c("Watch in my room with headphones", "phones", "Nobody else hears it. You can turn it up a little."),
      c("Say nothing", "phones", "Omar goes to his room. You find your headphones.")
    ),
    wonder: n(
      "You think about it. People sound like they’re mumbling.",
      c("Ask for a hearing test", "test", "The clinic sends you to someone who checks ears."),
      c("Ask the doctor to look in my ears", "wax", "You go on Friday."),
      c("Not now", "face", "You ask people to look at you and slow down.")
    ),
    test: at(
      "clinic",
      "Two weeks later",
      n(
        "“You miss the high sounds,” she says. “Hearing aids could help. It’s up to you.”",
        c("Try them for a while", "aids", "They feel strange. You can hear a bird outside."),
        c("“Let me think about it”", "face", "“Take your time,” she says. She gives you a paper.")
      )
    ),
    wax: at(
      "clinic",
      "On Friday",
      n(
        "“There’s a lot of wax in there,” says the nurse. “May I clean it out?”",
        c("“Yes, go ahead”", "clear", "It feels funny. Then everything is louder."),
        c("“Tell me first what you’ll do”", "clear", "She shows you each step. Then she does it.")
      )
    ),
    aids: end("It takes a few weeks to get used to them. You can stop if they aren’t right for you."),
    clear: end("The TV goes back to where it was. It was only wax this time."),
    face: end("“Look at me, and one at a time, please.” People can do that for you."),
    phones: end("The house is quiet. If you keep missing words, a hearing test can tell you why.")
  });

  add("older", "old-slower", "The boxes got heavier", "warehouse", ["Pat"], "Work · You have done this job for 19 years.", {
    start: n(
      "Your back hurts by noon now. It didn’t use to. Pat asks, “Everything okay?”",
      c("“My back hurts when I lift”", "talk", "“Thanks for telling me,” says Pat. “Stop lifting for now.”", [
        "rush",
        "“Oh no. Can you finish this truck first?” asks Pat."
      ]),
      c("“I’m fine”", "fine", "Pat nods. You lift the next box."),
      c("Ask to talk later, in private", "talk", "Pat meets you in the office at two.")
    ),
    rush: n(
      "There are eleven boxes left on the truck.",
      c("“No. Lifting hurts me”", "talk", "Pat stops. “You’re right. I’ll get Kwame.”"),
      c("Do it with a cart and take breaks", "talk", "It takes longer. Your back is okay."),
      c("Lift all of them", "sore", "You finish. You can’t stand up straight.")
    ),
    fine: n(
      "At three, it hurts more.",
      c("Tell Pat now", "talk", "“I’m glad you said something,” says Pat."),
      c("Finish the day", "sore", "You go home and lie down.")
    ),
    sore: at(
      "home",
      "The next morning",
      n(
        "It’s hard to get out of bed.",
        c("Call in sick and call the doctor", "rest", "The nurse tells you what to do and when to come in."),
        c("Call Pat and say what happened", "talk", "“Stay home today,” says Pat. “Tomorrow we talk.”")
      )
    ),
    talk: at(
      "office",
      "",
      n(
        "“You know this place better than anyone,” says Pat. “What would work for you?”",
        c("“I could check orders instead”", "orders", "“You’d be good at that,” says Pat."),
        c("“I could show new people how it’s done”", "teach", "“They already ask you everything,” says Pat."),
        c("“The same job, with a lift table”", "table", "Pat writes it down. “I’ll ask for one.”"),
        c("“I don’t know yet”", "think", "“Then try two things this month,” says Pat.")
      ),
      ["Pat"]
    ),
    orders: end("You check the orders now. You find mistakes nobody else sees."),
    teach: end("On Monday, you show Sofia how to stack a pallet. Nineteen years is a lot to know."),
    table: end("The table lifts the box up to you. You asked for a change, and you kept your job."),
    think: end("You try the desk, and then the front door. You don’t have to decide today."),
    rest: end("You rest and get better. When you go back, you can ask for work that doesn’t hurt.")
  });

  add("older", "old-stop", "Do I want to stop working?", "store", ["Walt"], "Work · People keep asking when you will retire.", {
    start: n(
      "“When will you retire?” asks a customer. It’s the third time this week.",
      c("“When I feel like it”", "walt", "She laughs. “Good answer!”"),
      c("“I’ve been thinking about it”", "walt", "“Me, too,” she says.", [
        "push",
        "“You should! You’ve earned it,” she says. She goes on and on."
      ]),
      c("“I’d rather not talk about that”", "walt", "“Oh, sorry,” she says.")
    ),
    push: n(
      "She’s telling you what you should do. You haven’t decided.",
      c("“It’s my choice. I’ll think about it”", "walt", "“Of course,” she says."),
      c("Smile, and ring up her things", "walt", "She pays and waves.")
    ),
    walt: n(
      "At the break, you ask yourself what you like about work.",
      c("The people", "ask", "You’d miss them. You wouldn’t miss Saturdays."),
      c("The money", "ask", "You use it for your trips."),
      c("I don’t like it much any more", "ask", "That’s good to know. You’re tired most days.")
    ),
    ask: n(
      "Walt sits down with you. “It’s not all or nothing,” he says.",
      c("“Could I work fewer days?”", "less", "“Sure. How many?” asks Walt.", ["half", "“I’d have to ask,” says Walt. “I can’t promise.”"]),
      c("“What happens to my money if I stop?”", "money", "“Find out before you decide,” says Walt. “It’s different for everyone.”"),
      c("“I want to keep working”", "stay", "“Then you stay,” says Walt.")
    ),
    half: n(
      "A few days later, Walt says, “They said yes to three days. Not two.”",
      c("Take the three days", "less", "You both write it down."),
      c("Stay as I am", "stay", "“Okay. Ask me again any time,” says Walt.")
    ),
    money: at(
      "office",
      "The week after",
      n(
        "A benefits planner goes over your numbers with you. “Here is each way, side by side,” she says.",
        c("Choose fewer days", "less", "Your money changes a little. You can still take your trip."),
        c("Choose a last day in June", "last", "She writes down who you need to tell."),
        c("Take the paper home", "home", "“There’s no hurry,” she says.")
      )
    ),
    less: end("You work three days now. On Tuesdays, you paint."),
    last: end("There’s a cake, and people say nice things. You already signed up for the garden club."),
    stay: end("You stay. If someone asks again, you know what to say."),
    home: end("The paper is on your table. You can decide next month, or next year.")
  });

  add("older", "old-cane", "A cane? Me?", "street", ["Ray"], "Walking with Ray · Your legs feel wobbly.", {
    start: n(
      "You grab a fence so you don’t fall. “You okay?” asks Ray.",
      c("“I’ve been wobbly lately”", "bench", "“Let’s sit down for a minute,” says Ray."),
      c("“I tripped. It’s nothing”", "again", "You both look down. There’s nothing on the ground.", [
        "bench",
        "“That’s what my dad said,” says Ray. “Let’s sit.”"
      ]),
      c("Hold on and rest first", "bench", "You breathe. Ray waits with you.")
    ),
    again: n(
      "Near the corner, it happens again.",
      c("Tell Ray the truth", "bench", "“I’m glad you told me,” says Ray."),
      c("Ask to go home", "bench", "“Sure. We’ll go slowly,” says Ray.")
    ),
    bench: n(
      "“My aunt uses a cane,” says Ray. “She goes everywhere.”",
      c("“Canes are for old people”", "feel", "“She says it’s for people who want to go places,” says Ray."),
      c("“I’ll ask my doctor why I’m wobbly”", "doctor", "“Good. There can be a lot of reasons,” says Ray."),
      c("“I don’t want to talk about it”", "feel", "“Okay,” says Ray. You watch the birds.")
    ),
    feel: at(
      "home",
      "That evening",
      n(
        "You think about it. You stayed home from the market last week, too.",
        c("Call the doctor", "doctor", "They have a time on Thursday."),
        c("Ask Ray to walk with me on market day", "friend", "“I’ll be there at ten,” he writes."),
        c("Stay home for now", "stayed", "You watch a show. You do miss the market.")
      )
    ),
    doctor: at(
      "clinic",
      "On Thursday",
      n(
        "“One of your medicines can make people dizzy,” says Riley. “I’ll check that. A cane could help, too.”",
        c("Try a cane here", "cane", "She sets it to your height and shows you which hand."),
        c("“Fix the medicine first”", "medicine", "“That makes sense,” says Riley. “Come back in two weeks.”"),
        c("“What else could help?”", "strong", "“Exercises for your legs, and good shoes,” says Riley.")
      ),
      ["Riley"]
    ),
    cane: end("You pick a green one. On market day, you walk the whole street."),
    medicine: end("Two weeks later, you’re steadier. You were right to ask first."),
    strong: end("You do the exercises with the radio on. Your legs feel stronger every week."),
    friend: end("You go together and hold his arm at the curb. The doctor can still find out why."),
    stayed: end("Not today. If you feel wobbly again, tell your doctor. It’s often something they can help with.")
  });

  add("older", "old-sweetie", "“Aren’t you cute!”", "cafe", ["Taylor"], "Café counter · Someone new works here.", {
    start: n(
      "“Hi, sweetie! Aren’t you cute!” says Taylor. She talks to you like you’re a child.",
      c("“Please call me by my name”", "name", "“Oh! Sorry. What’s your name?” asks Taylor.", [
        "joke",
        "“Aw! So serious!” says Taylor. She laughs."
      ]),
      c("Order, and don’t say anything", "order", "“Good job!” says Taylor. You only asked for tea."),
      c("Look at her and wait", "name", "She stops. “Um. What can I get you?”")
    ),
    joke: n(
      "She’s laughing. You aren’t.",
      c("“I’m not joking. I’m an adult”", "name", "Her face gets red. “You’re right. I’m sorry.”"),
      c("Ask to talk to the manager", "manager", "Mei comes out from the back."),
      c("Leave", "left", "You walk out. You feel angry.")
    ),
    order: n(
      "She puts your tea down. “Careful, honey, it’s hot!”",
      c("“I know. I drink tea every day”", "name", "“Right,” says Taylor. “Of course you do.”"),
      c("Talk to Mei about it", "manager", "Mei listens and nods."),
      c("Take my tea and go", "left", "The tea is good. The rest wasn’t.")
    ),
    name: n(
      "You tell her your name. “I thought I was being nice,” she says.",
      c("“You can be nice and use my name”", "good", "“I can do that,” says Taylor."),
      c("“It makes me feel small”", "good", "She nods. “Thanks for telling me.”"),
      c("“Okay” and sit down", "sat", "She brings your tea to your table.")
    ),
    manager: n(
      "“Thank you,” says Mei. “I’ll talk with her. Do you want to be there?”",
      c("“Yes”", "good", "You tell Taylor yourself. She says she’s sorry."),
      c("“No, you do it”", "sat", "“I’ll take care of it,” says Mei.")
    ),
    left: at(
      "street",
      "",
      n(
        "You’re outside. It still bothers you.",
        c("Call Mei later", "called", "“I’m sorry that happened,” says Mei. “I’ll talk with her today.”"),
        c("Tell a friend about it", "friend", "“That happened to me at the bank!” says Rosa.")
      )
    ),
    good: end("The next day, she says your name. It sounds much better."),
    sat: end("You drink your tea. You showed her how you want to be treated."),
    called: end("You can go back when you want to. Mei knows what happened."),
    friend: end("It helps to tell someone. You could think of a sentence for next time.")
  });

  add("older", "old-forget", "The pot on the stove", "kitchen", ["Rosa"], "Kitchen · Something smells burned.", {
    start: n(
      "The pot is black and smoky. You forgot it. It’s the second time this month.",
      c("Turn off the stove and open a window", "air", "The smoke goes out slowly."),
      c("Put a lid on it and turn off the stove", "air", "There’s no fire. The pot is ruined.")
    ),
    air: n(
      "Rosa comes over later. “What’s that smell?” she asks.",
      c("“I forgot a pot. Again”", "talk", "“That’s scary,” says Rosa. “Are you okay?”"),
      c("“Nothing”", "hide", "Rosa looks at the pot in the trash.", ["talk", "“It’s okay,” says Rosa. “I burned rice last week.”"]),
      c("“It was old anyway”", "hide", "Rosa smiles, but she looks worried.")
    ),
    hide: n(
      "You don’t want anyone to say you can’t cook.",
      c("Tell Rosa that", "talk", "“I won’t say that,” she says. “Let’s make it safer.”"),
      c("Keep it to myself for now", "alone", "Rosa goes home. You think about it.")
    ),
    alone: n(
      "You want it to be safe, and you want to keep cooking.",
      c("Set a timer every time", "timer", "You put a loud one next to the stove."),
      c("Write down when I forget things", "notes", "You keep a small list for two weeks.")
    ),
    talk: n(
      "“Did you forget other things, too?” asks Rosa.",
      c("“Only small things, like names”", "timer", "“Me, too,” says Rosa. You buy a loud timer together."),
      c("“I got lost on my own street”", "doctor", "“Then let’s call your doctor,” says Rosa. “I’ll sit with you.”"),
      c("“I sleep badly, so I’m tired”", "notes", "“That can do it,” says Rosa. “Tell your doctor that, too.”")
    ),
    doctor: at(
      "clinic",
      "The same week",
      n(
        "“I’m glad you came in,” says Riley. “Many things can make people forget. Some are easy to treat.”",
        c("Do the checks today", "checks", "She asks questions and takes some blood."),
        c("Ask Rosa to stay in the room", "checks", "Rosa holds your coat and writes things down.")
      ),
      ["Riley", "Rosa"]
    ),
    timer: end("The timer rings, and you’re back in the kitchen. You still make the best soup."),
    notes: end("The list helps your doctor see what’s going on. You can bring it to your next visit."),
    checks: end("Now someone is finding out why. You didn’t have to do it alone.")
  });

  add("older", "old-night", "Up three times a night", "home", ["Player"], "3 AM · You need the bathroom again.", {
    start: n(
      "It’s dark. You need to go to the bathroom. There are shoes on the floor somewhere.",
      c("Turn on the lamp first", "safe", "You see the shoes. You step around them.", [
        "bulb",
        "The lamp doesn’t come on. The bulb is dead."
      ]),
      c("Walk in the dark, hand on the wall", "trip", "Your foot hits a shoe. You grab the door."),
      c("Sit up slowly, then stand", "safe", "You wait until you feel steady. That’s smart at night.")
    ),
    bulb: n(
      "It’s still dark.",
      c("Use the light on my phone", "safe", "That’s bright enough."),
      c("Go without a light", "trip", "Ow! Your toe hits the bed.")
    ),
    trip: n(
      "You didn’t fall, but it was close. Your heart beats fast.",
      c("Sit down on the bed for a minute", "safe", "You breathe. Then you go, with the light on."),
      c("Move the shoes away now", "safe", "The floor is clear.")
    ),
    safe: at(
      "kitchen",
      "In the morning",
      n(
        "You’re tired. It has been like this for weeks.",
        c("Put little night lights in the hall", "lights", "They turn on when it gets dark."),
        c("Tell my doctor I get up so often", "doctor", "“Good that you called,” says the nurse. “Come in on Monday.”"),
        c("Drink less before bed", "drink", "You have your last tea at six.")
      )
    ),
    drink: at(
      "home",
      "A week later",
      n(
        "You get up two times now, not three.",
        c("Keep doing it, and add night lights", "lights", "You can see the way now."),
        c("Ask my doctor about it", "doctor", "You make a list of when you get up.")
      )
    ),
    doctor: at(
      "clinic",
      "On Monday",
      n(
        "“This is common,” says Riley. “It can also be a sign of something we can treat.”",
        c("Answer her questions", "answers", "Some are private. She closes the door first."),
        c("Give her my list", "answers", "“This is a big help,” says Riley."),
        c("“I don’t want to talk about it today”", "later", "“That’s fine,” says Riley. “Come back when you’re ready.”")
      ),
      ["Riley"]
    ),
    lights: end("You see where you’re going. If it goes on, your doctor can find out why."),
    answers: end("She finds something that helps. You sleep until five."),
    later: end("You got a paper to write down when you get up. You can bring it next time.")
  });

  add("livewith", "lw-ask", "Should we live together?", "restaurant", ["Jordan"], "Dinner · You have been together for two years.", {
    start: n(
      "“I’ve been thinking,” says Jordan. “What if we lived together?”",
      c("“I’d like that”", "how", "Jordan smiles all over his face."),
      c("“I need time to think”", "time", "“Of course,” he says.", ["hurt", "Jordan looks down. “I thought you’d be happy.”"]),
      c("“I like it how it is”", "asis", "“Oh,” says Jordan. He turns his glass around.")
    ),
    hurt: n(
      "He looks sad. You still need time.",
      c("“I love you. It’s a big step”", "time", "“You’re right. It is,” he says."),
      c("“I’ll tell you on Sunday”", "time", "“Okay. Sunday,” says Jordan.")
    ),
    asis: n(
      "“Is it about me?” he asks.",
      c("“No. I like having my own place”", "own", "“I get that,” says Jordan."),
      c("“I don’t know. Can we talk about it?”", "time", "“Yes. Let’s talk,” he says.")
    ),
    time: at(
      "home",
      "A few days later",
      n(
        "You make two lists: what would be nice, and what worries you.",
        c("Show Jordan my lists", "how", "He made one, too. You laugh about it."),
        c("Talk to someone I trust first", "trusted", "“What do you want?” asks Rosa. She doesn’t tell you what to do."),
        c("Try it for a weekend", "weekend", "Jordan brings a bag and his own pillow.")
      )
    ),
    trusted: n(
      "You say it out loud. It helps.",
      c("I want to do it", "how", "You call Jordan. He says, “Really?”"),
      c("I want to wait a year", "own", "“We can wait,” says Jordan. “I’m not going anywhere.”")
    ),
    weekend: n(
      "It’s Sunday night. How was it?",
      c("Nice, and a bit loud", "how", "“I can sing more quietly,” says Jordan."),
      c("Too much for me right now", "own", "“Thanks for trying it,” he says.")
    ),
    how: n(
      "“What do we need to find out first?” asks Jordan.",
      c("The cost, and what it does to our benefits", "money", "You write down who to ask."),
      c("Where we would live", "place", "He wants to be near the park. You want an elevator."),
      c("What we each need at home", "needs", "You need quiet mornings. He needs a place for his guitar.")
    ),
    money: end("You’ll ask before you sign anything. Planning it together is a good start."),
    place: end("You look at two places next week. You can both say yes or no."),
    needs: end("You know what matters to each of you now. That makes the rest easier."),
    own: end("You’re still a couple. Two people can love each other from two addresses.")
  });

  add("livewith", "lw-team", "My team has questions", "office", ["Dana", "Jordan"], "Meeting · You want to live with Jordan.", {
    start: n(
      "“We’re moving in together,” you say. It gets quiet. “Are you sure?” asks Dana.",
      c("“Yes. I’m not asking for permission”", "plan", "Dana nods. “You’re right. It’s your life.”", [
        "risk",
        "“I hear you,” says Dana. “I’m still worried.”"
      ]),
      c("“What are you worried about?”", "risk", "“Money, mostly,” says Dana. “And what if you argue?”"),
      c("“I’m sure about Jordan. I need help with the rest”", "plan", "“We can do that,” says Dana.")
    ),
    risk: n(
      "Dana is worried about what could go wrong.",
      c("“Let’s make a plan for that”", "plan", "She gets a pen. You start a list."),
      c("“Everyone who moves in takes a risk”", "plan", "Dana laughs. “That’s true. I did, too.”"),
      c("“I want Jordan here for this”", "jordan", "Dana calls Jordan. He comes in ten minutes.")
    ),
    jordan: n(
      "Jordan sits next to you. “What do you need to know?” he asks.",
      c("Go through the worries one by one", "plan", "It’s a shorter list than you thought."),
      c("“We’ve got this. We’ll call if we need you”", "own", "Dana smiles. “Okay. Call me.”")
    ),
    plan: n(
      "“What help do you want at the new place?” asks Dana.",
      c("The same help, at a new address", "same", "She writes down who comes and when."),
      c("Less help. Jordan and I will share things", "less", "“We can try that for a month,” says Dana."),
      c("Help for me, not for us as a couple", "private", "“Got it. I knock, and I wait,” says Dana.")
    ),
    same: end("Your plan says it now. You move on the first of the month."),
    less: end("After a month, you’ll look at it again. You can always change it."),
    private: end("It’s your home and your relationship. Your team works around that."),
    own: end("You told them, and you listened. The choice is still yours.")
  });

  add("livewith", "lw-money", "Who pays for what?", "kitchen", ["Jordan"], "Kitchen table · Rent, food, power, internet.", {
    start: n(
      "Jordan earns more than you do. “Half and half?” he asks.",
      c("“Half is too much for me”", "fair", "“Okay. What would work?” he asks.", [
        "math",
        "“But half is fair,” says Jordan. He looks at the paper."
      ]),
      c("“Okay, half”", "tight", "You count at home. There’s $12 left for the week."),
      c("“Let’s write down what we each have”", "math", "You both put your numbers on the table.")
    ),
    tight: n(
      "Twelve dollars isn’t enough.",
      c("Tell Jordan the truth", "fair", "“I didn’t know,” he says. “Let’s fix it.”"),
      c("Say nothing and skip lunch", "skip", "On Thursday, you feel dizzy at work.")
    ),
    skip: n(
      "This can’t go on.",
      c("Tell Jordan tonight", "fair", "“Why didn’t you say so?” He gives you a hug."),
      c("Ask Dana to look at the numbers", "math", "She helps you put it all on one page.")
    ),
    math: n(
      "On paper, it’s easy to see. Your half is most of your money.",
      c("“You pay the rent. I pay for food”", "fair", "“That comes out right,” says Jordan."),
      c("“Everyone pays the same part of what they have”", "part", "It takes some math. Then it fits.")
    ),
    fair: n(
      "You have a plan. There’s one more thing: some benefits change when someone moves in.",
      c("Ask Social Security before we move", "asked", "You call together. They tell you what to report."),
      c("Ask a benefits planner to look at it", "asked", "She shows you both ways on paper."),
      c("Find out later", "later", "You put a note on the fridge."),
      c("“Let’s look at the numbers again in three months”", "again", "Jordan puts it on the calendar.")
    ),
    part: n(
      "It fits for both of you. “Do your benefits change when I move in?” asks Jordan.",
      c("“I’ll ask before we sign”", "asked", "You write down the question and the number."),
      c("“I don’t know. Let’s ask together”", "asked", "You call on Monday morning.")
    ),
    asked: end("Now you know the real numbers. No surprises in the mail."),
    again: end("A plan can change when your life changes. Ask about your benefits before the first month, though."),
    later: end("Don’t wait too long. If you get SSI, you have to report it when someone moves in.")
  });

  add("livewith", "lw-things", "Two couches, one room", "home", ["Jordan"], "Moving day · His couch, and your couch.", {
    start: n(
      "Jordan’s couch is brown and huge. Yours is green. Only one fits.",
      c("“I want to keep mine”", "mine", "“But mine is so soft!” says Jordan."),
      c("Sit on both, then pick", "sit", "You sit on each one for five minutes."),
      c("“We can use yours”", "his", "“Really?” He’s happy. You look at your green couch.", [
        "sit",
        "“Are you sure?” he asks. “Sit down first.”"
      ])
    ),
    mine: n(
      "You both want your own couch.",
      c("“You pick the couch. I pick the bed”", "trade", "“Deal,” says Jordan."),
      c("“Mine here, and yours in the bedroom?”", "both", "You measure. It fits by one inch."),
      c("Take a break and eat something", "sit", "It’s easier after a sandwich.")
    ),
    sit: n(
      "His is softer. Yours is easier to get up from.",
      c("Keep mine. I can get up on my own", "easy", "“That matters more,” says Jordan."),
      c("Keep his, and put it on blocks", "blocks", "It’s higher now. You can get up."),
      c("Sell both and buy one we both like", "newone", "You find one at the thrift store.")
    ),
    his: n(
      "You feel a bit sad about yours.",
      c("Say so", "both", "“Then let’s find a place for it,” says Jordan."),
      c("Give it to a friend who needs one", "gave", "Omar carries it down. He loves it.")
    ),
    trade: end("You sleep in your own bed, on his side of town. Everyone got something."),
    both: end("There’s not much room to walk. It feels like home for both of you."),
    easy: end("The green couch stays. It’s good to say what your body needs."),
    blocks: end("Soft and high. That worked out."),
    newone: end("It’s orange. Nobody had it before. It belongs to both of you."),
    gave: end("You can visit it. Omar always has tea.")
  });

  add("livewith", "lw-habits", "The light stays on", "home", ["Jordan"], "The first week · It’s 11 PM.", {
    start: n(
      "You need the dark to sleep. Jordan reads in bed with the big lamp on.",
      c("“Could you turn off the light?”", "ask", "“Sure, two more pages,” he says.", [
        "pages",
        "“One more chapter,” he says. He says it again at midnight."
      ]),
      c("Pull the blanket over my head", "hot", "It’s dark, and very hot."),
      c("Sleep on the couch", "couch", "It’s dark there. Your neck hurts.")
    ),
    pages: n(
      "It’s midnight. You get up at six.",
      c("“I need to sleep now. Please stop”", "ask", "He closes the book. “Sorry. I forget the time.”"),
      c("Take my pillow to the couch", "couch", "He looks up. “Where are you going?”")
    ),
    hot: n(
      "You can’t sleep like this.",
      c("Tell him", "ask", "“Oh! Why didn’t you say so?” he says."),
      c("Move to the couch", "couch", "You sleep a little.")
    ),
    couch: n(
      "In the morning, Jordan says, “Did I do something wrong?”",
      c("“The light kept me awake”", "ask", "“Then let’s fix the light,” he says."),
      c("“I like sleeping alone some nights”", "nights", "He thinks about it. “That’s okay with me.”")
    ),
    ask: n(
      "Every night will be like this if you don’t find a way.",
      c("A small light on his book", "small", "It only lights up the page."),
      c("A sleep mask for me", "mask", "It’s soft and dark."),
      c("He reads in the living room", "living", "He comes to bed when he’s done.")
    ),
    small: end("He reads. You sleep. It cost nine dollars."),
    mask: end("You look like a movie star. You sleep like a stone."),
    living: end("You both get what you need. You say good night first."),
    nights: end("Two nights apart, five together. Lots of couples do it their own way.")
  });

  add("livewith", "lw-alone", "I need an hour alone", "home", ["Jordan"], "After work · You’re tired of talking.", {
    start: n(
      "You come home. Jordan starts to tell you about his day right away.",
      c("“I need an hour alone first”", "ok", "“Okay. See you at six,” he says.", ["hurt", "“Are you mad at me?” he asks."]),
      c("Listen, even though I can’t", "snap", "After ten minutes, you snap, “Stop talking!”"),
      c("Go in and close the door", "door", "He stands in the hall. He doesn’t know what happened.")
    ),
    hurt: n(
      "He looks worried.",
      c("“No. I’m full of noise. It’s not you”", "ok", "“Oh. That makes sense,” he says."),
      c("Show my card: “I need quiet”", "ok", "He reads it and nods.")
    ),
    snap: n(
      "It’s very quiet now. Jordan looks hurt.",
      c("“I’m sorry. I need quiet after work”", "ok", "“Say that next time,” he says. “I can wait.”"),
      c("Go to my room and talk later", "door", "You both need a minute.")
    ),
    door: n(
      "An hour later, you feel better.",
      c("Tell him why I closed the door", "ok", "“I thought you were angry,” says Jordan."),
      c("Make dinner together", "dinner", "You cut the onions. You talk a little.")
    ),
    ok: n(
      "How could it work every day?",
      c("One quiet hour, then we talk", "hour", "He takes a walk while you rest."),
      c("A sign on the door", "sign", "One side says “Quiet.” One side says “Come in.”"),
      c("Decide each day", "daily", "“Quiet or company?” he’ll ask.")
    ),
    dinner: end("You didn’t say it yet. You could tell him what you need tomorrow."),
    hour: end("At six, you want to hear about his day. That’s nicer for both of you."),
    sign: end("No long talks about it. The sign says it for you."),
    daily: end("Some days it’s company. You both know it’s fine to ask.")
  });

  add("livewith", "lw-guests", "His friends are here again", "home", ["Jordan", "Alex", "Kwame"], "Third night this week · It’s loud.", {
    start: n(
      "Alex and Kwame are on the couch. The game is on. You have to get up early.",
      c("Ask Jordan to come to the kitchen", "kitchen", "“What’s up?” he asks. It’s quieter here."),
      c("“Everybody out!”", "out", "They leave fast. Jordan’s face is red."),
      c("Go to bed and put in earplugs", "bed", "You still hear them shout.", [
        "kitchen",
        "Jordan looks in. “Is it too loud? Come here a second.”"
      ])
    ),
    out: n(
      "“Those are my friends,” says Jordan. “You could have asked me.”",
      c("“You’re right. I was so tired”", "rule", "“And I didn’t think,” he says."),
      c("“You didn’t ask me, either”", "rule", "He thinks. “That’s true.”")
    ),
    bed: n(
      "It’s eleven, and they’re still here.",
      c("Text Jordan: “Too loud. I can’t sleep”", "kitchen", "The TV goes quiet. He comes in."),
      c("Say it tomorrow", "rule", "You’re tired at work. You talk at dinner.")
    ),
    kitchen: n(
      "“It’s the third night,” you say. “I live here, too.”",
      c("“Could they go home at ten?”", "ten", "“That’s fair,” he says. He tells them."),
      c("“Could you go to Kwame’s tonight?”", "kwame", "They take the chips with them."),
      c("“Ask me before they come over”", "rule", "“Okay. I will,” says Jordan.")
    ),
    rule: n(
      "You make a house rule together.",
      c("Friends on Fridays", "friday", "You write it on the calendar."),
      c("Text first, every time", "text", "“And you can say no,” says Jordan."),
      c("Quiet after ten", "ten", "It goes for your friends, too.")
    ),
    ten: end("At ten, it’s quiet. You even say good night to them."),
    kwame: end("The house is yours tonight. You sleep right away."),
    friday: end("On Friday, you make popcorn for everyone. You sleep late on Saturday."),
    text: end("“Can Alex come over?” he writes. This time, you say yes.")
  });

  add(
    "livewith",
    "lw-ending",
    "This isn’t working for me",
    "home",
    ["Jordan", "Rosa"],
    "Eight months later · You don’t feel good at home.",
    {
      start: n(
        "You argue every day. You’ve tried to fix it. You stay at work late so you don’t have to go home.",
        c("Tell Jordan how I feel", "tell", "“I’ve felt it, too,” he says quietly.", [
          "angry",
          "“So it’s all my fault?” he says. His voice is loud."
        ]),
        c("Talk to Rosa first", "rosa", "She makes tea. She listens for a long time."),
        c("Write it down first", "tell", "You read it to him. It’s easier than talking.")
      ),
      angry: n(
        "He’s loud. You don’t feel good in this room.",
        c("“I’ll talk when we’re calm”", "rosa", "You take your coat and go to Rosa’s."),
        c("Leave right away", "rosa", "You go to Rosa’s. You feel better there."),
        c("“I’m not blaming you”", "tell", "He sits down. “Okay. I’m sorry I shouted.”")
      ),
      rosa: at(
        "cafe",
        "",
        n(
          "“Do you feel safe at home?” asks Rosa.",
          c("“Yes. I’m just unhappy”", "tell", "“Then you can take your time,” she says."),
          c("“No. Sometimes I’m scared of him”", "scared", "“You don’t have to go back tonight,” says Rosa.")
        ),
        ["Rosa"]
      ),
      scared: n(
        "Rosa stays next to you.",
        c("Stay with Rosa and call for help", "safe", "You call a helpline together. They know what to do next."),
        c("Tell Dana today", "safe", "Dana comes right away. “You’re not alone with this.”")
      ),
      tell: n(
        "“What do you want to do?” asks Jordan.",
        c("Move out, and stay friends", "move", "You both cry a little."),
        c("Get help to talk it through", "helper", "Someone at the center helps couples talk."),
        c("Live apart, and see how it feels", "apart", "“Maybe that’s better for us,” says Jordan.")
      ),
      move: end("You find a place, step by step. You check your name on the lease and tell your benefits office."),
      helper: end("You go four times. Some things get better. You can still change your mind."),
      apart: end("You have your own door again. On Sundays, you have lunch together."),
      safe: end("You’re safe tonight. The rest can wait until tomorrow. Being scared at home is never your fault.")
    }
  );
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesYears;
