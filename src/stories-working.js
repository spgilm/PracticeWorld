/** stories-working.js — More from the job: a question you don't want to answer, a shift that fits, the first week, changes that help,
 * mistakes, two people at once, a job coach, customers and leaving (roadmap items 383–394). Same shape as job-community.js. */
const storiesWorking = (() => {
  "use strict";
  /** One choice: its label, where it goes, what is said, other ways it can go, and anything more. */
  const c = (label, next, feedback, or, more) => ({
    label,
    next,
    feedback,
    ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}),
    ...(more || {})
  });
  const n = (text, ...choices) => ({ text, choices });
  const end = text => ({ text, end: true });
  const groups = [["working", "When work gets tricky", "Hard questions, shifts, mistakes, two people at once, and help that is too much."]];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "working", title, setting, cast, card, start: "start", nodes });

  add("wk-question", "A question I don’t want to answer", "office", ["Pat"], "Interview · Garden center. It’s going well.", {
    start: n(
      "“Do you have a disability?” asks Pat.",
      c("“I can do this job. Ask me about plants”", "back", "Pat laughs. “Okay! How often do you water a cactus?”", [
        "again",
        "“I just need to know,” says Pat."
      ]),
      c("“I’d rather not answer that”", "back", "“Oh. You’re right. I shouldn’t ask that,” says Pat."),
      c("Tell her", "told", "It’s your choice to tell. Pat nods and writes something down.")
    ),
    again: n(
      "Before a job offer, a boss shouldn’t ask this. She may not know.",
      c("“I don’t think you can ask that before an offer”", "back", "Pat looks at her paper. “I’ll check. Let’s go on,” she says."),
      c("“Do you want to know if I can lift bags?”", "back", "“Yes, that’s what I meant,” says Pat. “Can you?” You can, with a cart."),
      c("Stop the interview", "leave", "“Thank you for your time,” you say. You stand up.")
    ),
    told: n(
      "“And what does that mean for the work?” asks Pat.",
      c("“I need things in writing. Then I’m good”", "back", "“Easy,” says Pat."),
      c("“I’d like to talk about that after an offer”", "back", "“That’s fair,” says Pat.")
    ),
    back: n(
      "“Tell me about a time something went wrong at work,” says Pat. Your mind is empty.",
      c("“Can I think for a minute?”", "minute", "“Of course,” says Pat. She drinks her tea."),
      c("Look at my notes", "minute", "You wrote it down last night: the wet floor."),
      c("“Can you ask it another way?”", "minute", "“What did you do when you made a mistake?” she asks. That’s easier.")
    ),
    minute: n(
      "You tell her about the wet floor and the sign. “Do you have questions for me?” she asks.",
      c("“What would my first week be like?”", "good", "“You’d start with watering,” says Pat."),
      c("“When will I hear from you?”", "good", "“By Friday,” says Pat."),
      c("“Can I see where I’d work?”", "tour", "“Come with me,” says Pat."),
      c("“No, thank you”", "calm", "“Then we’re done,” says Pat. “It was nice to meet you.”")
    ),
    good: end("You took your time, and you kept what’s private. Now you wait until Friday."),
    tour: end("It’s warm and green, and it smells like rain. You know now that you’d like it here."),
    calm: end("You did it. You can always send a question later."),
    leave: end("You walk out. You can tell someone you trust about it. In the U.S., the EEOC can tell you about your rights.")
  });

  add(
    "wk-shift",
    "A shift that fits",
    "store",
    ["Pat"],
    "New schedule · Sunday 7 am, Monday, Wednesday until 9 pm. Art class is on Wednesday at 6.",
    {
      start: n(
        "The first bus on Sunday is at eight. And there’s art class.",
        c("Ask Pat to talk about the schedule", "talk", "“Sure. What’s up?” says Pat.", ["later", "“Not now,” says Pat. “Truck’s here!”"]),
        c("Write it down first: what works and what doesn’t", "talk", "Two problems, two ideas. You take the paper to Pat."),
        c("Say nothing", "missed", "You try to make it work.")
      ),
      later: n(
        "Pat runs to the back door.",
        c("“When can we talk?”", "talk", "“At two,” she calls. At two, she has time."),
        c("Leave a note on her desk", "talk", "She finds it at lunch. “Come and see me,” she says.")
      ),
      talk: n(
        "“I need someone on Sunday morning,” says Pat.",
        c("“I can start at nine. My bus gets here at 8:40”", "sunday", "“Nine works,” says Pat."),
        c("“I can’t do Sundays. I can do Saturdays”", "swap", "“Lee wants Saturdays off,” says Pat. “You two could swap.”"),
        c("“Okay, I’ll find a ride for seven”", "ride", "“Great,” says Pat. You’re not sure how yet.")
      ),
      sunday: n(
        "“And Wednesday until nine?” asks Pat.",
        c("“I have a class at six. Can I leave at five?”", "both", "“If you come in at one,” says Pat.", [
          "half",
          "“Not every week,” says Pat. “Every other one.”"
        ]),
        c("“I’ll miss my class this once”", "once", "“Just this once,” says Pat. She writes that down, too.")
      ),
      swap: n(
        "Lee is in the break room.",
        c("“Would you swap Sunday for Saturday?”", "both", "“Yes!” says Lee. “I have a wedding.” You tell Pat together."),
        c("Ask Pat to ask Lee", "both", "“Better if you two talk,” says Pat. You do, and it works.")
      ),
      half: n(
        "Every other Wednesday.",
        c("“Okay. Let’s try it”", "once", "You tell your art teacher. She doesn’t mind."),
        c("“That class is important to me”", "both", "Pat looks at the plan again. “Drew can do evenings,” she says.")
      ),
      ride: {
        ...n(
          "Nobody can drive you at six thirty in the morning.",
          c("Tell Pat now, not on Sunday", "sunday", "“Thanks for telling me early,” says Pat. “Come at nine.”"),
          c("Take a taxi", "costly", "It costs $22. You earn $15 an hour.")
        ),
        time: "On Friday",
        at: "home",
        with: ["Player"]
      },
      missed: {
        ...n(
          "It’s Sunday, five past seven. You’re at the bus stop. The bus comes at eight.",
          c("Call Pat", "sunday", "“Come when you can,” she says. “On Monday, we’ll fix the plan.” On Monday, she says nine o’clock."),
          c("Hope nobody sees it", "costly", "You get there at 8:40. Pat is at the door.")
        ),
        time: "On Sunday",
        at: "street",
        with: ["Player"]
      },
      both: end("Your job, your class and your bus all fit. You asked, and you had an idea ready."),
      once: end("You gave a little, and so did Pat. If it doesn’t work, you can ask again."),
      costly: end("Pat says, “Tell me next time. We’ll find a way.” Next week’s plan starts at nine.")
    }
  );

  add("wk-week", "My first week, day by day", "warehouse", ["Lee"], "Monday · New job. Lee shows you around. There’s a lot to remember.", {
    start: n(
      "“Coats here, tools there, call me if the belt stops,” says Lee.",
      c("Write it down", "tuesday", "You have a small notebook now.", ["fast", "Lee is already at the next door."], { sets: "notes" }),
      c("“Can you show me again?”", "tuesday", "Lee shows you again, slower.", undefined, { sets: "asked" }),
      c("Nod", "tuesday", "You’ll work it out.")
    ),
    fast: n(
      "You missed half of it.",
      c("“Lee, wait! I’m writing”", "tuesday", "“Sorry! I walk fast,” says Lee. He waits.", undefined, { sets: "notes" }),
      c("Ask someone else later", "tuesday", "Nia from packing tells you over lunch.", undefined, { sets: "asked" })
    ),
    tuesday: {
      ...n(
        "The belt stops. Everyone looks at you. You’re the closest.",
        c("Call Lee", "thursday", "“On my way,” says Lee. “Good. Don’t touch it.”"),
        { label: "Look in my notebook", next: "thursday", feedback: "“Belt stops: call Lee.” You call him.", needs: "notes" },
        {
          label: "Do what Lee showed me twice",
          next: "thursday",
          feedback: "You press the yellow button and call him. That’s right.",
          needs: "asked"
        },
        c("Wait for someone else to do something", "stuck", "Two minutes go by. The boxes pile up.")
      ),
      time: "On Tuesday"
    },
    stuck: n(
      "Lee comes running. “Why didn’t anyone call?”",
      c("“I wasn’t sure what to do”", "thursday", "“Then we put up a sign,” says Lee. “Belt stops: call 12.”"),
      c("“I’m sorry”", "thursday", "“Next time, call,” says Lee. “Even if you’re not sure.”")
    ),
    thursday: {
      text: "Something new: “Today you’re on labels,” says Lee. You just got good at boxes.",
      time: "On Thursday",
      when: [{ has: "notes", text: "Something new: “Today you’re on labels,” says Lee. You open your notebook to a new page." }],
      choices: [
        c("“Show me first, please”", "friday", "He does three. You do three. He checks.", [
          "alone",
          "“Nia will show you,” says Lee. Nia isn’t there."
        ]),
        c("“Can I stay on boxes one more day?”", "friday", "“One more day,” says Lee. “Labels tomorrow.”"),
        c("“Okay,” and start", "alone", "How hard can labels be?")
      ]
    },
    alone: n(
      "Ten labels are on crooked.",
      c("Stop and get someone", "friday", "“Easy to fix,” says Nia. “They peel off if you’re quick.”"),
      c("Put them under the others", "found", "Nobody sees it today.")
    ),
    found: {
      ...n(
        "Lee found the crooked ones.",
        c("“That was me. I didn’t know how”", "friday", "“Thanks for telling me,” says Lee. “Now I’ll show you.”"),
        c("“I needed more help on Thursday”", "friday", "“You did,” says Lee. “That’s on me, too.”")
      ),
      time: "On Friday morning"
    },
    friday: {
      ...n(
        "“How was your first week?” asks Lee.",
        c("“Good. Boxes are my thing”", "liked", "“I can see that,” says Lee."),
        c("“It’s a lot. Can we go over it on Monday?”", "monday", "“Ten minutes, first thing,” says Lee."),
        c("“I’m not sure this is for me”", "unsure", "“One week is short,” says Lee. “Tell me after two more.”")
      ),
      time: "On Friday"
    },
    liked: end("One week done. You know where the coats go, and who to call."),
    monday: end("On Monday, Lee brings coffee and a list. By ten, it’s much clearer."),
    unsure: end("You can like it more later, or not. Two more weeks, and you’ll know.")
  });

  add("wk-noise", "The first idea didn’t help", "warehouse", ["Pat"], "At work · It’s too loud. Last week, Pat said yes to headphones.", {
    start: n(
      "The headphones help with noise. But now you don’t hear people call you.",
      c("Tell Pat it isn’t working yet", "talk", "“What happens?” asks Pat.", [
        "tried",
        "“We tried that already,” says Pat. “Didn’t it work?”"
      ]),
      c("Ask the others to wave at me", "wave", "“Sure,” says Omar. He waves with both arms."),
      c("Take them off and get through it", "tired", "By two o’clock, your head hurts.")
    ),
    tried: n(
      "She thinks it’s done.",
      c("“It helped with one part. Now there’s another”", "talk", "“Oh, I see,” says Pat. “Go on.”"),
      c("Show her my list of what’s hard and when", "talk", "“Mornings are fine, afternoons aren’t,” she reads.")
    ),
    talk: n(
      "“What else could we try?” asks Pat.",
      c("Work at the quiet end after lunch", "quiet", "“We can do that from tomorrow,” says Pat."),
      c("A light that blinks when someone needs me", "light", "“I’ll ask what it costs,” says Pat."),
      c("“I don’t know. Can we ask someone?”", "expert", "“There’s a free service for that,” says Pat. “We can call together.”")
    ),
    tired: {
      ...n(
        "It’s the third day like this.",
        c("Tell Pat", "talk", "“I’m glad you came,” says Pat. “I thought it was fixed.”"),
        c("Ask someone I trust what to do", "talk", "“Tell Pat what you told me,” they say. You do.")
      ),
      time: "On Wednesday"
    },
    quiet: {
      ...n(
        "It’s quieter here. It’s also a bit lonely.",
        c("Stay. The quiet is worth it", "works", "You have lunch with the others every day."),
        c("Go back to the middle in the mornings", "works", "Mornings with people, afternoons with quiet."),
        c("Try something else", "expert", "“Then we keep looking,” says Pat.")
      ),
      time: "A week later"
    },
    works: end("It fits now. You can ask again if your job changes."),
    wave: n(
      "It works until Omar goes on his break. Then nobody waves.",
      c("Ask the whole team to do it", "waves", "“Like this?” asks Nia. Everyone waves at once."),
      c("Tell Pat I need something that always works", "talk", "“Let’s think,” says Pat.")
    ),
    waves: end("It costs nothing, and it works. Omar’s waves get bigger every day."),
    light: end("It takes three weeks to come. Then a little green light says, “Look up.”"),
    expert: end("They have five more ideas. The first try doesn’t have to be the last.")
  });

  add(
    "wk-box",
    "I packed the wrong box",
    "mailroom",
    ["Drew"],
    "Packing · 20 boxes. Number 12 has blue cups in it. The label says green.",
    {
      start: n(
        "You see it as you close the last box.",
        c("Open number 12 and look", "check", "Blue cups. The green ones are still on the shelf.", [
          "more",
          "Blue cups. You open number 13. Blue, too."
        ]),
        c("Tell Drew", "drew", "“Good catch,” says Drew. “Let’s see how many.”"),
        c("Close it and hope", "sent", "The truck comes at four.")
      ),
      more: n(
        "Now you’re not sure about any of them.",
        c("Check all the ones after 12", "drew", "Three are wrong. You put them to one side."),
        c("Get Drew before I open more", "drew", "“Let’s do it together,” says Drew.")
      ),
      check: n(
        "It’s only this one.",
        c("Swap the cups and make a new label", "fixed", "It takes three minutes."),
        c("Ask Drew how to fix it", "drew", "“Green in, blue out, new tape,” says Drew.")
      ),
      drew: n(
        "Your shift ends in ten minutes. There’s still one box to fix.",
        c("Write a note for the next person", "handed", "“Box 14: blue out, green in. Tape is on the shelf.”"),
        c("Stay and finish it", "fixed", "“Write down the extra time,” says Drew."),
        c("Ask Drew to finish it", "handed", "“Got it,” says Drew. “Go home.”")
      ),
      sent: {
        ...n(
          "A customer calls. “I wanted green cups!” Drew reads out the box number: 12.",
          c("“That was me. I saw it and didn’t say so”", "owned", "Drew is quiet. “Okay,” he says. “Next time, just tell me.”"),
          c("“I made a mistake. How do we fix it?”", "owned", "“We send green ones today,” says Drew. “You can write the label.”"),
          c("Say nothing", "quiet", "Drew looks around the room.")
        ),
        time: "Three days later"
      },
      quiet: n(
        "It bothers you all day.",
        c("Tell him before I go home", "owned", "“I thought so,” says Drew. “Thanks for telling me.”"),
        c("Tell my job coach and ask what to do", "owned", "“Shall we tell him together?” they ask. You do.")
      ),
      fixed: end("20 boxes, all right. You saw it, and that’s what counts."),
      handed: end("The next person knows what’s left to do. That’s part of the job, too."),
      owned: end("The green cups go out today. Mistakes get fixed faster when somebody says so.")
    }
  );

  add(
    "wk-two",
    "Two people need me",
    "thriftstore",
    ["Pat"],
    "Thrift store · Pat wants boxes moved. A customer wants a mirror from the top shelf.",
    {
      start: n(
        "“Boxes, please, before noon!” calls Pat. “Excuse me?” says the customer.",
        c("“One minute, please,” to the customer. Then ask Pat which is first", "pat", "“The customer,” says Pat. “Always the customer.”", [
          "both",
          "“Both!” says Pat. “I need both!”"
        ]),
        c("Help the customer first", "mirror", "The mirror is high up. You can’t reach it."),
        c("Do the boxes and act like I didn’t hear", "gone", "The customer waits. Then she walks to the door.")
      ),
      both: n(
        "You have two hands and one body.",
        c("“I can do one now and one in ten minutes”", "pat", "“Right. Customer now, boxes after,” says Pat."),
        c("“Can Lee do the boxes?”", "lee", "“Lee!” calls Pat. Lee comes with a cart.")
      ),
      pat: n(
        "The mirror is on the top shelf. You’re not allowed on the ladder.",
        c("“I’ll get someone who can use the ladder”", "ladder", "The customer nods. “No rush,” she says."),
        c("Offer her one that’s lower down", "low", "“Oh, this one is nicer,” she says."),
        c("Climb up anyway", "wobble", "The ladder moves under your feet.")
      ),
      mirror: n(
        "You’re not allowed on the ladder.",
        c("Get Pat", "ladder", "“Be right there,” says Pat."),
        c("“I can’t get that one, but look at these”", "low", "She likes the round one.")
      ),
      wobble: n(
        "You hold on. Pat sees you. “Come down slowly,” she says.",
        c("Come down", "ladder", "“I’ll do it,” says Pat. She isn’t angry. She’s scared for you."),
        c("“I wanted to be quick”", "ladder", "“Safe first, then quick,” says Pat.")
      ),
      gone: n(
        "“Did nobody help her?” asks Pat.",
        c("“I didn’t know what to do first”", "ask", "“Then ask me,” says Pat. “That’s what I’m here for.”"),
        c("Go after her: “I’m sorry. What did you need?”", "mirror", "“The big mirror,” she says. She comes back in.")
      ),
      lee: end("Lee moves the boxes, you help the customer, and it’s done by noon."),
      ladder: end("Pat gets the mirror. The boxes take until ten past twelve, and nobody minds."),
      low: end("She buys it. You carry the boxes after that. One thing, then the next."),
      ask: end("Now you two have a rule: customers first, and when it’s too much, ask.")
    }
  );

  add(
    "wk-coach",
    "My job coach helps too much",
    "kitchen",
    ["Robin"],
    "Café kitchen · Third month. Robin still stands next to you and tells you each step.",
    {
      start: n(
        "“Now the lid,” says Robin. You were reaching for the lid.",
        c("“I know this one. Can you stand over there?”", "over", "“Oh! Of course,” says Robin.", [
          "hover",
          "Robin takes one step back. “The lid goes on the left,” says Robin."
        ]),
        c("Ask to talk after the shift", "talk", "“Sure,” says Robin."),
        c("Say nothing and do what Robin says", "slow", "You do it all a little slower than you could.")
      ),
      hover: n(
        "That’s one step. You meant more.",
        c("“Please don’t say anything unless I ask”", "over", "Robin puts a hand over his mouth and nods."),
        c("“Let me do ten on my own, then you check”", "over", "“Ten. I’ll be in the hall,” says Robin.")
      ),
      over: n(
        "You do eight cups by yourself. Then you forget what goes in the blue ones.",
        c("Look at the picture list", "list", "There it is: oat milk."),
        c("Ask Robin", "asked", "“Do you want the answer or a hint?” asks Robin. “A hint,” you say."),
        c("Ask Mei. She works here", "asked", "“Oat milk,” says Mei. You didn’t need Robin for that.")
      ),
      slow: {
        ...n(
          "“You need me for everything, right?” says Robin. He means it kindly.",
          c("“No. I need you for the oven, not the cups”", "talk", "Robin stops. “Tell me more,” he says."),
          c("Show him: do a whole order alone", "over", "Robin watches with his arms folded. He starts to smile.")
        ),
        time: "A week later"
      },
      talk: n(
        "“What would be better?” asks Robin.",
        c("“Come two days a week, not five”", "two", "“Mondays and Thursdays?” asks Robin."),
        c("“Only help with new things”", "two", "“So, the oven,” says Robin. “And I leave the cups alone.”"),
        c("“Stay, but further away”", "list", "“I’ll sit by the door with my coffee,” says Robin.")
      ),
      list: end("You did a whole shift with one look at the list. Robin read a book."),
      asked: end("You asked when you needed it, and that’s the best kind of help."),
      two: end("Next month, Robin comes less. You can ask for more again, any time.")
    }
  );

  add(
    "wk-refund",
    "A customer wants more than I can give",
    "checkout",
    ["Mei"],
    "Checkout · No receipt, no refund. Only Mei can change that.",
    {
      start: n(
        "“I want my money back,” says a man. He has no receipt.",
        c("“I can’t do that without a receipt. I’ll get my manager”", "mei", "“Fine,” he says. You press the button for Mei.", [
          "alone",
          "You press the button. Mei doesn’t come."
        ]),
        c("Give him the money", "gave", "$14. He leaves quickly."),
        c("“No”", "loud", "“What do you mean, no?” His voice gets loud.")
      ),
      alone: n(
        "“I don’t have all day!” he says.",
        c("“I hear you. She’s on her way”", "mei", "You press it again. This time, Mei comes."),
        c("Ask a coworker to find her", "mei", "Drew runs to the back."),
        c("Look at the counter and say nothing", "loud", "He leans over the counter.")
      ),
      loud: n(
        "You don’t have to take this.",
        c("Take a step back and get Mei", "mei", "Mei comes and stands next to you. “I’ll take it from here,” she says."),
        c("“Please don’t shout at me”", "calm", "He stops. “Sorry. It’s been a bad day,” he says.")
      ),
      calm: n(
        "He’s quieter now.",
        c("“I’ll get someone who can help”", "mei", "“Thank you,” he says."),
        c("“You can come back with the receipt”", "later", "“I’ll look for it,” he says.")
      ),
      gave: {
        ...n(
          "Mei counts the money. “We’re $14 short,” she says.",
          c(
            "“I gave a man his money back. He had no receipt”",
            "rule",
            "“Thanks for telling me,” says Mei. “Next time, press the button.”"
          ),
          c("“I felt pushed”", "rule", "“That’s what the button is for,” says Mei. “You don’t have to decide alone.”")
        ),
        time: "At the end of the day"
      },
      mei: n(
        "Mei offers him store credit. After he leaves, she looks at you. “You okay?”",
        c("“Yes. It wasn’t about me”", "done", "“Right,” says Mei."),
        c("“I need five minutes”", "break", "“Take ten,” says Mei."),
        c("“What do I say next time?”", "rule", "“Just what you said,” says Mei. “I can’t do that. I’ll get someone who can.”")
      ),
      later: end("He comes back on Tuesday with the receipt. “You were nice to me,” he says."),
      rule: end("Now you have a sentence for it: “I can’t do that. I’ll get someone who can.”"),
      done: end("You kept to the rule and you were kind. The rest was Mei’s job."),
      break: end("You drink some water in the back. Then you’re ready for the next one.")
    }
  );

  add(
    "wk-leave",
    "I said I’d leave. Now I’m not sure",
    "office",
    ["Pat"],
    "Two weeks ago · You gave notice. Your new job starts on Monday.",
    {
      start: n(
        "Today is your last day. Everyone signed a card. You feel sad.",
        c("Say goodbye to each person", "bye", "Omar gives you his phone number."),
        c("“Pat, what if the new job isn’t good?”", "door", "“Then you call me,” says Pat.", [
          "filled",
          "“I hope it is,” says Pat. “I’ve already hired someone for your spot.”"
        ]),
        c("Leave early without a word", "quiet", "You take your mug and go.")
      ),
      filled: n(
        "So you can’t come back to this one.",
        c("“Can you be my reference?”", "bye", "“With pleasure,” says Pat. She writes down her number."),
        c("Ask my job coach what else I could do", "bye", "“There’s always a next one,” says Robin. You feel a little better.")
      ),
      door: n(
        "“Anything I should do before I go?” you ask.",
        c("Write down how I do my job, for the next person", "bye", "Two pages. You didn’t know you knew so much."),
        c("Give back my key and my badge", "bye", "Pat writes “Returned” next to your name.")
      ),
      quiet: {
        ...n(
          "Omar texts: “You left! We had cake!”",
          c("“I was too sad to say goodbye”", "cake", "“I get that,” he writes. “Come on Friday. We kept you a piece.”"),
          c("“Sorry. Thank you for the card”", "cake", "He sends a photo of the cake.")
        ),
        time: "That evening",
        at: "home",
        with: ["Player"]
      },
      bye: {
        ...n(
          "New place, new people. You don’t know where anything is.",
          c("Give it two weeks", "stay", "By the second Friday, you know the way to the break room in the dark."),
          c("Ask for help with the first days", "stay", "They give you a buddy. His name is Sam."),
          c("I don’t like it. Look for another one", "next", "You keep going to work while you look.")
        ),
        time: "On Monday",
        at: "warehouse",
        with: ["Sam"]
      },
      cake: end("On Friday, you eat cake with them. You can leave a job and keep the people."),
      stay: end("It’s different, and it’s yours. You still text Omar."),
      next: end("Six weeks later, there’s a job with animals. You know how to start now. You’ve done it before.")
    }
  );
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesWorking;
