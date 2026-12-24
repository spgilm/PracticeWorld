/**
 * story-paths-chapters.js — More ways each chapter can go, and choices that carry into later chapters (roadmap items 216–245).
 * `needs`, `unless` and `when` can read a flag that an earlier chapter set, so a story that was played another way opens
 * other doors later. story-paths-life.js explains the keys.
 */
const storyPathsChapters = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const me = ["Player"];
  return Object.freeze({
    "mc-faith": {
      "listened~": { at: "home", with: ["Casey"] },
      "nope~": { at: "home", with: ["Lena"] }
    },
    "sh-4": { "nexttime~": { at: "home", with: ["Andre"] } },
    "sh-5": { "yes~": { at: "home", with: ["Andre", "Rosa"] } },
    /* ── My first job ── */
    "fj-1": {
      "start.0": [or("busy", "Pat’s radio buzzes. “Hold on. Someone needs me up front.”")],
      busy: n("You’re alone in the stockroom, and you don’t know what to do.", [
        c("Read the labels on the shelves while I wait", "list", "Pat comes back. “You’re learning already!” You get a checklist, too.", {
          sets: { checklist: true }
        }),
        c("Find someone else to ask", "meet", "“I’m Alex,” says a coworker. “Come with me. I’ll show you.”", { sets: { metAlex: true } }),
        c("Wait by the door", "memory", "Ten minutes later, Pat is back and in a hurry.")
      ]),
      meet: n(
        "At lunch, Alex says, “Do you want to sit with us?” The break room is loud.",
        [
          c("Say yes, and sit at the end of the table", "lunchend", "Alex tells you everyone’s name.", { sets: { lunchCrew: true } }),
          c("Say “I need some quiet. Tomorrow?”", "quietend", "“Sure! There’s a bench out back,” says Alex.", {
            sets: { quietBench: true }
          })
        ],
        { time: "At lunch", at: "breakroom", with: ["Alex"] }
      ),
      lunchend: end("You and Alex unload a box together after lunch. Your first morning went well.", { at: "warehouse" }),
      quietend: end("You eat on the bench in the sun. Now you know where the quiet spot is.", { at: "park", with: me })
    },
    "fj-2": {
      "rush.1": [or("cutagain", "Pat says okay, but stays close. A minute later, the knife slips again.")],
      cutagain: n("This time it cut your glove. Your heart is beating fast.", [
        c("Close the knife and ask for help", "show", "Pat shows you slowly. “Cut away from your body.”", { sets: { askedHelp: true } }),
        c("Say “I don’t want to use the knife”", "swap", "“That’s fine,” says Pat. “You can stack, and Alex can cut.”")
      ]),
      swap: end("You two are a good team. Nobody has to do every job."),
      rotate: n("Alex walks by with a full cart. One wheel is stuck.", [
        c("Help push it", "pushed", "“Thanks! I owe you one,” says Alex.", { sets: { helpedAlex: true } }),
        c("Finish my shelf first", "shelf", "“No worries,” says Alex.")
      ]),
      pushed: end("The shelf is neat, and you made Alex’s day easier."),
      shelf: end("The shelf looks neat, and the oldest cans are up front.")
    },
    "fj-3": {
      "start+": c("Ask Alex, who owes me one", "alexhelps", "“Aisle 6!” calls Alex. “And I can cover for you while you walk them there.”", {
        needs: "helpedAlex"
      }),
      alexhelps: n("The customer finds the rice. On the way back, you see that Alex has a long line at register 2.", [
        c("Bag for Alex until it’s shorter", "evenup", "You two are fast. The line is gone in ten minutes."),
        c("Say “Thanks!” and go back to my shelf", "evenup", "“Any time!” calls Alex.")
      ]),
      evenup: end("Helping people comes back around. Saturdays are easier with someone on your side."),
      "start.0": [or("rushed", "“I’m in a hurry,” says the customer. “Can’t you just tell me?”")],
      rushed: n("The store is so loud that it’s hard to think.", [
        c("Say “One second,” and read the signs over the aisles", "find", "“Rice, aisle 6.” You both see it."),
        c("Say “I’m new. Alex knows”", "find", "Alex points without looking up. “Six!”"),
        c("Walk away", "overload", "You go to the back. Your hands are shaking.")
      ]),
      overload: n("It’s too much. There are two more hours of Saturday.", [
        c("Tell Pat I need five minutes", "fiveback", "“Take ten,” says Pat."),
        c("Sit on the bench out back", "fiveback", "You remember the quiet spot. You breathe.", { needs: "quietBench" }),
        c("Go home without telling anyone", "walkout", "You take off your apron and leave.")
      ]),
      fiveback: end("You come back, and it’s still busy. But now you can do it."),
      walkout: end("Pat calls. “I was worried! Next time, tell me, and we’ll find you a quiet job.”", {
        time: "That evening",
        at: "home",
        with: me
      })
    },
    "fj-4": {
      "own.0": [or("cost", "Pat looks at the numbers. “We lost $60 today.” Pat doesn’t smile.")],
      cost: n("Your stomach drops. Pat isn’t yelling, but it’s quiet.", [
        c("Say “I’m sorry. Can we fix it so it won’t happen again?”", "explain", "Pat breathes out. “Yes. Different colors. Good idea.”"),
        c("Ask “Am I fired?”", "notfired", "“What? No!” says Pat. “I once lost a whole truck.”")
      ]),
      notfired: end("Pat tells you the truck story. By the end, you’re both laughing."),
      "hide+": c("Ask Alex what to do", "late", "“Tell Pat. It’s never as bad as you think,” says Alex. You go and tell Pat.", {
        needs: "metAlex",
        sets: { owned: true }
      }),
      still: n("Pat says, “I need to know that I can trust you.”", [
        c("Say “I was scared you’d be mad”", "scared", "“I’m only mad when I don’t know,” says Pat.", { sets: { owned: true } }),
        c("Say nothing", "distance", "Pat nods and walks away.")
      ]),
      scared: end("It was hard to say. Pat looks at you in a different way now, and it’s a good way."),
      distance: end("For a few weeks, Pat checks everything you do. You can still go and talk about it.")
    },
    "fj-5": {
      "start+": c("Say “I’m sorry about the price tags”", "clearair", "Pat looks up. “Thank you. I’ve been waiting to talk about that.”", {
        unless: "owned"
      }),
      clearair: n("“Why didn’t you come to me?” asks Pat.", [
        c("Say “I was scared you’d be mad”", "cleanpage", "“I get it,” says Pat. “Next time, come anyway.”"),
        c("Say “I didn’t know how to say it”", "cleanpage", "“‘I made a mistake’ is enough,” says Pat.")
      ]),
      cleanpage: end("You talk for five minutes, and then it’s done. You start month two with a clean page."),
      "prep.0": [or("notyet", "“Not yet,” says Pat. “You need to be faster on Saturdays first.”")],
      notyet: n("That’s not what you wanted to hear.", [
        c("Ask “What would show you that I’m ready?”", "goal", "“Four Saturdays with no missed breaks and no wrong tags,” says Pat."),
        c("Ask Alex to teach me on slow days", "goal", "“Tuesdays are dead,” says Alex. “Let’s do it.”", { needs: "metAlex" }),
        c("Say “Okay” and feel sad about it", "sadend", "You look at your shoes.")
      ]),
      goal: end("You write it on the back of your checklist. In five weeks, you’re on register 3.", { time: "Five weeks later" }),
      sadend: end("Pat sees it. “It’s not a no. It’s a not yet.” You feel a bit better on the bus home.")
    },
    /* ── Moving into my apartment ── */
    "ap-1": {
      "laundry.0": [or("high", "Ray says, “It’s $950, on the first.” That’s $100 more than your budget.")],
      high: n("You love the big window. You can’t pay $950.", [
        c("Ask Ray if the rent can be lower", "deal", "“$900, if you stay two years,” says Ray."),
        c("Ask Rosa about help with rent", "help", "“There’s a program for that,” says Rosa. “Let’s apply.”"),
        c("Say yes anyway", "risky", "Rosa touches your arm. “Let’s look at your numbers first.”")
      ]),
      deal: end("You ask Rosa to help you think about two years. That’s a long time, and it’s your choice."),
      help: end("You fill out the form that week. In March, the answer is yes."),
      risky: end("At Rosa’s desk, you see it: after rent, there’s $40 a week for food. You keep looking for one that fits.", {
        time: "The next day",
        at: "office",
        with: ["Rosa"]
      })
    },
    "ap-2": {
      "sign.1": [or("surprise", "A week later, you find out there’s a $50 fee for a pet. You have a cat.")],
      surprise: n(
        "You didn’t know about the fee.",
        [
          c("Ask Rosa to read the lease with me now", "copy", "It’s on page three. She shows you two other things to know.", {
            sets: { readLease: true }
          }),
          c("Hide the cat", "cathide", "Ray hears a meow in the hall.")
        ],
        { time: "A week later" }
      ),
      cathide: end("“You could have just told me,” says Ray. You pay the fee, and he brings the cat a toy."),
      "read+": c("Ask Ray to fix something before I move in", "fixfirst", "“The window sticks,” you say. Ray writes it on the lease."),
      fixfirst: end("On moving day, the window opens. If it’s in writing, it gets done.")
    },
    "ap-3": {
      "start.0": [or("late", "Two of your friends text. They can’t come.")],
      late: n("It’s only you and Rosa, and there are 20 boxes.", [
        c("Ask a neighbor for help", "neighbor", "A man with big arms says, “Sure! I’m on the third floor.”", {
          sets: { metNeighbor: true }
        }),
        c("Move only what I need today", "couch", "Bed, lamp, food, toothbrush. The rest can wait."),
        c("Try to do it all", "tired", "By box 15, you can’t feel your arms.")
      ]),
      neighbor: end("It takes an hour with three people. Now you know someone in the building."),
      tired: end("You fall asleep on the floor with your shoes on. It’s your own floor, though."),
      bed: n(
        "It’s dark now. Every sound is new. Something goes bang in the wall.",
        [
          c("Call someone I know", "firstnight", "“It’s only the heater,” says your brother. You talk for an hour."),
          c("Turn on all the lights and music", "firstnight", "Your own songs in your own home."),
          c("Go and see what it is", "firstnight", "It’s the heater. You put your hand on it. Warm.")
        ],
        { time: "That night", with: me }
      ),
      firstnight: end("Your first night in your own place.")
    },
    "ap-4": {
      "tell.0": [or("noreply", "You send it. Two days go by. No answer.")],
      noreply: n(
        "Drip, drip, drip. It’s keeping you awake.",
        [
          c("Send it again, and add a picture", "write2", "“Sorry! I missed the first one,” Ray writes. “Thursday at 10.”", {
            sets: { reportedRepair: true }
          }),
          c("Show Rosa the lease. It says 3 days", "write2", "Rosa reads it with you and calls Ray. He comes the next morning.", {
            needs: "readLease",
            sets: { reportedRepair: true }
          }),
          c("Try to fix it with tape", "burst", "The tape holds for an hour. Then the pipe goes pop.")
        ],
        { time: "Two days later" }
      ),
      write2: end("The drip is fixed. You have it all in writing: when you asked, and when he came."),
      burst: n("Water is spraying on the floor!", [
        c("Turn the handle under the sink", "stopped", "It gets slower, and then it stops. Phew."),
        c("Knock on my neighbor’s door", "stopped", "He runs in and finds the handle in two seconds.", { needs: "metNeighbor" }),
        c("Call Ray’s emergency number", "stopped", "“Turn the handle under the sink to the right! I’m coming!”")
      ]),
      stopped: end("Ray comes that night with a new pipe. Now you know where the handle is.")
    },
    "ap-5": {
      "start+": c("Go up and thank the man from the third floor", "third", "“You’re the one with all the boxes!” he says. “Come in!”", {
        needs: "metNeighbor"
      }),
      third: n("He makes tea. He has lived here for 30 years. “Do you want to meet everybody?” he asks.", [
        c("Say yes", "meetall", "You go from door to door. By the end, you’ve met nine people and two dogs."),
        c("Say “One person at a time, please”", "meetall", "“Good idea,” he says. You start with Bea next door.")
      ]),
      meetall: end("Now the sounds in the building have names. Moving in is complete."),
      "hall.0": [or("snap", "“It’s only nine!” they say, and shut the door.")],
      snap: n("Your face feels hot. That wasn’t how you wanted to meet.", [
        c("Leave a kind note with my name", "note", "The next day, there’s a note on your door: “Sorry! Bad day. Coffee?”"),
        c("Ask Ray about quiet hours", "note", "“After 10,” says Ray. “I’ll remind everybody.” The next night is quiet."),
        c("Play my own music louder", "war", "Now nobody can sleep.")
      ]),
      note: end("You start over with coffee. Her name is Bea, and she plays the drums."),
      war: end("Ray gets four phone calls. In the morning, you and Bea both say sorry on the stairs.", {
        time: "The next morning",
        at: "hallway"
      })
    },
    /* ── Getting around on my own ── */
    "ga-1": {
      "map+": c("Ask Robin to ride it with me first", "quiet", "“Of course. Tuesday at ten?” says Robin."),
      "card.0": [or("newphone", "Your phone is at 4%. It turns off in your hand.")],
      newphone: n("No phone, no number. That can happen on a trip, too.", [
        c("Write the number on my card", "number", "Now it works when the phone doesn’t.", { sets: { number: true } }),
        c("Learn it by heart", "number", "You say it five times. Robin claps.", { sets: { number: true } }),
        c("Pack a charger", "charger", "You put one in your bag. You’ll need a place to plug it in.")
      ]),
      charger: end("You have a card and a charger. Next week, you ride together.")
    },
    "ga-2": {
      "right.0": [or("fullbus", "A man is lying across the front seats. The bus is full.")],
      fullbus: n("There’s no place to sit near the driver.", [
        c("Ask the driver to call out Pine Street", "asked", "“You got it,” says the driver.", { sets: { askedDriver: true } }),
        c("Stand and hold the rail", "stand", "You can see the street signs from here."),
        c("Get off and wait for the next one", "nextone", "Robin nods. “That’s okay. It’s your trip.”")
      ]),
      stand: end("Your legs get tired, but you count six stops and ring the bell."),
      nextone: end("The next Bus 8 is nearly empty. You sit right behind the driver.")
    },
    "ga-3": {
      seat: n("You’ve been counting. Was that four stops, or five?", [
        c("Look at my card and the street sign", "sure", "Your card says six stops. The sign says Oak Street. That’s five.", {
          needs: "card"
        }),
        c("Ask the driver", "sure", "“Pine is the next one,” says the driver."),
        c("Ring the bell now", "early", "The bus stops. It’s Oak Street.")
      ]),
      sure: end("You ring the bell at Pine Street. You did the whole trip alone."),
      early: end("You walk one more block, and there’s the library. One stop early still gets you there.", { at: "library", with: me }),
      "text.0": [or("keepstalking", "“Sure, sure,” says Amina. Then she starts to talk again.")],
      keepstalking: n("You missed a street sign.", [
        c("Hold up my hand and look out the window", "watch", "She stops. “Oh! You’re counting. Sorry.”"),
        c("Ask her to help me count", "watch", "“Ooh, a job! That was three,” says Amina."),
        c("Ask the driver which stop this is", "watch", "“Elm,” says the driver. That’s number four.")
      ])
    },
    "ga-4": {
      "start+": c("Text Robin what’s happening", "texted", "“Stay calm. What street do you see?” writes Robin.", { needs: "toldRobin" }),
      texted: n("You see a blue church and a sign: “Mill Road.”", [
        c("Send a picture of the sign", "called", "“Perfect! You’re one stop past. Get off and walk back,” writes Robin."),
        c("Ask the driver, too", "there", "Robin and the driver say the same thing. Good.")
      ]),
      "driver.0": [or("rain", "It starts to rain. Hard.")],
      rain: n("Two blocks, no coat, and your library books are in a paper bag.", [
        c("Wait in the shop doorway", "dry", "A woman smiles. “It never lasts.” After ten minutes, it stops."),
        c("Run", "wet", "Splash, splash, splash."),
        c("Ask in the shop for a plastic bag", "dry", "They give you two: one for the books, and one for your head.")
      ]),
      "rain~": { season: "rain" },
      dry: end("You get to the library 20 minutes late, and your books are dry.", { at: "library" }),
      wet: end("You’re dripping on the library floor. The librarian brings you a towel. You did it, rain and all.", { at: "library" })
    },
    "ga-5": {
      cards: n("On the bus, Nia drops her card. It’s gone under the seats.", [
        c("Give her mine", "gave", "You know the way by heart now. She holds it with both hands.", { needs: "card" }),
        c("Ask her what she remembers", "hint", "“Eight. Six stops. Pine Street!” She knew it all."),
        c("Look for it together", "found", "A boy finds it by the door.")
      ]),
      "cards~": { at: "busride" },
      "how~": { at: "bus" },
      gave: end("The card that helped you now helps Nia. You don’t need it anymore."),
      found: end("You both hold on to it for the rest of the trip."),
      "how.0": [or("doors", "She doesn’t look. The doors close. Bus 6 drives off with Nia on it!")],
      doors: n("Nia is on the wrong bus, and you’re at the stop.", [
        c("Call her: “Get off at the next stop and wait”", "caught", "You walk fast. She’s there, waving."),
        c("Call Robin", "caught", "“Tell her to get off at the next stop. I’ve done that, too!” says Robin.", { needs: "number" }),
        c("Wait for her to come back", "caught", "Fifteen minutes later, she walks around the corner. “Wrong bus!”")
      ]),
      "doors~": { at: "stop", with: me },
      caught: end("You both laugh about it at the library. She’ll never forget to look at the number again.", {
        at: "library",
        with: ["Nia"]
      })
    },
    /* ── A new friendship ── */
    "nf-1": {
      "start.0": [or("shyfox", "Ines pulls the paper closer. She doesn’t say anything.")],
      shyfox: n("Maybe she’s shy. Maybe she wants to be alone.", [
        c("Sit down and draw, too", "draw", "You draw. After a while, she looks over."),
        c("Say “I’ll be over there if you want to talk”", "wave", "Ten minutes later, she waves at you."),
        c("Ask again", "tooMuch", "“Why a fox? Do you like foxes? Is it a real fox?”")
      ]),
      tooMuch: end("Ines gets up and moves to another table. Next week, you just smile. This time, she smiles back."),
      swap: n("“Can I have your number?” asks Ines.", [
        c("Give it to her", "gavenum", "She writes it next to the fox."),
        c("Say “Let’s talk here next week first”", "slow", "“Okay! See you Tuesday,” says Ines.", { sets: { slow: true } })
      ]),
      gavenum: end("You swap phone numbers after club. You may have a new friend."),
      slow: end("Next Tuesday, she saves you a seat. Then you swap numbers.", { time: "A week later" })
    },
    "nf-2": {
      "chat.0": [or("quietphone", "The three dots come up. Then they go away.")],
      quietphone: n("She was writing, and then she stopped. An hour goes by.", [
        c("Leave it and make dinner", "fine", "Later she writes, “Sorry! My mom called.”"),
        c("Send one message: “Talk tomorrow!”", "bye", "She sends a thumbs-up at nine."),
        c("Send “Did I do something wrong?”", "sorry", "She writes, “No! My mom called. You worry a lot 😅”")
      ]),
      music: n("The song is very loud. You don’t like it.", [
        c("Write “Too loud for me! Try this one”", "taste", "“Ooh, I like yours, too,” she writes."),
        c("Write “I love it!”", "pretend", "She sends you nine more like it.")
      ]),
      taste: end("You don’t have to like the same things. You both like music, and that’s enough."),
      pretend: end("Nine loud songs. You tell her the truth tomorrow. She laughs and sends you a soft one.")
    },
    "nf-3": {
      "start.0": [or("cantpark", "“I can’t do the park,” says Ines. “There are too many people on Saturdays.”")],
      cantpark: n("You like the park. She doesn’t.", [
        c("Ask “Where do you like to go?”", "ask", "“The pond, early. Before the crowds,” says Ines."),
        c("Say “What about my place? We can draw”", "myplace", "“I’d like that,” says Ines."),
        c("Say “But I want to go to the park!”", "stuckplan", "Ines looks at her cup.")
      ]),
      myplace: n("You’ve only known Ines for a few weeks.", [
        c("Ask my roommate to be home, too", "homeplan", "Sam says, “Sure. I’ll be in my room.”"),
        c("Change it to the library", "library", "“They have big tables,” says Ines. “Good idea.”")
      ]),
      homeplan: end("Saturday at two, your place, with Sam at home. You buy blue paper."),
      library: end("The library has big tables and it’s quiet. It’s a good place to get to know someone.", {
        at: "library",
        with: ["Ines"]
      }),
      stuckplan: end("You both go quiet. That night you write, “Sorry. Where would YOU like to go?” She writes back right away.", {
        time: "That night",
        at: "home",
        with: me
      })
    },
    "nf-4": {
      "text+": c("Tell her “I’m at the pond, like we said”", "pondfix", "“The pond! You’re right! I forgot. Stay there!” she writes.", {
        needs: "pond"
      }),
      pondfix: end("She runs up with two cookies. You had a clear plan, and that made it easy to fix."),
      "mad+": c("Send her a song", "songfix", "She sends one back. Then she writes, “Can we talk?”", { needs: "music" }),
      songfix: end("Sometimes a song says it first. You talk for an hour, and it’s okay again."),
      "look.0": [or("cry", "Ines starts to cry. “I thought you forgot about me.”")],
      cry: n("You were hurt, too. She’s crying now.", [
        c("Say “I was here the whole time. I’m sorry it hurt”", "told", "She wipes her eyes. “I’m sorry, too.”", { sets: { told: true } }),
        c("Sit next to her and say nothing", "over", "After a while, she leans on your arm."),
        c("Say “I’m the one who should be upset!”", "space", "“I need to go home,” she says.")
      ])
    },
    "nf-5": {
      help: n(
        "The party is in full swing. Your head starts to hurt.",
        [
          c("Tell Ines I need ten minutes outside", "tenmin", "“Come on. I need it, too,” she says. You both sit on the steps."),
          c("Go home and text her", "texted", "“Go! Rest! You came early, and that meant a lot,” she writes."),
          c("Stay until I can’t anymore", "toolong", "You put your hands over your ears in the kitchen.")
        ],
        { time: "Two hours later" }
      ),
      tenmin: end("You sit on the steps with two plates of cake. It’s the best part of the party."),
      texted: end("You leave after two hours. A good friend is happy that you came, not mad that you left."),
      toolong: end("Ines finds you and walks you home. “Next year: just us and a cake,” she says. You both like that idea."),
      "small.0": [or("sister", "“Is it okay if my sister comes?” asks Ines.")],
      sister: n("You planned for two. Now it’s three.", [
        c("Say yes", "sunday3", "Her sister brings a card game."),
        c("Say “I’d like it to be just us”", "sunday", "“Okay. I’ll see her on Saturday,” says Ines.")
      ]),
      sunday3: end("Three forks, one cake. Her sister draws foxes, too.")
    },
    /* ── My health, my say ── */
    "hs-1": {
      "tell.1": [or("callhard", "You pick up the phone. Your mind goes blank.")],
      callhard: n("The phone is ringing. You don’t know what to say.", [
        c("Hang up and write it down first", "own", "“My knee hurts. I need a visit.” Seven words. You call again."),
        c("Wave to Dana", "soon", "Dana pulls up a chair and holds up a card: “Say your name first.”"),
        c("Send a message on the clinic’s website", "online", "You type it. No talking at all.")
      ]),
      online: end("They write back in an hour: “Can you come on Thursday?” You didn’t have to say a word."),
      ready: n(
        "It’s two in the morning. Your knee is big and hot, and it hurts a lot more.",
        [
          c("Call the nurse line", "nurse", "“Red, hot and very sore? Go in tonight, please,” says the nurse."),
          c("Wake Dana’s night staff", "nurse", "They look at your knee and call the nurse with you."),
          c("Wait until morning", "morningcall", "You don’t sleep. At eight, you call.")
        ],
        { time: "That night", with: me }
      ),
      nurse: end("They look at it and give you something for the night. The doctor will see you on Thursday, too."),
      morningcall: end("“Come in now,” they say. Next time, you know that there’s a nurse you can call at night.")
    },
    "hs-2": {
      "when.1": [or("weeks", "“A long visit? The next one is in three weeks,” says the voice.")],
      weeks: n("Three weeks is a long time with a sore knee.", [
        c("Ask “Can you call me if someone cancels?”", "cancel", "“Yes. You’re first on the list.”", { sets: { longVisit: true } }),
        c("Take a short visit this week", "three", "“Thursday at three,” says the voice."),
        c("Say “It really hurts. I can’t wait”", "sooner", "“Let me ask the nurse… She says tomorrow at one.”")
      ]),
      cancel: end("Two days later, the phone rings. “We have a long visit tomorrow. Do you want it?” Yes!", { time: "Two days later" }),
      sooner: end("You said how bad it was, so they made room. Tomorrow at one.")
    },
    "hs-3": {
      "start+": c("Give her my notes to read", "written2", "“Stairs, mornings, after work,” reads Priya. “This tells me a lot.”", {
        needs: "notes"
      }),
      written2: n("“It says it’s worst in the morning,” says Priya to you. “What do you do in the mornings?”", [
        c("Tell her about the stairs at work", "notesend", "“Three floors? That explains it,” says Priya."),
        c("Show her on my phone how many steps I walk", "notesend", "“That’s a lot! Good for you,” says Priya.")
      ]),
      notesend: end("You didn’t have to remember it all in the room. Your notes did that for you."),
      "say.0": [or("fastdoc", "She says it again, just as fast.")],
      fastdoc: n("You still don’t understand.", [
        c("Say “Please use easy words”", "plain", "“Sorry. The part that bends is sore,” says Priya."),
        c("Ask her to draw it", "written", "She draws your knee and puts an X on it."),
        c("Nod", "nodded", "You nod. Dana looks at you.")
      ]),
      nodded: n("Dana’s device says, “Do you want her to say it another way?”", [
        c("Say “Yes, please”", "plain", "Priya says it with small words this time."),
        c("Shake my head", "home2", "You leave with a paper you can’t read.")
      ]),
      home2: end("At home, you and Dana look up each word. Next time, you’ll hold up a card: “Say it again, please.”", {
        time: "At home",
        at: "home"
      })
    },
    "hs-4": {
      "compare.0": [or("hurts", "You try one. “Ow!”")],
      hurts: n("Priya stops. “Did that hurt, or was it just hard?”", [
        c("Say “It hurt”", "wrap", "“Then not that one,” says Priya. You try on the blue wrap.", { sets: { wrap: true } }),
        c("Say “It was just hard”", "ex", "“Good. Hard is okay. Hurt is not,” says Priya.", { sets: { exercises: true } }),
        c("Say “I’m not sure”", "both", "“Then let’s go slowly, and do both,” says Priya.", { sets: { exercises: true, wrap: true } })
      ]),
      both: end("One small exercise and a blue wrap. You can stop either one."),
      "start+": c("Ask for more time to talk", "talked", "“You booked the long visit. We have 20 more minutes,” says Priya.", {
        needs: "longVisit"
      }),
      talked: n("You ask all six questions on your list. There’s still time.", [
        c("Pick the exercises", "ex", "Priya shows you two of them.", { sets: { exercises: true } }),
        c("Pick the wrap", "wrap", "You try it on. It’s blue.", { sets: { wrap: true } }),
        c("Take both pages home", "home", "You can read them with someone you trust.")
      ])
    },
    "hs-5": {
      "same.0": [or("sameplan", "“Priya says to give it two more weeks,” says the caller.")],
      sameplan: n("You’ve already waited two weeks. It still hurts.", [
        c("Say “That doesn’t work for me. I want to be seen”", "visit", "“You’re right to say so. Thursday at three?”"),
        c("Ask what should change by then", "deadline2", "“You should be able to do the stairs. If not, call us that day.”"),
        c("Say okay, but tell Dana how I feel", "deadline2", "Dana types, “Let’s write down each day how it is.”")
      ]),
      deadline2: end("Now you know when to stop waiting. If it gets worse before then, call your own doctor or nurse."),
      "better+": c("Tell them which exercise I like", "liked", "“The one on the stairs? I’ll tell Priya!” says the caller.", {
        needs: "exercises"
      }),
      liked: end("Priya writes it in your file. When something new hurts, you know that your own doctor or nurse listens.")
    },
    /* ── Speaking up ── */
    "su-1": {
      "say.0": [or("notsure", "Lee looks at the floor. “They never listen to us.”")],
      notsure: n("Lee has tried before, and it didn’t work.", [
        c("Ask “What happened last time?”", "learned", "“I got mad, and they stopped the meeting,” says Lee.", { sets: { lee: true } }),
        c("Say “I’ll go first. You can watch”", "lee", "Lee thinks. “Okay. I’ll be there.”", { sets: { lee: true } }),
        c("Say “Never mind, then”", "tomorrow", "On the way home, you’re still thinking about it.")
      ]),
      learned: end("Now you know what to do in another way this time. Lee smiles for the first time today.")
    },
    "su-2": {
      "sign.0": [or("torn", "The next morning, your sign is gone. Someone took it down.")],
      torn: n(
        "You worked hard on that sign.",
        [
          c("Ask Robin what happened", "allowed", "“Signs need a stamp from the desk,” says Robin. “Here. Now nobody can take it down.”"),
          c("Make a new one, bigger", "count", "By Friday, there are nine names on it.", { sets: { names: true } }),
          c("Ask people one by one", "lunch", "You start with Nia. “I want that! But I’m scared to speak.”")
        ],
        { time: "The next morning" }
      ),
      allowed: n("There’s a rule about signs. Nobody told you.", [
        c("Put it back up with the stamp", "count", "Five people want later rides.", { sets: { names: true } }),
        c("Ask “What other rules should I know?”", "rulesend", "Robin gives you one page. “Nobody ever asks me that!”", {
          sets: { names: true }
        })
      ]),
      rulesend: end("Page one, rule four: “Anyone can ask for ten minutes with the board.” That’s good to know.")
    },
    "su-3": {
      "letter.0": [or("rewrite", "Lee reads it and shakes his head. “It sounds so mad.”")],
      rewrite: n("You are mad. But you want them to say yes.", [
        c("Start with what I like about movie night", "check", "“We love movie night. We can’t get home from it.” Lee nods."),
        c("Leave it as it is", "signed", "“Okay. It’s how we feel,” says Lee. He signs it first."),
        c("Ask Lee to write the first line", "check", "Lee writes, “We have an idea.” It sounds like both of you.")
      ]),
      practice: n(
        "The night before the meeting, you can’t sleep. What if you forget it all?",
        [
          c("Put the card in my shoe", "shoe", "Tomorrow, you’ll feel it when you walk in.", { needs: "speakCard" }),
          c("Call Lee", "calllee", "“I can’t sleep, either!” says Lee. You practice on the phone."),
          c("Say it one more time, and then stop", "calllee", "It’s good. You turn off the light.")
        ],
        { time: "The night before", at: "home", with: me }
      ),
      shoe: end("You laugh when you think about it. A card in a shoe. You fall asleep."),
      calllee: end("You’ve said it before, so you can say it again.")
    },
    "su-4": {
      "ask.0": [or("no", "“I’m sorry,” says Robin. “There’s no money this year.”")],
      no: n("The room is quiet. That’s a no.", [
        c("Show the page of names", "names2", "Robin counts. “Nine people? I didn’t know it was so many.”", { needs: "names" }),
        c("Ask “What could we do that costs nothing?”", "earlier", "“We could start the movie at four,” says Lee. Robin writes it down."),
        c("Say “Okay” and leave", "gaveup", "Lee rolls after you. “We’re not done, are we?”")
      ]),
      names2: end("“Let me try for one night a month,” says Robin. Nine names did what one voice couldn’t."),
      earlier: end("Movie night at four, and everyone gets the 6:30 ride. It’s a different answer, and it works."),
      gaveup: end("You’re sad on the way home. Tomorrow you’ll ask who else you can talk to. A no isn’t always the end."),
      "minute+": c(
        "Read Nia’s note first",
        "nia",
        "“I’m scared to talk. But I want to see the movie,” you read. Robin puts down the pen.",
        { needs: "niaNote" }
      ),
      nia: end("Nobody says anything for a while. Then Robin says, “Tell Nia that I heard her.”")
    },
    "su-5": {
      "start.0": [or("noride", "It’s nine. It’s dark. The ride isn’t there.")],
      list: n(
        "Two months later, your list has 31 names on it. Robin asks, “Will you show it to the board?”",
        [
          c("Say yes, and take Lee and Nia", "weekly", "Nia reads the number out loud. Her voice doesn’t shake at all."),
          c("Ask Robin to show it for me", "weekly", "“I’ll say that it’s from you,” says Robin."),
          c("Say “I’d like to rest for a while”", "rest", "“You’ve done a lot,” says Robin. “It can wait until spring.”")
        ],
        { time: "Two months later", at: "office", with: ["Robin"] }
      ),
      weekly: end("The board votes. Every Friday, there’s a ride home at nine. You did that."),
      rest: end("Speaking up is work, and you can rest. The list will still be there in the spring."),
      noride: n(
        "You, Lee and Nia are outside the theater. No van.",
        [
          c("Call the ride number", "came", "“It’s in our book for ten! Sorry. We’re coming now,” they say."),
          c("Go back inside, where it’s warm, and call Robin", "came", "“I’ll fix it. Stay together,” says Robin."),
          c("Walk home", "walked", "It’s two miles. Nia is cold.")
        ],
        { at: "street" }
      ),
      came: end("The van comes at 9:25. On Monday, you and Robin write down how to check it next time.", {
        time: "Half an hour later",
        at: "pickup"
      }),
      walked: end("Robin is upset the next day. Not with you. “That should never happen. Always call me,” says Robin.", {
        time: "The next day",
        at: "centerhall",
        with: ["Robin"]
      })
    },
    /* ── A night in the hospital ── */
    "ho-1": {
      "stay.0": [or("cant", "Dana looks at her calendar. She types, “I can’t that night. I’m so sorry.”")],
      cant: n("You wanted it to be Dana.", [
        c("Ask who else could come", "fam", "Your sister says yes right away.", { sets: { person: true } }),
        c("Ask Dana to call me at seven", "callplan", "Dana types, “7:00, on video. I’ll be there.”"),
        c("Say “I’ll be okay on my own”", "pack", "Casey says, “Then I’ll check on you more often.”")
      ]),
      callplan: end("You put your charger at the top of the bag. Seven o’clock, Dana’s face on your screen.")
    },
    "ho-2": {
      "press.0": [or("cantturn", "“I can’t turn it off,” says Casey. “It watches your heart.”")],
      cantturn: n("Beep. Beep. Beep.", [
        c("Ask “Can it be softer?”", "low", "“That I can do,” says Casey. Beep, beep, very small."),
        c("Ask for earplugs", "low", "They’re orange and soft. The world gets far away."),
        c("Hold my pillow over my ears", "low", "It smells like home. You can hardly hear it now.", { needs: "pillow" })
      ]),
      light: n(
        "It’s three in the morning. You need the bathroom, and there’s a wire on your arm.",
        [
          c("Press the button", "helped", "“Good that you called,” says Casey. She rolls the machine along with you."),
          c("Pull off the wire and go", "alarm", "BEEEEP! Three nurses run in."),
          c("Wait until morning", "helped", "You can’t wait. You press the button after all.")
        ],
        { time: "At three in the morning" }
      ),
      helped: end("The button is for everything, day and night. Nobody minds."),
      alarm: end("“You scared us!” says Casey. She isn’t mad. She puts the wire back and shows you the button again.")
    },
    "ho-3": {
      "plain.0": [or("mixup", "“One pill at bedtime…” “With breakfast,” says Casey.")],
      mixup: n("You mixed it up. Good thing you said it out loud.", [
        c("Say it again", "back", "“With breakfast.” This time it’s right."),
        c("Ask her to write it on the bottle", "pill", "She draws a little sun on the lid.")
      ]),
      call: n(
        "That night at home, your bandage is wet. The page says, “Call if it’s wet.”",
        [
          c("Call the number", "called2", "“Is it clear or red? Clear is okay. Put on a dry one,” says the nurse."),
          c("Ask the person who’s with me to look", "called2", "You look at it together and call.", { needs: "person" }),
          c("Hope it dries", "worried", "You check it every ten minutes. You don’t sleep.")
        ],
        { time: "That night", at: "home", with: me }
      ),
      called2: end("Two minutes on the phone, a dry bandage, and your own bed."),
      worried: end("You call at six in the morning. “You can call at two at night, too,” says the nurse. “Really.”")
    }
  });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsChapters;
