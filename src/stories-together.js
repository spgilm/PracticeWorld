/** stories-together.js — Getting along: invitations, a changed mind, different paces, space, dates, endings, family, bullying,
 * helping a friend and missing someone (roadmap items 351–362). Same shape as job-community.js.
 * Everyone can say no at any time, and nobody is blamed for what someone else did. */
const storiesTogether = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, time, with: who });
  const end = text => ({ text, end: true });
  const groups = [
    [
      "together",
      "Getting along",
      "Invite someone, hear a no, give and get space, and say what you want.",
      "You can stop a story at any time. If someone is hurting you, tell someone you trust. In danger, call 911."
    ]
  ];
  const list = [];
  /** Adds one story to the list, with its id, group, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes, group = "together") =>
    list.push({
      id: "skill-" + id,
      group,
      title,
      setting,
      cast,
      card,
      start: "start",
      nodes,
      // Missing someone is a hard topic: it is there to open, and Home never offers it.
      ...(group === "loss" ? { quiet: true } : {})
    });

  add("tg-invite", "Would you like to come?", "cafe", ["Jordan"], "Saturday · Free movie in the park. You’d like to go with Jordan.", {
    start: n(
      "Jordan is on a break. You’ve talked a few times. You like him.",
      c("“There’s a movie on Saturday. Want to come?”", "yes", "“I’d love to,” says Jordan. “What time?”", [
        "no",
        "“I can’t on Saturday,” says Jordan."
      ]),
      c("Show him the poster on my phone", "yes", "“Oh, I like that one!” says Jordan."),
      c("Say nothing today", "wait", "You go home. You think about it all evening.")
    ),
    no: n(
      "He smiles, but he doesn’t say why.",
      c("“Okay. Maybe another time”", "later", "“Maybe,” says Jordan. “Thanks for asking me.”"),
      c("“How about Sunday, then?”", "sunday", "“Hmm,” says Jordan. “I’m not sure about Sunday.”"),
      c("“Why not?”", "why", "Jordan looks at his cup.")
    ),
    why: n(
      "“I just can’t,” he says. He seems uncomfortable.",
      c("“That’s fine. You don’t have to say why”", "later", "“Thank you,” he says. He looks relieved."),
      c("Talk about something else", "later", "“Did you see the big dog outside?” you ask. He laughs.")
    ),
    sunday: n(
      "You asked twice. He isn’t saying yes.",
      c("“No problem. You know where to find me”", "later", "“I do,” says Jordan."),
      c("“Come on, it’ll be fun!”", "push", "“I said I don’t know,” says Jordan. His voice is short.")
    ),
    push: n(
      "It got quiet between you.",
      c("“Sorry. I asked too many times”", "later", "“It’s okay,” he says. “Thanks for saying that.”"),
      c("Go back to my table", "space", "You both need a minute.")
    ),
    yes: n(
      "“Can my cousin come, too?” he asks.",
      c("“Sure”", "three", "“Great! He brings good snacks,” says Jordan."),
      c("“I’d like it to be just us”", "just", "Jordan thinks about it. “Okay,” he says. “Just us, then.”", [
        "three",
        "“I’d feel better with him there,” says Jordan. “Okay, all three,” you say."
      ]),
      c("“Let me think about it”", "three", "In the evening, you text him: “Yes, bring him.”")
    ),
    wait: {
      ...n(
        "Jordan is there again. The movie is tomorrow.",
        c("Ask him now", "yes", "“Tomorrow? Yes!” says Jordan. “I have no plans.”", ["no", "“I just made plans,” says Jordan. “Sorry.”"]),
        c("Go on my own", "alone", "You don’t need company to see a movie.")
      ),
      time: "On Friday"
    },
    later: end("You asked, and you took the no kindly. You can still be friends."),
    space: end("The next day, Jordan says hello first. A small mix-up doesn’t end everything."),
    three: end("Three people, one blanket, good snacks. You had a nice night."),
    just: end("You two watch the movie and talk about it all the way to the bus."),
    alone: end("You see the movie from the front row. You tell Jordan about it on Monday.")
  });

  add("tg-changed", "Yes, and then no", "centerhall", ["Lena"], "Dance night · Slow song. You asked Lena to dance. She said yes.", {
    start: n(
      "You’re dancing, hand in hand. Then Lena lets go of your hand.",
      c("Stop, and ask “Is this okay?”", "ask", "“I need a break,” says Lena.", [
        "unsure",
        "Lena looks at the floor. She doesn’t say anything."
      ]),
      c("Take her hand again", "pulled", "She pulls it back. “No,” she says."),
      c("Give her space and keep dancing on my own", "ask", "Lena breathes out. “Thanks,” she says.")
    ),
    unsure: n(
      "No answer isn’t a yes.",
      c("Take a step back", "ask", "“Thanks,” she says after a while. “It was too close for me.”"),
      c("“Do you want to sit down?”", "sit", "She nods. You sit with a chair between you."),
      c("“You said yes before!”", "pulled", "“I changed my mind,” says Lena.")
    ),
    pulled: n(
      "She said no. She said yes before, and now it’s no.",
      c("“Okay. I’m sorry”", "sit", "“It’s okay,” she says. “I just don’t want to hold hands.”"),
      c("Walk away and calm down", "alone", "Your face feels hot. You go and get some water."),
      c("Ask her what she would like", "sit", "“To sit,” says Lena.")
    ),
    ask: n(
      "“Can we just talk?” asks Lena.",
      c("“Sure”", "sit", "You find two chairs near the door."),
      c("“I’d like to dance some more. I’ll find you later”", "both", "“Good,” says Lena. “I’ll be by the snacks.”"),
      c("“Did I do something wrong?”", "sit", "“No,” says Lena. “I just changed my mind. I do that.”")
    ),
    sit: n(
      "A fast song comes on. Lena’s foot taps.",
      c("Ask “Would you like to dance to this one?”", "again", "“Yes! No hands,” she says.", [
        "talk",
        "“No, I like sitting here with you,” says Lena."
      ]),
      c("Keep talking", "talk", "She tells you about her new job.")
    ),
    alone: {
      ...n(
        "You feel better. Lena is by the snacks.",
        c("Tell her I’m sorry I took her hand again", "talk", "“Thanks,” says Lena. “That means a lot.”"),
        c("Go home. It’s been a long day", "home", "You text her: “Sorry about before.” She sends a thumbs-up.")
      ),
      time: "Ten minutes later",
      with: ["Player"]
    },
    again: end("You both jump around with your hands in the air. A yes to one thing isn’t a yes to all of it."),
    talk: end("You had a good evening. People can change their mind at any time, and so can you."),
    both: end("You dance, she eats cake, and you walk to the bus together."),
    home: end("You stopped, and you said sorry. Next time will be easier.")
  });

  add("tg-pace", "She doesn’t text back", "home", ["Player"], "Phone · You sent Morgan five messages today. She answered none.", {
    start: n(
      "It’s eight in the evening. Your last message says “Hello???”",
      c("Put my phone away until tomorrow", "morning", "You watch a show. It’s hard not to look.", [
        "call",
        "At ten, your phone rings. It’s Morgan."
      ]),
      c("Send one more: “Are you mad at me?”", "six", "That makes six."),
      c("Ask a friend what they think", "friend", "“How often does she text you?” asks your friend.")
    ),
    six: n(
      "She writes back: “I was at work. My phone was off. Six messages is a lot for me.”",
      c("“Sorry. How many is okay?”", "talk", "“One is great,” she writes. “I’ll answer when I can.”"),
      c("“I was worried”", "talk", "“I get that,” she writes. “I’m just slow with texts.”"),
      c("Not answer", "quiet", "You feel embarrassed. You turn the phone over.")
    ),
    friend: n(
      "“About twice a week,” you say.",
      c("“Maybe that’s how much she likes”", "morning", "“Could be,” says your friend. “It doesn’t mean she doesn’t like you.”"),
      c("Text my friend instead tonight", "others", "You two send each other pictures of dogs until ten.")
    ),
    morning: {
      ...n(
        "Morgan wrote back: “Hi! Busy day. How are you?”",
        c("Answer, and ask how she likes to keep in touch", "talk", "“I like calls on Sunday,” she writes. “Texts make me tired.”"),
        c("Tell her I like more texts than that", "talk", "“I can do a good-night picture,” she writes. “Not more. Okay?”"),
        c("Send ten messages about my day", "slow", "She sends one smile.")
      ),
      time: "The next morning"
    },
    call: n(
      "“I just saw your texts,” says Morgan. “I’m fine! I’m just not a texter.”",
      c("“How about a call on Sundays?”", "sunday", "“Perfect,” she says."),
      c("“Okay. I’ll text less”", "talk", "“And I’ll try to answer more,” she says.")
    ),
    slow: n(
      "Two people can want different amounts.",
      c("Wait for her to write next", "sunday", "On Sunday, she calls you."),
      c("Find more people to talk to", "others", "The art club has a group chat. It never stops.")
    ),
    quiet: {
      ...n(
        "Nobody has written. You miss her.",
        c("Send one message: “Sorry about the six texts”", "talk", "“No worries,” she writes. “Coffee on Friday?”"),
        c("Give it more time", "sunday", "On Sunday, she calls. “I missed you,” she says.")
      ),
      time: "Three days later"
    },
    talk: end("Now you know what works for both of you. Fewer texts can still be a good friendship."),
    sunday: end("Every Sunday at five, your phone rings. You save up your stories for it."),
    others: end("Different friends are good for different things. Morgan writes on Thursday.")
  });

  add("tg-meant", "We meant different places", "cafe", ["Player"], "Plan · “See you at the café at three!” It’s 3:20. Omar isn’t here.", {
    start: n(
      "You’ve been waiting for 20 minutes. Your tea is cold.",
      c("Text “I’m at the café. Where are you?”", "found", "“I’m at the café, too!” writes Omar. “The one by the station.”", [
        "battery",
        "Your phone goes dark. The battery is empty."
      ]),
      c("Wait a bit longer", "later", "Ten more minutes. Nobody comes."),
      c("Go home. He forgot me", "home", "You feel sad and a little angry.")
    ),
    battery: n(
      "You can’t call him.",
      c("Ask at the counter if I can charge it", "found", "Two minutes later, it’s on. “I’m at the station café!” he wrote."),
      c("Walk to the other café to look", "there", "It’s ten minutes away."),
      c("Go home and call from there", "home", "You take the bus.")
    ),
    later: n(
      "It’s half past three.",
      c("Call him", "found", "“I’m sitting right here,” says Omar. “At the station café. Where are you?”"),
      c("Ask the worker if someone asked for me", "found", "“No,” she says. “But there’s another café by the station.” You text him.")
    ),
    found: n(
      "You both thought of a different café.",
      c("“I’ll come to you”", "there", "“I’ll save you a seat,” he writes."),
      c("“Can you come here?”", "here", "“On my way,” he writes. “Order me a tea!”", [
        "half",
        "“I only have half an hour left,” he writes."
      ]),
      c("“Let’s do it another day”", "again", "“Okay. Next time, we send a picture of the place,” he writes.")
    ),
    half: n(
      "It’s not enough time to meet.",
      c("Talk on the phone for half an hour", "phone", "You both drink your tea and talk."),
      c("Pick a new day", "again", "“Thursday, at the station café,” he writes. You write it down.")
    ),
    home: at(
      "home",
      "That evening",
      n(
        "Omar calls. “Where were you?” he asks. “I waited for an hour!”",
        c("“I was at the café, too!”", "again", "“Which one?” You both start to laugh."),
        c("“I thought you forgot me”", "again", "“I thought you forgot me,” says Omar."),
        c("Hang up", "mad", "You’re too upset to talk.")
      )
    ),
    mad: {
      ...n(
        "Omar texts: “I was at the station café. Was it a mix-up?”",
        c("“Yes. I was at the other one”", "again", "“We’re both right!” he writes."),
        c("Ask someone to help me answer", "again", "You write it together. It was just a mix-up.")
      ),
      time: "The next day",
      at: "home",
      with: ["Player"]
    },
    there: end("You get there at four. He has a tea waiting for you, still hot."),
    here: end("He comes in out of breath. You both laugh about it."),
    phone: end("It isn’t the same as meeting, but it was nice."),
    again: end("Neither of you was wrong. Next time, you say which café.")
  });

  add(
    "tg-hugs",
    "Everybody hugs here",
    "centerhall",
    ["Rosa"],
    "Rosa’s party · 15 people. You don’t like hugs from people you don’t know.",
    {
      start: n(
        "“Come here!” says a man with open arms. He’s Rosa’s uncle.",
        c("Hold out my hand", "hand", "He shakes it. “Nice to meet you,” he says.", ["comes", "He laughs and comes closer anyway."]),
        c("Say “No hugs for me, thanks”", "hand", "“Oh! A wave, then,” he says. He waves."),
        c("Let him hug me", "hugged", "It’s tight. You hold your breath until it’s over.")
      ),
      comes: n(
        "He hasn’t understood.",
        c("Step back and say “Please don’t”", "hand", "He stops. “I’m sorry,” he says. “I’m a hugger.”"),
        c("Stand behind a chair", "hand", "Now there’s a chair between you. He gets it."),
        c("Ask Rosa for help", "rosa", "“Uncle, no hugs,” says Rosa. “We talked about this!”")
      ),
      hugged: n(
        "Three more people are coming to say hello.",
        c("Wave from here", "hand", "They wave back. Nobody minds."),
        c("Tell Rosa I don’t want more hugs", "rosa", "“I’ll tell them,” says Rosa. And she does."),
        c("Go outside for a while", "outside", "It’s quiet on the steps.")
      ),
      hand: n(
        "It’s getting full. Someone’s elbow is in your side.",
        c("Move to the edge of the room", "edge", "There’s a wall behind you and room in front."),
        c("Ask the people next to me for more space", "edge", "“Sorry!” they say. They move over."),
        c("Go outside for a while", "outside", "You can breathe again.")
      ),
      rosa: n(
        "“Do you want a quiet spot?” asks Rosa.",
        c("“Yes, please”", "edge", "She gives you the chair by the window."),
        c("“No, I’m fine now”", "edge", "You get some cake. People keep a little space."),
        c("“I’d like to go home”", "home", "“I’m so glad you came,” says Rosa. She doesn’t hug you. She waves.")
      ),
      outside: n(
        "A girl is sitting on the steps, too. “Too many hugs?” she asks.",
        c("“Way too many”", "steps", "“Same,” she says."),
        c("Go back in when I’m ready", "edge", "Ten minutes later, you’re ready."),
        c("Go home", "home", "You text Rosa: “Nice party. I’m going home.”")
      ),
      edge: end("You have your own spot, and the party comes to you. Your body, your space."),
      steps: end("You two talk on the steps until the cake is gone. It was a good party out here."),
      home: end("You were there for an hour, and you left when you wanted to.")
    }
  );

  add(
    "tg-date",
    "Where should we meet?",
    "home",
    ["Player"],
    "Messages · Riley: “Dinner on Friday? I can cook at my place!” You’ve met once.",
    {
      start: n(
        "You like Riley. You don’t know her well yet.",
        c("“Can we meet at a café first?”", "cafe", "“Sure!” writes Riley. “Which one?”", [
          "presses",
          "“Don’t you trust me?” writes Riley."
        ]),
        c("Ask a friend what they think", "friend", "“Somewhere with other people is good for now,” says your friend."),
        c("“Okay, your place”", "place", "“Great! I’ll pick you up at seven,” she writes.")
      ),
      presses: n(
        "That doesn’t feel good to read.",
        c("“I want to know you better first”", "cafe", "“That’s fair,” she writes. “Sorry. Café is good.”"),
        c("“No café, no date”", "stop", "She doesn’t write back."),
        c("Show it to someone I trust", "friend", "“You don’t have to explain,” they say. “A good date says okay.”")
      ),
      friend: n(
        "“What would feel good to you?” they ask.",
        c("A café, on Saturday afternoon", "cafe", "You write to Riley. She says yes."),
        c("Bring a friend along the first time", "double", "“Good idea,” writes Riley. “I’ll bring my sister.”"),
        c("Not going at all", "stop", "You write: “I’ve changed my mind. Take care.”")
      ),
      place: n(
        "You think about it. Her place is far from the bus, and she’d be driving.",
        c("Change it: “Let’s meet downtown”", "cafe", "“No problem,” she writes."),
        c("Ask my friend about it", "friend", "“How would you get home?” they ask."),
        c("Tell someone where I’ll be, and take my own ride", "own", "You send the address to your friend. You book a ride for nine.")
      ),
      cafe: at(
        "cafe",
        "On Saturday",
        n(
          "It’s going well. After an hour, Riley says, “Want to go for a drive?”",
          c("“Not today. I’m taking the bus home”", "good", "“Okay,” says Riley. “I had fun.”"),
          c("“Let’s walk around the block instead”", "good", "It’s sunny. You look at shop windows."),
          c("“I’m ready to go home now”", "good", "“Sure,” says Riley. She doesn’t push.", [
            "push",
            "“Come on, don’t be boring,” says Riley."
          ])
        ),
        ["Riley"]
      ),
      push: n(
        "Your stomach feels tight.",
        c("Say no again, and go to the bus", "stop", "You sit near the driver. You text your friend."),
        c("Go to the counter and ask for help", "stop", "“You can wait back here,” says the worker. She calls your friend with you.")
      ),
      own: at(
        "home",
        "On Friday night",
        n(
          "Dinner is good. At half past eight, she says, “Stay longer!”",
          c("“My ride comes at nine”", "good", "“Next time, then,” says Riley."),
          c("Call my friend from the bathroom", "good", "“Are you okay?” they ask. You are. You just want to go home.")
        ),
        ["Riley"]
      ),
      good: end("You had your own way home, and someone knew where you were. You can think about a second date."),
      double: end("Four people and a lot of fries. You got to know her without being alone."),
      stop: end("You listened to yourself. Someone who is right for you will be fine with “no.” Tell someone you trust how it went.")
    }
  );

  add("tg-over", "I want it to be over", "home", ["Player"], "You and Alex · One year. You haven’t been happy for a while.", {
    start: n(
      "You want to break up with Alex. You feel nervous about it.",
      c("Think about where to say it", "where", "At his place? On the phone? In the park?"),
      c("Talk to someone I trust first", "trust", "“What do you want to say?” they ask."),
      c("Wait. Maybe it gets better", "wait", "You give it some more time.")
    ),
    trust: n(
      "“Do you feel safe with him?” they ask.",
      c("“Yes. I’m just not happy”", "where", "“Then let’s find kind words,” they say."),
      c("“Not when he gets angry”", "plan", "“Then you don’t have to do this alone,” they say.")
    ),
    where: n(
      "You want to be able to leave when you’re done.",
      c("In the park, with people around", "tell", "Alex is on the bench. He smiles at you."),
      c("On the phone", "tell", "“Hi!” says Alex."),
      c("In a letter", "letter", "You can take your time with the words.")
    ),
    plan: n(
      "You make a plan together.",
      c("Tell him by phone, with my friend next to me", "tell", "Your friend holds your other hand."),
      c("Call a hotline and ask what to do", "hotline", "A kind voice answers. “Are you safe right now?” she asks."),
      c("Get my things first, when he’s at work", "tell", "You take your papers, your keys and your charger. Then you call him.")
    ),
    tell: n(
      "“I don’t want to be together anymore,” you say.",
      c("Stop there", "after", "Alex cries. “Okay,” he says. “I’m sad, but okay.”", ["loud", "“You can’t do that!” Alex shouts."]),
      c("Say why: “I’m not happy”", "after", "He’s quiet for a long time. “I know,” he says."),
      c("“Maybe we can be friends one day”", "after", "“Maybe,” he says. “Not now.”")
    ),
    loud: n(
      "He’s shouting. You feel scared.",
      c("Leave, or hang up", "safe", "You don’t have to finish the talk."),
      c("Go to where other people are", "safe", "You go to the shop on the corner. You call your friend."),
      c("Call 911 if I’m in danger", "safe", "In the story, someone comes to help. In real life, you can call any time you feel in danger.")
    ),
    wait: {
      ...n(
        "It isn’t better.",
        c("Talk to someone I trust", "trust", "“I’m glad you told me,” they say."),
        c("Tell Alex I need a break first", "after", "“A break?” says Alex. “Okay. Call me when you’re ready.”")
      ),
      time: "Two months later"
    },
    after: {
      ...n(
        "Alex texts: “I miss you. Can we try again?”",
        c("“No. I wish you well”", "done", "It’s hard to press send. Then you feel lighter."),
        c("Don’t answer", "done", "You don’t owe him an answer."),
        c("Ask someone to help me write back", "done", "You write one line together.")
      ),
      time: "A week later"
    },
    letter: end("You give it to him on Monday. He reads it at home. You both cry, and it’s over."),
    hotline: end(
      "She listens and helps you make a plan. It’s free, day or night. In the U.S., it’s 1-800-799-7233, or text START to 88788."
    ),
    safe: end("You’re safe. What he did wasn’t your fault. Tell someone you trust today, and don’t meet him alone."),
    done: end("You ended it, and you’re still you. Some days are sad. You did what was right for you.")
  });

  add("tg-plan", "My family doesn’t like my plan", "home", ["Walt", "Rosa"], "Sunday dinner · You want to dye your hair blue. You’re 34.", {
    start: n(
      "“Blue?” says Walt, your dad. “People will stare.”",
      c("“I like it. It’s my hair”", "mine", "Rosa, your mom, smiles a little.", [
        "louder",
        "“We’re only trying to help!” says Walt. His voice gets loud."
      ]),
      c("“You don’t have to like it”", "mine", "Walt opens his mouth and closes it again."),
      c("“Okay, I won’t”", "gaveup", "The table is quiet. You push your peas around.")
    ),
    louder: n(
      "Everyone is looking at you.",
      c("“I don’t want to talk about it now”", "later", "“Fine,” says Walt. He passes you the bread."),
      c("Go to the kitchen for a minute", "later", "Rosa comes in. “It’s your head,” she says. “He’ll get over it.”"),
      c("“When you shout, I can’t think”", "mine", "Walt stops. “Sorry,” he says.")
    ),
    mine: n(
      "“What will your boss say?” asks Walt.",
      c("“I asked already. It’s fine”", "salon", "“Oh,” says Walt. “Well. You thought about it.”"),
      c("“That’s for me to work out”", "salon", "You don’t have to answer every question."),
      c("“Come with me to the salon”", "salon", "“Me?” says Walt. He looks at Rosa. Rosa laughs.")
    ),
    gaveup: at(
      "home",
      "That night",
      n(
        "You look in the mirror. You still want blue hair.",
        c("Do it. It’s my choice", "salon", "You make a time at the salon."),
        c("Try blue that washes out first", "wash", "It costs four dollars, and it’s gone in a week."),
        c("Decide I don’t want it that much", "not", "You think about it for a while. It’s fine without.")
      )
    ),
    later: {
      ...n(
        "Walt calls. “I’ve been thinking,” he says.",
        c("Listen first", "salon", "“It’s your hair,” he says. “I was worried people would be mean to you.”"),
        c("“I’m doing it on Friday”", "salon", "“I thought so,” says Walt. “Send me a picture.”")
      ),
      time: "Two days later",
      with: ["Player"]
    },
    salon: at(
      "salon",
      "On Friday",
      n(
        "“All of it, or just the ends?” asks Mei.",
        c("“All of it!”", "blue", "It takes two hours. It’s very, very blue."),
        c("“Just the ends”", "ends", "It looks like the sea.")
      ),
      ["Mei"]
    ),
    blue: end("Walt stares. Then he says, “It suits you.” You didn’t need him to, but it’s nice."),
    ends: end("Your family gets used to it by dinner. It was your choice from start to end."),
    wash: end("For one week, you’re blue. Now you know you like it."),
    not: end("You changed your mind because you wanted to. That’s different from giving in.")
  });

  add(
    "tg-birthday",
    "My birthday, my way",
    "home",
    ["Casey"],
    "Next week · Your birthday. Last year: 20 people, loud singing, you hid in your room.",
    {
      start: n(
        "“I’m planning your party!” says Casey. “A big surprise!”",
        c("“I don’t want a big party”", "what", "“Oh,” says Casey. “What do you want, then?”", [
          "invited",
          "“Oh no,” says Casey. “I already invited everyone.”"
        ]),
        c("“No surprises, please”", "what", "“You’re right,” says Casey. “It’s your day. You tell me.”"),
        c("“Thanks,” and say nothing else", "party", "Casey is so happy. You feel a knot in your stomach.")
      ),
      invited: n(
        "15 people said yes.",
        c("Ask her to tell them it’s only one hour", "hour", "“One hour. I’ll put it in the message,” says Casey."),
        c("Ask her to move it to the park", "hour", "“Outside is easier,” you say. You can walk away when you want."),
        c("“Please tell them it’s off”", "what", "It takes Casey two days. “Nobody was angry,” she says.")
      ),
      what: n(
        "You can have any kind of day.",
        c("Pizza with two friends", "two", "Casey writes down their names."),
        c("A quiet day by myself", "alone", "“And cake?” asks Casey. “And cake,” you say."),
        c("A trip to the whales", "whales", "“The museum? Yes!” says Casey."),
        c("Nothing. I don’t want to celebrate", "nothing", "“Okay,” says Casey. “I’ll just say good morning.”")
      ),
      party: at(
        "home",
        "On your birthday",
        n(
          "Everyone jumps out. “SURPRISE!” They start to sing.",
          c("Put my hands up: “Please don’t sing”", "hour", "They stop. Somebody claps softly."),
          c("Go to my room for a while", "room", "You close the door. It’s quiet."),
          c("Stay for the cake, then rest", "hour", "The cake is good. After that, you say good night.")
        ),
        ["Casey", "Drew", "Nia"]
      ),
      room: n(
        "Casey knocks. “I’m sorry,” she says. “I forgot about last year.”",
        c("“Can two people stay and the rest go?”", "two", "“I’ll sort it out,” says Casey."),
        c("“I want to be alone now”", "alone", "She leaves a piece of cake by the door.")
      ),
      hour: end("One hour, a few people at a time, and no singing. That was the right size."),
      two: end("Three people, one pizza, and nobody sings. It’s the best one yet."),
      alone: end("You sleep late, eat cake, and watch the rain. Happy birthday to you."),
      whales: end("You stand under the big whale for half an hour. Casey takes one picture."),
      nothing: end("It’s a normal Tuesday, and that’s what you wanted.")
    }
  );

  add("tg-copy", "They copy how I talk", "cafe", ["Kwame"], "Café · Two people at the next table copy your voice and laugh.", {
    start: n(
      "You order a tea. Behind you, someone says it again in a silly voice.",
      c("Move to another table", "moved", "You take the one near the counter.", [
        "follow",
        "You move. They get up and sit behind you again."
      ]),
      c("Tell Kwame", "kwame", "“That’s not okay in here,” says Kwame."),
      c("Look at them and say “Stop”", "stop", "They look at each other."),
      c("Leave", "out", "Your tea is still on the counter.")
    ),
    follow: n(
      "Now you’re sure it’s about you.",
      c("Go to the counter and stay there", "kwame", "Kwame looks up. “Are they bothering you?” he asks. You nod."),
      c("Leave, and go into the shop next door", "out", "They don’t come after you.")
    ),
    stop: n(
      "“We’re just joking,” says one of them. It wasn’t a joke to you.",
      c("Go to Kwame", "kwame", "“I heard it,” says Kwame. “I’ll talk to them.”"),
      c("Turn my back and put on my music", "moved", "After a while, they get bored."),
      c("Go home", "out", "You don’t need to win this.")
    ),
    kwame: n(
      "Kwame asks them to go. “Do you want to sit here by me?” he asks you.",
      c("“Yes”", "moved", "He puts your tea down and turns the radio up a little."),
      c("“Can you write down what happened?”", "note", "He writes the time and what they said."),
      c("“I want to go home”", "out", "“I’ll watch the door until your bus comes,” says Kwame.")
    ),
    moved: at(
      "home",
      "That evening",
      n(
        "It’s still in your head.",
        c("Tell someone I trust", "told", "“That was mean,” they say. “Nothing is wrong with your voice.”"),
        c("Do something I like", "own", "You sing in the shower, as loud as you can.")
      )
    ),
    out: at(
      "home",
      "At home",
      n(
        "You’re safe. You feel shaky.",
        c("Call someone I trust", "told", "They stay on the phone until you feel better."),
        c("Write down what happened", "note", "Where, when, what they said, and who saw it."),
        c("Rest", "own", "You lie down under your heavy blanket.")
      )
    ),
    told: end("You told someone, and you’re not alone with it. You can go back to that café, or not."),
    note: end("If it happens again, you have it in writing. It’s a good thing to show someone you trust."),
    own: end("They don’t get your evening. If it keeps bothering you, you can still tell someone tomorrow.")
  });

  add("tg-sad", "My friend is sad", "park", ["Nia"], "Bench · Nia has been crying. She didn’t get the job she wanted.", {
    start: n(
      "“I don’t want to talk about it,” says Nia.",
      c("“Do you want me to stay or go?”", "stay", "“Stay,” she says.", ["go", "“Go, please,” she says. “I need to be alone.”"]),
      c("Sit down next to her and be quiet", "stay", "After a while, she leans back."),
      c("“You should call them and complain!”", "advice", "Nia puts her hands over her ears.")
    ),
    advice: n(
      "She wasn’t asking for ideas.",
      c("“Sorry. What would help?”", "stay", "“Just sit here,” she says."),
      c("Stop talking", "stay", "It’s quiet for a while. She wipes her eyes."),
      c("“Can I help you with the next form?”", "helped", "“Tomorrow,” she says. “And I write it.” “You write it,” you say."),
      c("“Do you want to be alone?”", "go", "“Yes, for a bit,” she says.")
    ),
    stay: n(
      "“Everyone tells me what to do,” says Nia.",
      c("“Do you want ideas, or just company?”", "company", "“Company,” she says.", ["ideas", "“Okay, one idea,” she says. “Just one.”"]),
      c("“Do you want to do something else?”", "walk", "“Can we feed the ducks?” she asks."),
      c("Tell her about when it happened to me", "company", "“You, too?” she says. She laughs a little.")
    ),
    ideas: n(
      "You have five ideas. She asked for one.",
      c("Tell her the best one", "helped", "“Ask them what was missing,” you say. “Hmm,” says Nia. “I could do that.”"),
      c("“Do you want me to help you with the next form?”", "helped", "“Yes,” she says. “But I write it.” “You write it,” you say.")
    ),
    go: {
      ...n(
        "You think about her.",
        c("Send one message: “Thinking of you”", "company", "“Thank you,” she writes. “Tomorrow I’ll be better company.”"),
        c("Ask someone if I should do more", "company", "“You asked her, and you listened,” they say. “That’s a lot.”"),
        c("Tell everybody what happened to her", "told", "By evening, five people have called Nia.")
      ),
      time: "That evening",
      at: "home",
      with: ["Player"]
    },
    told: n(
      "“I told you, not everyone,” writes Nia.",
      c("“I’m sorry. I should have asked you first”", "company", "“Okay,” she writes. “Please ask next time.”"),
      c("Call her and say sorry", "company", "She’s quiet. Then she says, “I know you wanted to help.”")
    ),
    walk: end("The ducks don’t care about jobs. Nia laughs for the first time today."),
    company: end("You didn’t fix it. You were there, and that was what she wanted."),
    helped: end("She does it herself, with you next to her. That’s help without taking over.")
  });

  add(
    "tg-holiday",
    "The first holiday without her",
    "home",
    ["Player"],
    "December · Your grandmother died in spring. She always made the pie.",
    {
      start: n(
        "Everyone is asking about dinner. There’s an empty chair in your head.",
        c("Say “I miss her”", "say", "Your mom sits down next to you. “Me, too,” she says."),
        c("Make her pie", "pie", "You find the card with her writing on it."),
        c("Do something different this year", "different", "It doesn’t have to be the same."),
        c("Say I don’t want to talk about it", "quiet", "“Okay,” says your mom. “You can any time.”")
      ),
      say: n(
        "“What would you like to do?” she asks.",
        c("Look at pictures of her", "pictures", "There she is, with flour on her nose."),
        c("Put her cup on the table", "cup", "It’s the blue one with the chip."),
        c("Just have dinner", "ordinary", "“That’s fine,” says your mom. “Dinner is good.”")
      ),
      pie: n(
        "Hers was better. Yours is a little burned.",
        c("Eat it anyway", "cup", "It tastes like her kitchen."),
        c("Stop halfway and rest", "rest", "The kitchen can wait."),
        c("Ask someone to help me finish it", "pictures", "Your cousin rolls the dough. You tell stories about her.")
      ),
      different: n(
        "You could go out, or go to a friend, or stay in your pajamas.",
        c("Go to a friend’s house", "ordinary", "They have a cat and no pie at all. It’s nice."),
        c("Stay home and watch a movie", "rest", "You fall asleep before the end."),
        c("Take flowers to her grave", "flowers", "It’s cold and quiet there.")
      ),
      quiet: n(
        "It’s in the middle of dinner. Your eyes get wet.",
        c("Go to my room", "rest", "Nobody asks why. They keep your plate warm."),
        c("Let it happen", "pictures", "Your cousin cries, too. Then somebody tells a funny story about her."),
        c("Keep eating", "ordinary", "It passes. The potatoes are good.")
      ),
      pictures: n(
        "There’s a whole box of her in the closet.",
        c("Look at all of it", "laughed", "Flour on her nose. A terrible hat. You, very small, on her lap."),
        c("Pick one for the fridge", "cup", "She waves at you when you get the milk."),
        c("Put the box back", "rest", "Not today. The box will be there.")
      ),
      laughed: end("You laughed and cried in the same hour. That happens."),
      cup: end("There’s a little of her at the table. You can do it again next year, or not."),
      flowers: end("You tell her about your year. Then you go home and get warm."),
      rest: end("You rested. There’s no right way to miss someone, and no date when it should be over."),
      ordinary: end("It was just a dinner. Ordinary days are part of it, too.")
    },
    "loss"
  );
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesTogether;
