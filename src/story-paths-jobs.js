/** story-paths-jobs.js — More ways the short stories from the job tracks, talking with a boss and volunteering can go. See story-paths-life.js for how to read it. */
const storyPathsJobs = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const me = ["Player"];
  return Object.freeze({
    /* ── Housekeeping ── */
    "skill-hk-sign": {
      wait: n(
        "You’re making the bed in 215. The door opens. A man says, “What are you doing in my room?”",
        [
          c("Say “Housekeeping. I can come back later”", "later215", "“Oh, right. Give me ten minutes,” he says."),
          c("Say nothing and leave fast", "strange", "You leave your cart behind. He looks confused."),
          c("Say “Would you like me to finish?”", "finish215", "“Sure. I’ll wait in the lobby,” he says.", {
            or: [or("later215", "“No, not now,” he says. You take your cart and go.")]
          })
        ],
        { time: "Ten minutes later" }
      ),
      later215: end("You do 216 first and then come back. The sign, the knock and a kind word: that’s the job."),
      finish215: end("When he comes back, the room is perfect. He leaves $3 and a note: “Thank you.”"),
      strange: end("You tell Sofia. She goes back with you, and you get your cart. Next time you’ll know what to say."),
      sorry: n(
        "At noon, Sofia says, “Room 214 wants towels. Can you take them?”",
        [
          c("Take them, knock and wait", "again214", "The guest opens the door. “You again! Thank you.”"),
          c("Ask if someone else can go", "swap214", "“I understand,” says Sofia. “I’ll do it.”")
        ],
        { time: "At noon", with: ["Sofia"] }
      ),
      again214: end("The guest smiles this time. One mistake doesn’t have to last all day."),
      swap214: end("Sofia takes the towels. You do her next room. Trading is fair.")
    },
    "skill-hk-found": {
      "start.0": [or("man", "A man stops you in the hall. “I’ll take that. I work here,” he says.")],
      man: n("You’ve never seen him before.", [
        c("Say “I’ll give it to Sofia, thanks”", "clear", "He shrugs and walks off. Sofia says, “Nobody like that works here!”"),
        c("Ask to see his badge", "clear", "He doesn’t have one. He leaves. You take the phone to Sofia."),
        c("Give it to him", "gonephone", "He puts it in his pocket and takes the stairs.")
      ]),
      gonephone: end("You tell Sofia right away. She calls the police. “Next time, only give it to me,” she says."),
      "start+": c("Leave it there. It’s not my problem", "left", "You close the door. The next guest comes at 3."),
      left: n(
        "The guest calls the hotel. “Did anyone find my phone?”",
        [
          c("Tell Sofia where I saw it", "clear", "You go up together. It’s still under the bed in 220."),
          c("Say nothing", "nophone", "Sofia looks in every room for an hour.")
        ],
        { time: "At 2 o’clock" }
      ),
      nophone: end("Sofia finds it herself. “Did you clean this room?” she asks. You tell her the truth, late but true."),
      lost: n("Before you get to the desk, the phone rings in your hand. It says “Mom.”", [
        c("Let it ring and take it to Sofia", "clear", "Sofia answers it. “We have your daughter’s phone!”"),
        c("Answer it", "mom", "“Who is this? Where’s my daughter?” says a worried voice."),
        c("Turn it off", "clear", "Sofia turns it on again. The guest calls two minutes later.")
      ]),
      mom: n("She sounds scared.", [
        c("Say “This is the hotel. We found the phone”", "clear", "“Oh, thank goodness!” she says. You give the phone to Sofia."),
        c("Hang up", "clear", "You run to Sofia. She calls back and explains.")
      ]),
      forget: null
    },
    "skill-hk-towels": {
      "start.0": [or("none", "“There aren’t any,” says Sofia. “The dryer broke this morning.”")],
      none: n("Three rooms, no towels, and guests at 3 o’clock.", [
        c("Ask which rooms need them first", "first", "“220 comes in early. Give them the last four,” says Sofia."),
        c("Offer to clean everything else first", "first", "“Good plan,” says Sofia. “I’ll bring towels at 2.”"),
        c("Take towels from another floor", "other", "Now the third floor has no towels.")
      ]),
      first: end("At 2:30, warm towels come up in a big cart. You finish with ten minutes to go.", { time: "At 2:30" }),
      other: end("The worker on the third floor is upset. You say sorry and carry them back together. Next time, ask first."),
      stool: n("On the way back, a guest stops you. “Can I have one of those towels?”", [
        c("Give her one and ask for her room number", "guest", "“208. Thank you!” she says. You write it down."),
        c("Say “I need these for the rooms. I’ll bring you one”", "guest", "“That’s fine,” she says. You bring it in five minutes.")
      ]),
      guest: end("You helped a guest, and you still finished your rooms. Sofia sees the note and smiles.")
    },
    /* ── Animal care ── */
    "skill-ac-feed": {
      "measure.0": [or("alone", "Gus is on the phone with the vet. He holds up one finger.")],
      alone: n("The dog lies in the corner and looks at her food.", [
        c("Write it on her card and wait for Gus", "tell", "Gus reads it. “No food since last night? I’ll call the vet back.”"),
        c("Try to feed her by hand", "hand", "She turns her head away."),
        c("Go on to the next kennel", "ignore", "You forget about her. The day gets busy.")
      ]),
      hand: n("She licks your fingers, but she won’t eat.", [
        c("Tell Gus as soon as he’s off the phone", "tell", "“Thanks. That helps the vet,” says Gus."),
        c("Give her a treat from my pocket", "treat", "She eats it! But her card says “No treats. Sick stomach.”")
      ]),
      treat: end("You tell Gus right away. “She’ll be okay,” he says. “Always read the card first.”"),
      tell: n(
        "Two days later, you come back. Her kennel is empty.",
        [
          c("Ask Gus where she is", "well", "“At the vet. She’s much better!” says Gus.", {
            or: [or("home", "“She got a new home this morning,” says Gus. “Look at the picture!”")]
          }),
          c("Look at the other dogs", "well", "Gus sees your face. “She’s fine! She’ll be back tomorrow.”")
        ],
        { time: "Two days later" }
      ),
      well: end("You saw that something was wrong, and you said so. That may have saved her."),
      home: end("You’re happy and a little sad. That’s what this job is like."),
      ignore: end("Gus finds out at night. She had to go to the vet. Always tell staff when an animal won’t eat.", { time: "That night" })
    },
    "skill-ac-nervous": {
      "start.0": [or("stays", "Half an hour goes by. She doesn’t move.")],
      stays: n("She’s still in the corner. You have other dogs to walk.", [
        c("Leave a treat and come back tomorrow", "tomorrow", "You put it down softly and close the door."),
        c("Ask Gus what else to try", "ask", "“Nothing today,” says Gus. “Some dogs need a week.”"),
        c("Reach in and get her out", "reach", "Biscuit growls.")
      ]),
      tomorrow: end("The treat is gone! On the third day, she comes to the door when she hears you.", { time: "Three days later" }),
      slow: n(
        "A loud truck drives by. Biscuit pulls back hard, and her collar slips.",
        [
          c("Kneel down and call her softly", "safe", "She looks at the street. Then she looks at you, and comes."),
          c("Run at her", "ran", "She runs behind the shelter."),
          c("Stand still and call Gus", "safe", "Gus comes with a treat. She walks right to him.")
        ],
        { at: "street", with: ["Gus"] }
      ),
      safe: end("Gus makes her collar tighter. “She came back because she trusts you,” he says."),
      ran: end("Gus finds her under the steps, shaking but okay. When a dog is scared, don’t chase. Get low and wait.")
    },
    "skill-ac-clean": {
      "start.0": [or("wontgo", "The dog sits down. He won’t go to the play yard.")],
      wontgo: n("He’s heavy, and he won’t move.", [
        c("Hold a treat and walk ahead of him", "move", "He gets up and follows you right out."),
        c("Pull him by the collar", "slip", "He pulls back, and you nearly fall."),
        c("Clean a different kennel first", "move", "Ten minutes later, he wants to go out and play.")
      ]),
      slip: n("Now he’s scared of you.", [
        c("Let go and sit down for a minute", "move", "He sniffs your shoe. Then he goes out by himself."),
        c("Ask Gus to help", "move", "Gus whistles, and the dog runs to him.")
      ]),
      gloves: n(
        "You’re done. The gate to the play yard is open. You closed it. You’re sure.",
        [
          c("Count the dogs right away", "count", "Five… and one is missing. He’s in the food room!"),
          c("Close it and say nothing", "missing", "You feel uneasy the whole afternoon.")
        ],
        { time: "Half an hour later" }
      ),
      count: end("He ate half a bag of dog food. You tell Gus, and he laughs. You both check the latch."),
      missing: end("At 5, Gus asks, “Where’s Max?” You tell him about the gate. You find Max asleep in the food room.", {
        time: "At 5 o’clock"
      })
    },
    /* ── Packaging ── */
    "skill-pk-label": {
      "start.0": [or("nomore", "Kwame looks. “We’re out of blue mugs. The truck comes tomorrow.”")],
      nomore: n("The order has to go out today.", [
        c("Ask if we should call the customer", "called", "“Good idea,” says Kwame. The customer says, “Tomorrow is fine.”", {
          or: [or("green", "The customer says, “Green is great! I need it today.”")]
        }),
        c("Put it on the “waiting” shelf with a note", "called", "Kwame reads your note. “Perfect. I’ll write to them.”"),
        c("Send one mug and hope", "angry", "You close the box with one mug in it.")
      ]),
      check: n("The next order says 12 mugs. You count 11.", [
        c("Count them again", "twelve", "You line them up in twos. One is left over. It’s 11."),
        c("Tell Kwame", "twelve", "Kwame looks under the table. Mug number 12!"),
        c("Close the box. It’s only one mug", "angry", "You tape it shut.")
      ]),
      twelve: end("You put in number 12 and close the box. Item, color, count. Matching every time."),
      called: end("Both blue mugs go out the next day. The customer writes, “Thanks for telling me!”", { time: "The next day" }),
      green: end("One blue, one green, and a happy customer. You only knew that because you asked."),
      angry: end("The customer writes, “Where’s my other mug?” Kwame shows you how to check with them first.", { time: "Three days later" })
    },
    "skill-pk-heavy": {
      "help.1": [or("fast", "“Ready? Go!” says Kwame. He lifts before you’re ready.")],
      fast: n("The box tips to your side.", [
        c("Say “Down! Put it down!”", "count3", "You both set it down. Nobody is hurt."),
        c("Try to hold it", "tell", "Something hurts in your arm. Kwame writes a report with you.")
      ]),
      count3: end("“Sorry,” says Kwame. “On three this time.” One, two, three, up. That’s how a team lifts."),
      keep: n(
        "You work for two more hours. Now you can’t bend down.",
        [
          c("Tell Kwame now", "tell", "“Why didn’t you say so?” he asks. He fills out a report and calls your ride."),
          c("Go home and rest", "bed", "In the morning, you can’t get up.")
        ],
        { time: "Two hours later" }
      ),
      bed: end("You call Kwame. You miss a week of work. A report on the first day makes it easier to get help.", {
        time: "The next morning",
        at: "home",
        with: me
      })
    },
    "skill-pk-speed": {
      "start.0": [or("nobody", "“Everyone is behind today,” says Kwame. “Do your best.”")],
      nobody: n("The boxes are piling up. Your hands shake.", [
        c("Do one box at a time and check each one", "steady", "You do 60 boxes, and every one is right."),
        c("Ask for a five-minute break", "steady", "You drink some water. When you come back, it feels like less."),
        c("Skip the checks", "skip", "You’re faster now. But three orders go out wrong.")
      ]),
      steady: end("Lee did 80 boxes, and nine came back. You did 60, and none came back. Kwame shows everyone.", { time: "The next day" }),
      first: n(
        "You do the rush orders. At 4:30, there are 20 boxes left. You go home at 5.",
        [
          c("Tell Kwame how many are left", "done", "“Thanks. The night crew has them,” says Kwame."),
          c("Stay late without telling anyone", "late", "At 6:30, Kwame finds you. “You’re still here?”"),
          c("Hide them behind the shelf", "hid", "You feel sick about it all the way home.")
        ],
        { time: "At 4:30" }
      ),
      done: end("You go home on time. Knowing what’s first helps in a rush, and so does telling the next team."),
      late: end("“Always tell me, so you get paid for it,” says Kwame. He adds the time to your sheet."),
      hid: end("You tell Kwame first thing in the morning. He’s glad it was you who told him.", { time: "The next morning" })
    },
    /* ── Car wash ── */
    "skill-cw-customer": {
      "start.0": [or("shout", "“Ten minutes?!” the customer shouts. “That’s way too long!”")],
      shout: n("He’s loud, and people are looking.", [
        c("Say “I’ll get my supervisor”", "ask2", "Omar comes. “I can give you your money back, or we can start now.”"),
        c("Say “Please don’t shout at me”", "ask2", "He stops. “Sorry. I’m late for my kid’s play,” he says."),
        c("Shout back", "fight", "Now you’re both shouting.")
      ]),
      ask2: end("He takes the quick wash and drives off at 5:58. You can be calm when someone else isn’t."),
      fight: end("Omar sends you to the back for a break. “I’ll take it from here,” he says. “Come and get me sooner.”"),
      rush: n("Omar asks what happened with the windows.", [
        c("Explain and do the windows again", "redo", "The customer is happy."),
        c("Say “He made me rush”", "excuse", "“He was in a hurry. You don’t have to be,” says Omar.")
      ]),
      spot: n(
        "The customer is back. “There are spots all over my car!”",
        [
          c("Say “I told you it might spot. I can dry it now”", "dried", "“Oh. You did say that,” he says. “Yes, please.”"),
          c("Get Omar", "dried", "Omar dries it for free. It takes three minutes."),
          c("Say “That’s your fault”", "bad", "He gets mad and asks for his money back.")
        ],
        { time: "The next day" }
      ),
      dried: end("The car shines. He leaves a $2 tip. You were honest with him from the start, and it paid off."),
      bad: end("Omar gives him his money. You were right, but it didn’t feel that way to him. Being right and being kind both count."),
      excuse: end("You do the windows together. Omar shows you what to say next time: “I’ll be quick and careful.”")
    },
    "skill-cw-equipment": {
      "start.0": [or("stuck", "You press it. Nothing happens. The water keeps going.")],
      stuck: n("The button doesn’t work, and water is going everywhere.", [
        c("Step back and shout for Omar", "main", "Omar runs to the wall and turns the big handle. It stops."),
        c("Point it at the ground and hold on", "main", "It shakes in your hands. Omar hears it and turns off the water."),
        c("Drop it and run", "whip", "The hose jumps around like a snake. It hits a car.")
      ]),
      main: end("“Now you know where the big handle is,” says Omar. He shows everyone that afternoon."),
      whip: end("There’s a scratch on the car. Omar calls the owner. “Nobody got hurt. That’s the main thing,” he says."),
      tell: n(
        "The next day, the sign is gone. Someone is about to use the sprayer.",
        [
          c("Say “Stop! It’s broken”", "warned", "“There was no sign!” says Ray. “Thanks.”"),
          c("Ask Omar if it’s fixed", "warned", "“Yes, this morning. But I like that you asked!”"),
          c("Say nothing. Someone must have fixed it", "soaked", "Ray turns it on. You wait to see what happens.")
        ],
        { time: "The next day", with: ["Ray"] }
      ),
      warned: end("Everyone here looks out for each other, and you’re part of that."),
      soaked: end("It works. It was fixed this time. It would have been easy to ask.")
    },
    "skill-cw-tip": {
      "start.0": [or("insist", "“No, no, it’s for you! Don’t share it,” says Ray.")],
      insist: n("Ray means well. The rule says tips are shared.", [
        c("Say “We share here. But thank you!”", "jar", "“Well, that’s nice, too,” says Ray. He watches it go in the jar."),
        c("Ask Omar what to do", "jar", "“It goes in the jar,” says Omar. “And you did a great job.”"),
        c("Keep it, because Ray said so", "pocket", "Lee saw it. Lee tells Omar.")
      ]),
      jar: n(
        "At the end of the day, Omar splits the jar. There’s $24 for four people. You get $5.",
        [
          c("Say “I think it should be $6”", "six", "Omar counts again. “You’re right. My mistake!”"),
          c("Take the $5", "five", "You do the math on the bus. It should have been six."),
          c("Ask how he splits it", "six", "“24 for four people… oh! That’s six each,” says Omar.")
        ],
        { time: "At the end of the day", with: ["Omar"] }
      ),
      six: end("You were polite, and you were right. Omar counts out loud from now on."),
      five: end("You tell him the next day, and he gives you the dollar. “Always tell me,” he says.", { time: "The next day" }),
      argue: n("“But he gave it to me!” you say. Omar listens.", [
        c("Say “That doesn’t feel fair”", "talk", "“I hear you,” says Omar. “Last week, you got part of everyone else’s tips.”"),
        c("Throw the $5 on the ground", "cool", "It gets quiet. Omar picks it up. “Take five minutes,” he says.")
      ]),
      talk: end("You hadn’t thought of it that way. You put the $5 in the jar."),
      cool: end("After five minutes, you come back and say sorry. “Rules about money are hard,” says Omar. “Ask me any time.”"),
      ask: null,
      no: null
    },
    /* ── Food prep ── */
    "skill-prep-knife": {
      "start.0": [or("dull", "The knife slides off the onion. It isn’t sharp.")],
      dull: n("You have to press hard to cut. That’s dangerous.", [
        c("Ask Mei for a sharp one", "safe", "“A sharp knife is a safe knife,” says Mei."),
        c("Press harder", "cut", "The knife slips and cuts your thumb.")
      ]),
      hand: {
        ...n("Mei sees you.", [
          c("Ask her to show me the safe way", "show", "Mei shows the claw grip."),
          c("Say “I always do it this way”", "cut", "“Please don’t,” says Mei. A minute later, the knife slips.")
        ])
      },
      cut: n("Your thumb is bleeding.", [
        c("Stop, wash it and tell Mei", "bandage", "Mei gets the first-aid box and throws out the onion."),
        c("Wrap it in a towel and keep going", "stitches", "The towel turns red.")
      ]),
      bandage: end("A blue bandage, a glove, and an easy job for the rest of the day. It happens to every cook once."),
      stitches: end("Mei takes you to urgent care. You get three stitches. “Tell me right away next time,” she says.", {
        time: "An hour later",
        at: "urgentcare",
        with: ["Mei"]
      }),
      wipe: n("Now your eyes really burn. You can’t see.", [
        c(
          "Say “I can’t see. Can someone help me?”",
          "rinse",
          "“Can I take your arm?” asks Mei. You nod, and you walk to the sink together."
        ),
        c("Find the sink by myself", "bump", "You bump into the counter with the knives on it.")
      ]),
      rinse: end("Cold water, two minutes, and you’re fine. Wash your hands before you touch your eyes."),
      bump: end("Nobody is hurt, but it was close. When you can’t see, stand still and call someone."),
      keep: null
    },
    "skill-prep-labels": {
      "start.0": [or("dry", "The marker is dry. It doesn’t write.")],
      dry: n("You need a label, and lunch starts in five minutes.", [
        c("Ask Sam for a pen", "label", "Sam has three. You write “Peppers” and the date."),
        c("Tell Mei what it is and when I made it", "label", "“Peppers, today. Got it,” says Mei. She writes it for you."),
        c("Do it later", "nolabel", "You put it in the fridge. By 3 o’clock, you’ve forgotten.")
      ]),
      old: n("At the back of the fridge, you find soup with no label.", [
        c("Ask Mei if she knows how old it is", "tossed", "“No idea,” says Mei. “If we don’t know, it goes.”"),
        c("Smell it", "smell", "It smells okay to you."),
        c("Put today’s date on it", "lie", "Now it looks new. But it isn’t.")
      ]),
      smell: n("It smells fine. Food can smell fine and still make people sick.", [
        c("Throw it out", "tossed", "You pour it out and wash the box."),
        c("Put it back", "sick", "Someone serves it at lunch.")
      ]),
      lie: n("Sam takes the soup. “Oh good, this is fresh,” he says.", [
        c("Say “Wait! I don’t know how old it is”", "tossed", "Sam stops. “Then why does it say today?” You explain."),
        c("Say nothing", "sick", "Sam heats it up for lunch.")
      ]),
      tossed: end("Label, date, and older in front. No label means it goes in the trash."),
      sick: end("Two people get sick. Mei asks everyone about the soup. You tell her what you know.", { time: "The next day" })
    },
    "skill-prep-allergy": {
      "clean.0": [or("sauce", "Your hands are clean. Then you see that the sauce has “may contain nuts” on the jar.")],
      sauce: n("Everything else is safe. The order is late.", [
        c("Leave the sauce off and tell Sam", "wash", "Sam tells the customer. “No sauce is fine!” they say."),
        c("Ask Mei for another sauce", "wash", "Mei makes a fresh one in two minutes."),
        c("Use it. It only says “may”", "yes", "Sam picks up the plate.")
      ]),
      wipe: n("Sam, the server, asks if the order is nut-free.", [
        c("Say “No. I need to start over”", "restart", "“Okay, I’ll tell them five more minutes,” says Sam."),
        c("Say “I think so”", "think", "Sam stops. “You think so, or you know so?”"),
        c("Say yes", "yes", "Sam picks up the plate.")
      ]),
      think: n("He waits for your answer.", [
        c("Say “I don’t know so”", "restart", "“Then we make a new one,” says Sam. He isn’t mad."),
        c("Say “I know so”", "yes", "Sam takes the plate out. Your stomach feels tight.")
      ]),
      yes: n(
        "The plate is on its way to the table.",
        [
          c("Run out and stop it", "stopped", "“Don’t eat that!” The customer puts the fork down."),
          c("Tell Mei", "stopped", "Mei runs. She gets there just in time."),
          c("Wait and hope", "ambulance", "A minute later, someone calls for help.")
        ],
        { at: "restaurant", with: ["Sam"] }
      ),
      stopped: end("You make a new one with clean tools. The customer says, “Thank you for telling me.”"),
      ambulance: end("The customer goes to the hospital and gets better. Nobody in the kitchen ever guesses again.")
    },
    /* ── Talking with a boss ── */
    "skill-boss-problem": {
      "start.0": [or("away", "Pat isn’t here. The office is dark.")],
      away: n("Pat comes back at 2. It’s 10 now, and the freezer is getting warm.", [
        c("Call Pat’s phone", "tell", "Pat picks up. “Thanks for calling! I’ll get someone there.”"),
        c("Ask Alex what to do", "moved", "You and Alex move the ice cream to the other freezer."),
        c("Wait until 2", "ignore", "By noon the ice cream is soft.")
      ]),
      moved: end("Pat comes in at 2. “You saved it all! How did you think of that?”", { time: "At 2 o’clock" }),
      no: n("Pat looks at the camera picture. You were right next to the freezer at 9.", [
        c("Say “I saw it. I was afraid to tell you”", "sorry", "Pat nods. “I get it. I’m never mad when people tell me.”"),
        c("Say “I don’t remember”", "trust", "Pat writes something down.")
      ]),
      trust: end("It costs $200 in ice cream. Pat is upset about the ice cream, and more upset about the “no.”")
    },
    "skill-boss-dayoff": {
      "start.0": [or("maybe", "Pat makes a face. “Two other people asked for that Saturday.”")],
      maybe: n("Three people want the same day.", [
        c("Say “It’s my cousin’s wedding”", "early", "“A wedding? Okay, you get it,” says Pat."),
        c("Ask Alex to work for me that day", "swap", "Alex says yes. Pat writes it down."),
        c("Say “Never mind”", "missed", "You go home and look at the invitation.")
      ]),
      missed: n(
        "The wedding is in two weeks. You really want to go.",
        [
          c("Ask Pat again, and say why it matters", "early", "“You didn’t tell me it was a wedding!” says Pat."),
          c("Tell my cousin I can’t come", "sad", "Your cousin is quiet on the phone.")
        ],
        { time: "A week later", at: "home", with: me }
      ),
      sad: end("You watch the wedding on your phone during your break. Next time, tell your boss what it’s for."),
      form: n(
        "It’s the day before the wedding. You see your name on Saturday’s schedule.",
        [
          c("Show Pat the form", "fixed", "“Oh no, my mistake!” says Pat. “Go. Have fun.”"),
          c("Think I have to work", "fixed", "Alex says, “Didn’t Pat say yes?” You go and ask. It was a mistake.")
        ],
        { time: "The day before" }
      ),
      fixed: end("You dance until midnight. You kept a copy of the form, and that made it easy to fix.", {
        time: "On Saturday",
        at: "centerhall",
        with: me
      }),
      skip: n(
        "On Saturday, you’re at the wedding. Your phone buzzes. It’s Pat.",
        [
          c("Answer and tell the truth", "truth", "“I wish you’d told me,” says Pat. “Come and see me on Monday.”"),
          c("Turn it off", "warning", "You can’t enjoy the cake.")
        ],
        { time: "On Saturday", at: "centerhall", with: me }
      ),
      truth: end("On Monday, Pat is upset, but you keep your job. You ask how to do it right next time."),
      warning: end("On Monday, there’s a letter. One more time, and you lose your job. You and your job coach talk to Pat.")
    },
    "skill-boss-schedule": {
      "start.0": [or("firm", "“Everyone has to close sometimes,” says Pat. “It’s your turn.”")],
      firm: n("Pat hasn’t understood that there’s no bus.", [
        c("Say “I want to help. The last bus is at 9:30”", "talk", "Pat stops. “Oh. I didn’t know about the bus.”"),
        c("Ask if someone can drive me home on Fridays", "ride", "“I go that way,” says Alex. “I can take you.”"),
        c("Say okay", "stuck", "On Friday at 10, you stand at an empty bus stop.")
      ]),
      ride: end("Every Friday, you and Alex sing in the car. It turned into the best part of the week."),
      stuck: n(
        "It’s dark, and there’s no bus until morning.",
        [
          c("Go back in and tell Pat", "talk2", "“You’ve been taking the BUS? Get in my car,” says Pat."),
          c("Call my support person", "talk2", "She picks you up. The next day, she helps you write to Pat.")
        ],
        { time: "On Friday at 10", at: "street", with: me }
      ),
      talk2: end("The next week, your schedule is different. Pat says, “Always tell me the whole reason.”"),
      quit: n("You tell Pat, “I quit.” Pat looks surprised. “Why?”", [
        c("Tell Pat about the bus", "stay", "“That’s all? We can fix that!” says Pat."),
        c("Say “I just want to”", "gone", "Pat says, “Okay. I’m sorry to lose you.”")
      ]),
      stay: end("You keep your job, with Friday mornings. Talk to your supervisor before you make a big choice."),
      gone: end("Two weeks later, you miss the job. You call Pat. “I still need someone,” says Pat. “Let’s talk.”", {
        time: "Two weeks later",
        at: "home",
        with: me
      })
    },
    "skill-boss-feedback": {
      ask: n("What will you try?", [
        c("Take the earlier bus", "bus", "You’re on time on Monday, Tuesday and Wednesday."),
        c("Set two alarms", "alarm", "It works for a week. Then you sleep through both."),
        c("Ask to start 15 minutes later", "shift", "“That could work,” says Pat. “Let’s try it for a month.”", {
          or: [or("bus", "“I can’t do that,” says Pat. “We open at 9.” You try the earlier bus.")]
        })
      ]),
      bus: n(
        "On Thursday, the bus breaks down. You’ll be late again.",
        [
          c("Text Pat before 9", "good", "“Thanks for telling me. That’s all I need,” writes Pat."),
          c("Hope that Pat doesn’t see", "seen", "Pat is standing at the door.")
        ],
        { time: "On Thursday", at: "bus", with: me }
      ),
      good: end("Pat says, “You’ve changed a lot this month.” You took hard feedback well, and you fixed it."),
      seen: end("“The bus broke down,” you say. “Then text me,” says Pat. It’s not only about being late."),
      alarm: n(
        "You’re late again, and you feel bad.",
        [
          c("Tell Pat, and ask for one more idea", "good2", "“My sister puts her alarm in the kitchen,” says Pat."),
          c("Ask Sam to knock on my door", "good2", "Knock, knock, knock. Every morning at 7.")
        ],
        { time: "A week later" }
      ),
      good2: end("That’s the one that works. A plan can take two or three tries."),
      shift: end("You start at 9:15 and stay until 5:15. You haven’t been late since."),
      upset: n(
        "You’re still mad the next day. Pat says, “Do you want to talk?”",
        [
          c("Say “I felt like you were attacking me”", "plan", "“I’m sorry it felt that way,” says Pat. You make a plan together."),
          c("Say “No”", "coach", "Pat says, “Okay. My door is open.”")
        ],
        { time: "The next day" }
      ),
      coach: end("You talk to your job coach first. Then the two of you talk to Pat. It goes much better.", { time: "Two days later" })
    },
    "skill-boss-confused": {
      "start.0": [or("rush", "“I just did!” says Pat. The phone is ringing.")],
      rush: n("Pat is busy, and you still don’t know how.", [
        c("Ask “When is a good time to show me?”", "show", "“After lunch,” says Pat. After lunch, Pat shows you slowly."),
        c("Ask Alex", "show", "Alex has done it a hundred times. “Watch me do one.”"),
        c("Guess", "guess", "You put the wrong prices up.")
      ]),
      watch: n(
        "The next day, you do ten by yourself. Number 11 looks different.",
        [
          c("Stop and ask about number 11", "good11", "“Oh, that’s a sale tag. It goes on top,” says Pat."),
          c("Do it like the others", "wrong11", "Later, a customer says, “The sign says half price!”"),
          c("Look at my notes", "good11", "You wrote it down yesterday: yellow tags go on top.")
        ],
        { time: "The next day" }
      ),
      good11: end("By Friday, you’re teaching a new worker how to do it.", { time: "On Friday" }),
      wrong11: end("Pat gives the customer the low price and shows you the yellow tag. It’s one tag. You got ten right."),
      quiet: n(
        "The prices are still wrong. A customer asks, “Is this really $1?”",
        [
          c("Say “Let me check for you”", "help", "Pat fixes it and shows you again. “Next time, just ask me.”"),
          c("Say yes", "lost", "They buy ten.")
        ],
        { time: "An hour later" }
      ),
      lost: end("The store loses $40. Pat isn’t mad at the mistake. “You didn’t understand, and you didn’t say so,” says Pat.")
    },
    /* ── Volunteering ── */
    "skill-vol-shelter": {
      "rules.0": [or("follows", "You cross. The other dog’s owner crosses, too. “They want to say hi!” she says.")],
      follows: n("Pepper’s back goes stiff.", [
        c("Say “Please stay back. He’s in training”", "cross", "“Oh! Okay,” she says, and stops."),
        c("Turn around and walk the other way", "cross", "Pepper relaxes after a few steps."),
        c("Let them say hi, to be nice", "meet", "Pepper barks and jumps.")
      ]),
      meet: n("The other owner is upset. “Your dog is dangerous!”", [
        c("Say “I’m sorry” and move Pepper away", "report", "You walk until it’s quiet. Pepper calms down."),
        c("Say “I told you!”", "report", "She walks off. Your hands are shaking.")
      ]),
      report: end("You tell Gus everything. “Nobody’s hurt, and you told me. That’s good volunteer work,” he says."),
      stop: n("Pepper sits. A little boy runs up. “Doggy!”", [
        c("Hold up my hand and say “Wait, please”", "boy", "The boy stops. His dad says, “Good listening!”"),
        c("Let him pet Pepper", "lucky", "Pepper licks his face. Phew.")
      ]),
      boy: end("You show him how to wave at a dog. Ask about the rules next time, and you’ll be ready for anything."),
      lucky: end("It went fine this time. Gus says, “Pepper doesn’t always like kids. Please ask me first.”")
    },
    "skill-vol-park": {
      "gloves.0": [or("alone", "You call Kwame, but he’s on the other side of the park.")],
      alone: n("Children are playing close to you.", [
        c("Stay next to it and send Lena to get Kwame", "tell", "Lena runs. Kwame comes with his special box."),
        c("Cover it with a bucket and get Kwame", "tell", "Nobody can touch it now. Kwame says, “Clever!”"),
        c("Leave it and find Kwame", "gone", "When you come back, you can’t find the spot.")
      ]),
      gone: n("Somewhere in this grass, there’s a needle.", [
        c("Tell everyone to stay off the grass", "tell", "You all look together, slowly. Lena sees it."),
        c("Say “Maybe I was wrong”", "found", "Kwame shakes his head. “We have to look.”")
      ]),
      found: end("It takes 20 minutes, but Kwame finds it. Next time, someone stays, and someone else goes."),
      pick: n("It pokes through your glove. There’s a tiny drop of blood.", [
        c("Tell Kwame right now", "clinic", "Kwame washes it with you and drives you to the clinic."),
        c("Wipe it off and say nothing", "clinic", "Lena saw it. She gets Kwame, and you go to the clinic.")
      ]),
      clinic: end("The nurse gives you medicine to be safe. With needles, always get help the same day.", {
        time: "An hour later",
        at: "clinic",
        with: ["Mei"]
      })
    },
    /* ── Laundry and hospital jobs ── */
    "skill-laun-mix": {
      "start.0": [or("two", "Tag 42 has “1 blue shirt.” Tag 41 has “1 blue shirt,” too!")],
      two: n("Two orders, and both have a blue shirt.", [
        c("Look in both bags", "tagged", "Bag 41 already has its shirt. So this one is for 42."),
        c("Ask Rosa", "tagged", "Rosa looks at the size. “Tag 42 is a large. This is a large.”"),
        c("Pick one", "wrong", "You put it in 41. Later a customer says, “This isn’t mine.”")
      ]),
      fix: n(
        "The customer from tag 42 comes in. “Is my order ready?”",
        [
          c("Say “I mixed them up. It’s fixed now”", "honest", "He checks the bag. “No problem. Thanks for telling me.”"),
          c("Just give him the bag", "honest", "It’s all there. He never knows that anything went wrong.")
        ],
        { time: "Ten minutes later" }
      ),
      honest: end("Both orders are right. You fixed it and said sorry. That’s what customers remember.")
    },
    "skill-hosp-sick": {
      "start.0": [or("short", "“Oh no,” says Mei. “Two others are sick, too. Are you sure?”")],
      short: n("You feel bad for Mei, and you have a fever.", [
        c("Say “Yes, I’m sure. I have a fever”", "call", "“You’re right. Stay home,” says Mei. “I’ll find someone.”"),
        c("Say “I’ll come in”", "go", "At the door, Mei looks at you. “You’re really sick. I shouldn’t have asked.”")
      ]),
      plan: n(
        "It’s the next day. You feel fine, but your fever only went away this morning.",
        [
          c("Wait one more day and call Mei", "wait", "“Good. That’s the rule,” says Mei."),
          c("Go in, because I feel fine", "early", "Mei takes your temperature at the door."),
          c("Call and ask", "wait", "“One whole day with no fever,” says Mei. “See you tomorrow.”")
        ],
        { time: "The next day" }
      ),
      wait: end("On Thursday, you’re back. An old man on the third floor says, “I missed you!”", {
        time: "On Thursday",
        at: "ward",
        with: ["Mei"]
      }),
      early: end("It’s normal, but Mei sends you home. “The people here can get very sick. One more day.”", { at: "ward", with: ["Mei"] })
    }
  });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsJobs;
