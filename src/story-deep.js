/**
 * story-deep.js — Twelve stories that remember (roadmap item 111). They replace the short versions in job-community.js
 * and keep the same ids. A choice can set a fact ("sets"), and later lines or choices can depend on it ("when", "needs",
 * "unless"). The better choice is written first; the screen mixes the order. See engine.js for how facts work.
 */
const deepStories = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, ...when) => ({ text, end: true, ...(when.length ? { when } : {}) });
  const has = (fact, text) => ({ has: fact, text });
  const stories = {
    "skill-first-day": {
      start: n("You arrive at 8:55. Where do you go first?", [
        c("Find Walt and say hello", "tour", "Walt says, “Welcome! Let me show you around.”"),
        c("Start stocking a shelf on my own", "fix", "A coworker asks who you are. Nobody knew you had started.")
      ]),
      fix: n("What do you do now?", [
        c("Introduce myself and ask for Walt", "tour", "The coworker walks you to Walt."),
        c("Wait by the door", "tour", "Walt finds you and explains: check in with him first each day.")
      ]),
      tour: n("Walt shows you the break room. You don’t know where to put your coat.", [
        c("Ask where my things go", "morning", "Walt shows you a locker for your coat and bag.", { mood: { Walt: "happy" } }),
        c("Keep my coat on", "morning", "It gets warm while you work.", { sets: "warm" })
      ]),
      morning: n(
        "Walt asks you to put away the canned soup. He talks fast, and you miss the last part.",
        [
          c("Ask Walt to say it again", "lunch", "Walt says it slowly and points to the shelf."),
          c("Ask if I can write it down", "lunch", "Walt hands you a pen. You write three short steps.", { sets: "notes" }),
          c("Guess and start", "lunch", "You put some soup on the wrong shelf.", { sets: "guessed" })
        ],
        {
          when: [
            has("warm", "You are hot in your coat. Walt asks you to put away the canned soup. He talks fast, and you miss the last part.")
          ]
        }
      ),
      lunch: n(
        "It is break time. Lee is eating alone and waves at you.",
        [
          c("Sit with Lee", "after", "Lee says, “My first day was hard too.”", { sets: "lee", mood: { Lee: "happy" } }),
          c("Say hi and sit on my own", "after", "Lee nods. A quiet break is fine.")
        ],
        { when: [has("guessed", "Walt helps you move the soup. Then it is break time. Lee is eating alone and waves at you.")] }
      ),
      after: n("At the end of the day, Walt asks how it went.", [
        c("Say what went well and ask one question", "done", "Walt likes that you ask."),
        c("Say “It was a lot”", "honest", "Walt says, “It gets easier. What would help?”"),
        c("Tell him Lee helped me feel welcome", "friend", "Walt smiles. He tells Lee, too.", {
          needs: "lee",
          mood: { Walt: "happy", Lee: "happy" }
        })
      ]),
      done: end(
        "You checked in, asked for help and told Walt how it went. Tomorrow will feel easier.",
        has("warm", "You asked for help and told Walt how it went. Tomorrow you can ask about a locker for your coat.")
      ),
      honest: end(
        "You told the truth about a hard day. Walt makes a shorter list for tomorrow.",
        has("notes", "You told the truth about a hard day. The three steps you wrote down will help tomorrow.")
      ),
      friend: end("You have someone to sit with tomorrow. That makes a new job easier.")
    },
    "skill-customer": {
      start: n("Rosa, a customer, asks where the bread is. You know it is in aisle 4.", [
        c("Say “Aisle 4” and point", "walk", "Rosa thanks you and looks toward aisle 4."),
        c("Keep working and don’t answer", "fix", "Rosa asks again, a little louder.", { mood: { Rosa: "confused" } })
      ]),
      fix: n("What now?", [
        c("Say sorry and tell her aisle 4", "walk", "Rosa smiles and says thank you."),
        c("Say “Let me get someone to help you”", "help", "A coworker helps Rosa right away.")
      ]),
      walk: n("Rosa uses a cane and says the aisle is far. What do you do?", [
        c("Walk with her to aisle 4", "aisle", "You walk at her speed and talk about the weather."),
        c("Ask if she would like me to bring it", "aisle", "Rosa says yes, please. She wants the soft bread.")
      ]),
      aisle: n("The bread is there, but the kind Rosa wants is sold out.", [
        c("Tell her and offer another kind", "thanks", "Rosa picks the wheat bread."),
        c("Ask a coworker if there is more in the back", "thanks", "There is one loaf left in the back. Rosa is so pleased.", {
          sets: "back",
          mood: { Rosa: "excited" }
        }),
        c("Say there is none and leave", "left", "Rosa looks around. She still needs bread.", { mood: { Rosa: "sad" } })
      ]),
      thanks: n("Rosa thanks you and starts to talk about her sister’s birthday. You still have work to do.", [
        c("Say “Have a nice party!” and go back to work", "done", "Rosa waves. You are back at your shelf in a minute."),
        c("Listen for a minute, then say I need to get back", "kind", "Rosa says, “Of course! Thank you for listening.”", {
          mood: { Rosa: "happy" }
        })
      ]),
      done: end(
        "You helped from start to finish. Rosa got her bread, and you got your work done.",
        has("back", "You checked the back room, and Rosa got the bread she wanted. That is great service.")
      ),
      kind: end("You were kind, and you kept an eye on your time. Both matter at work."),
      left: end("Next time, offer one more idea before you go. You can say, “Would wheat bread work?”"),
      help: end("Getting someone else to help is fine. Next time you can answer or get help right away.")
    },
    "skill-coworker": {
      start: n("Casey keeps joking about how slowly you work. It bothers you. What do you do?", [
        c("Calmly ask Casey to stop", "again", "You say, “Please stop. I don’t like that.” Casey shrugs.", { sets: "asked" }),
        c("Walk away for now", "again", "You get some space. Casey stops for the day."),
        c("Yell at Casey", "fix", "Other people stare. Now the problem is bigger.", { sets: "yelled", mood: { Casey: "mad" } })
      ]),
      fix: n("You feel upset. What can you do now?", [
        c("Take a short break to calm down", "meet", "After a break, you tell your supervisor what happened."),
        c("Say sorry for yelling and say what bothered me", "again", "Casey says sorry too.", { sets: "asked" })
      ]),
      again: n(
        "The next day Casey does it again.",
        [
          c("Tell my supervisor what happened", "meet", "Your supervisor closes the door so you can talk in private."),
          c("Write down what happened and when", "notes", "You write the day, the time and the words Casey used.", { sets: "wrote" }),
          c("Ask Casey to stop", "later", "You say, “Please stop. I don’t like that.” Casey looks surprised.", {
            unless: "asked",
            mood: { Casey: "confused" }
          })
        ],
        { when: [has("asked", "You already told Casey it bothers you. The next day Casey does it again.")] }
      ),
      notes: n("You have it in writing. What next?", [
        c("Give the notes to my supervisor", "meet", "Your supervisor reads every line."),
        c("Keep the notes in case it happens again", "later", "You put the paper in your locker.")
      ]),
      later: n("A week goes by. Casey starts one more joke, then stops when you look up.", [
        c("Say “Thanks for stopping”", "calm", "Casey nods and helps you lift a box."),
        c("Tell my supervisor anyway", "meet", "Your supervisor is glad you told her.")
      ]),
      meet: n(
        "Your supervisor asks what you want to happen.",
        [
          c("Ask her to talk to Casey", "done", "She talks to Casey that afternoon."),
          c("Ask to sit down with Casey and her together", "talk", "Casey says, “I thought we were just joking. I’m sorry.”", {
            mood: { Casey: "sad" }
          }),
          c("Ask to work in another area for a while", "moved", "She says yes. You start there after lunch.")
        ],
        { when: [has("wrote", "Your supervisor says, “These notes are very clear. What do you want to happen?”")] }
      ),
      done: end(
        "The teasing stopped. You spoke up, and the right person helped.",
        has("yelled", "The teasing stopped. Next time, telling someone first can save you a hard day.")
      ),
      talk: end("Casey understands now. Talking together can help, when you feel safe doing it."),
      moved: end("You feel better at work. You can ask to go back when you are ready."),
      calm: end("Casey got the message. If it starts again, you know who to tell.")
    },
    "skill-co-feedback": {
      start: n("Drew says, “The boxes need to face forward so people can read the labels.” What do you do?", [
        c("Say “Okay, thanks” and fix them", "fixed", "Drew says, “Nice work.”"),
        c("Ask Drew to show me one", "fixed", "Drew turns one box. You do the rest.", { sets: "shown" }),
        c("Say “I did it right!”", "fix", "Drew explains again.", { mood: { Drew: "confused" } })
      ]),
      fix: n("Drew explained again. What now?", [
        c("Take a breath and fix the boxes", "fixed", "Drew says, “Thanks.”"),
        c("Say I need a minute first", "fixed", "Drew says that is fine. You come back calm and fix the boxes.")
      ]),
      fixed: n("Drew says you are getting faster.", [
        c("Ask what I can do even better", "torn", "Drew says to check the top shelf too.", { sets: "better" }),
        c("Say “Thank you!”", "torn", "Drew smiles.", { mood: { Drew: "happy" } })
      ]),
      torn: n(
        "Later you find a box with a torn label. Nobody else has seen it.",
        [
          c("Tell Drew about it", "told", "Drew says, “Good catch. Let’s print a new one.”", { mood: { Drew: "happy" } }),
          c("Fix it with tape", "tape", "The tape covers the number. Drew has to look it up."),
          c("Leave it there", "left", "The next person can’t tell what is in the box.")
        ],
        { when: [has("better", "You check the top shelf, like Drew said. You find a box with a torn label.")] }
      ),
      told: end(
        "You took feedback, and then you helped fix a problem. That is how trust grows.",
        has("shown", "You asked to be shown, and later you spotted a problem yourself. That is how people learn a job.")
      ),
      tape: end("Trying to fix it was a good thought. Next time, ask which way to fix it."),
      left: end("Small problems grow when nobody says anything. Next time, tell someone.")
    },
    "skill-doctor": {
      start: n("The doctor asks why you came in today.", [
        c("Say my stomach has hurt for three days", "words", "The doctor asks a few more questions."),
        c("Show the note I made at home", "words", "The doctor reads it and says, “This is so helpful.”"),
        c("Say I’m fine", "fix", "The doctor can’t help if they don’t know what is wrong.")
      ]),
      fix: n("The doctor asks again kindly. What do you do?", [
        c("Point to where it hurts", "words", "The doctor understands where the pain is."),
        c("Ask my support person to help me explain", "words", "Your support person helps, and you still answer for yourself.", {
          sets: "support"
        })
      ]),
      words: n("The doctor uses a word you don’t know.", [
        c("Ask the doctor to explain another way", "plan", "The doctor explains with simple words and a picture."),
        c("Ask for it written down", "plan", "The doctor writes it down so you can read it again later.", { sets: "written" }),
        c("Nod, even though I don’t understand", "plan", "The doctor keeps going. You feel a little lost.", { sets: "lost" })
      ]),
      plan: n(
        "The doctor says there are two things you could try, and asks what you think.",
        [
          c("Ask what is good and hard about each one", "choose", "The doctor tells you both sides. Now you can pick."),
          c("Pick one right away", "choose", "The doctor says okay."),
          c("Ask for time to think", "time", "The doctor says, “Of course. Call me tomorrow.”")
        ],
        { when: [has("lost", "You still don’t know what the word means. Now the doctor gives you two things you could try.")] }
      ),
      choose: n("Before you go, the doctor asks if you have any questions.", [
        c("Say the plan in my own words", "done", "The doctor says, “Yes, that’s it exactly.”"),
        c("Say no and leave", "leave", "At home, you forget one part.")
      ]),
      done: end(
        "You told the doctor what was wrong, and you know what to do next.",
        has("support", "You and your support person worked together, and you spoke for yourself.")
      ),
      leave: end(
        "You can call the clinic and ask. That is always okay.",
        has("written", "It’s good you have it in writing. You read it again at home.")
      ),
      time: end("It’s your body and your choice. Taking time to think is fine.")
    },
    "skill-rest-wrong": {
      start: n("You ordered a burger with no onions. It has onions.", [
        c("Tell Sam kindly", "kind", "Sam says, “Sorry about that! I’ll fix it.”"),
        c("Get angry", "angry", "Sam looks upset.", { mood: { Sam: "sad" } })
      ]),
      kind: n("Sam asks if you want a new one or to take the onions off.", [
        c("Ask for a new one", "bill", "Sam brings a new burger. It’s just right."),
        c("Take the onions off myself", "bill", "You’re happy with that.")
      ]),
      angry: n("You take a breath.", [
        c("Say sorry and explain", "bill", "Sam says, “No problem. I’ll fix it.”", { sets: "sorry" }),
        c("Eat it without saying anything", "bill", "You don’t enjoy it much.", { sets: "quiet" })
      ]),
      bill: n(
        "The check comes. It has a soda you didn’t order.",
        [
          c("Show Sam the soda on the check", "paid", "Sam takes it off right away."),
          c("Pay it all and say nothing", "over", "You pay two dollars too much."),
          c("Tell Sam about the onions and the soda", "both", "Sam says, “I wish I had known! Let me fix this.”", {
            needs: "quiet",
            mood: { Sam: "worried" }
          })
        ],
        { when: [has("quiet", "You are still a little hungry. The check comes, and it has a soda you didn’t order.")] }
      ),
      paid: n(
        "Now the check is right. Sam was polite the whole time.",
        [
          c("Leave a tip and say thank you", "done", "Sam says, “Come back soon!”", { mood: { Sam: "happy" } }),
          c("Pay and say goodbye", "bye", "You put your card away and head home.")
        ],
        { when: [has("sorry", "Now the check is right. Sam stayed polite, even when you were upset.")] }
      ),
      done: end("You got the meal you asked for, paid the right price and treated Sam well."),
      bye: end("You spoke up and stayed calm. That is not easy."),
      over: end("It’s okay to check the bill and ask. Next time, point to the line you don’t know."),
      both: end("It’s never too late to say something. Sam fixed both things.")
    },
    "skill-new-friend": {
      start: n("You like talking with Lee at art class. How could you become friends?", [
        c("Invite Lee to get coffee after class", "invite", "Lee says, “Sure, I’d like that!”", { mood: { Lee: "happy" } }),
        c("Call Lee ten times tonight", "fix", "Lee doesn’t answer. That is too many calls.")
      ]),
      fix: n("Lee didn’t answer. What now?", [
        c("Wait and say hi at the next class", "invite", "Lee says hi. You ask about getting coffee."),
        c("Send one friendly message and wait", "invite", "Lee writes back the next day: “Want to get coffee after class?”")
      ]),
      invite: n("At coffee, you want to get to know Lee.", [
        c("Ask what Lee likes to do", "later", "Lee likes music and board games, like you."),
        c("Talk only about myself", "later", "Lee gets quiet.", { sets: "self" })
      ]),
      later: n(
        "The next week, Lee says, “I can’t come this time.”",
        [
          c("Say “No problem. Next week?”", "done", "Lee says, “Yes! Next week is good.”", { mood: { Lee: "happy" } }),
          c("Ask if I did something that bothered Lee", "talk", "Lee says, “You talked a lot. I’d like a turn too.”", { needs: "self" }),
          c("Ask why not, again and again", "push", "Lee looks away. That is a lot of questions.", { mood: { Lee: "worried" } })
        ],
        { when: [has("self", "The next week, Lee is quieter than before and says, “I can’t come this time.”")] }
      ),
      push: n("Lee looks uncomfortable. What do you do?", [
        c("Say sorry and give Lee some space", "space", "Lee says, “Thanks. See you in class.”"),
        c("Keep asking", "lose", "Lee gets up and leaves.")
      ]),
      done: end("Friends are busy sometimes. You kept the door open, and now you have a plan."),
      talk: end("Lee was honest, and you listened. Now you both get a turn."),
      space: end("Giving space is part of being a friend. Lee says hi at the next class."),
      lose: end("Not every friendship works out. Next time, stop when someone goes quiet.")
    },
    "skill-first-date": {
      start: n("You are meeting someone from a dating app for the first time. Where do you meet?", [
        c("A busy café or public place", "public", "You pick a café downtown."),
        c("Their home", "fix", "Meeting at a stranger’s home is not safe the first time.")
      ]),
      fix: n("Meeting at their home isn’t safe. What now?", [
        c("Suggest a café instead", "public", "Lee agrees to meet at a café."),
        c("Cancel the date", "cancel", "That’s okay. Your safety comes first.")
      ]),
      public: n("Before you go, what else do you do?", [
        c("Tell a trusted person where I’ll be and when I’ll be home", "meet", "Your friend says, “Text me when you’re home.”", {
          sets: "told"
        }),
        c("Plan my own ride there and back", "meet", "You plan to take the bus home.", { sets: "ride" })
      ]),
      meet: n("Lee is nice, and you talk for an hour. Then Lee asks to hold your hand.", [
        c("Say “Yes, I’d like that”", "yes", "You both smile.", { mood: { Lee: "happy" } }),
        c("Say “Not yet”", "slow", "Lee says, “That’s fine. Thanks for telling me.”"),
        c("Say “I’d like to go home now”", "home", "Lee says, “Okay. Get home safe.”")
      ]),
      yes: n("Lee asks if you want to watch a movie at Lee’s place.", [
        c("Say “Let’s go to the theater instead”", "theater", "Lee says, “Good idea. Saturday?”"),
        c("Say “Maybe another time”", "later", "Lee says, “No rush.”")
      ]),
      slow: n("You keep talking. It feels easy.", [
        c("Ask to meet again next week", "again", "Lee says, “I’d like that too.”", { mood: { Lee: "happy" } }),
        c("Say thank you and good night", "bye", "Lee waves goodbye.")
      ]),
      theater: end("You said yes to one thing and no to another. You can always do both."),
      later: end("You can like someone and still take it slow."),
      again: end("Good dates leave room for both people to choose."),
      bye: end("A first date is just a first date. You don’t owe anyone a second one."),
      home: end(
        "You can leave whenever you want. You don’t need a reason.",
        has("told", "You can leave whenever you want. You text your friend, who is glad you’re home."),
        has("ride", "You can leave whenever you want. You take the bus home, just like you planned.")
      ),
      cancel: end("It is always okay to cancel if something doesn’t feel right.")
    },
    "skill-apt-repair": {
      start: n("Your bathroom light is broken.", [
        c("Fill out a repair request", "form", "Ray says it will be fixed this week."),
        c("Tell Ray in the hallway", "hall", "Ray says, “Can you put that in writing?”")
      ]),
      hall: n("Ray gives you a form.", [
        c("Fill it out now", "form", "You write what is broken and where."),
        c("Ask my support person to help me fill it out", "form", "Together you write it clearly.")
      ]),
      form: n("The form asks if someone can come in when you’re not home.", [
        c("Ask to be home when they come", "wait", "Ray writes down Saturday.", { sets: "home" }),
        c("Check yes", "wait", "They can come while you’re at work.")
      ]),
      wait: n(
        "A week goes by. The light is still broken.",
        [
          c("Call Ray and say the date of my request", "ray", "Ray finds your form. “I’m so sorry. I missed this.”", {
            mood: { Ray: "worried" }
          }),
          c("Keep waiting", "late", "Another week goes by."),
          c("Fix the light myself", "wires", "The wires look old. This isn’t safe to touch.")
        ],
        { when: [has("home", "You stay home on Saturday. Nobody comes, and the light is still broken.")] }
      ),
      wires: n("You stop before you touch the wires. What now?", [
        c("Call Ray right away", "ray", "Ray says, “Thank you for not touching it.”"),
        c("Ask my support person to call with me", "ray", "You talk first. Your support person helps with one question.")
      ]),
      late: n("It has been two weeks.", [
        c("Write a second request and keep a copy", "copy", "You write the dates of both requests."),
        c("Ask my support person how to push for it", "push", "You make a plan together.")
      ]),
      ray: n("Ray can send someone tomorrow morning or on Friday.", [
        c("Pick the time I will be home", "done", "Ray writes it down and repeats it back to you."),
        c("Say any time is fine", "soon", "Ray says he will leave a note when it is fixed.", { unless: "home" }),
        c("Ask for a text before they come", "done", "You get a text at 9: “On my way.”")
      ]),
      done: end("The light works. You asked, you followed up, and you had it in writing."),
      soon: end("The light is fixed when you get back from work. There is a note on the door."),
      copy: end("Ray calls the same day. A copy with dates gets things moving."),
      push: end("You call the office together and write down who you talked to. The light gets fixed.")
    },
    "skill-vol-pantry": {
      start: n("Nia shows you donated cans to sort.", [
        c("Check dates and sort by type", "check", "Nia says, “Great eye!”", { mood: { Nia: "happy" } }),
        c("Put everything on one shelf", "pile", "People can’t find anything.")
      ]),
      check: n("A can is expired.", [
        c("Put it in the expired bin", "line", "Safe food only."),
        c("Put it on the shelf anyway", "line", "Nia finds it later. Expired food can make people sick.", { sets: "missed" })
      ]),
      pile: n("Nia shows you the sorting signs.", [
        c("Sort by the signs", "line", "Much better."),
        c("Ask what goes where", "line", "Nia explains, and you sort the rest.")
      ]),
      line: n("The doors open. A man at the front looks nervous. It is his first time here.", [
        c("Say “Welcome. I can show you around”", "guide", "He relaxes a little and takes a cart."),
        c("Ask Nia to help him", "guide", "Nia shows you how she welcomes people."),
        c("Ask him why he needs food", "nosy", "He looks down. That is private.")
      ]),
      nosy: n("What do you do now?", [
        c("Say “Sorry. Take your time. Here is a cart”", "guide", "He says thank you."),
        c("Get Nia", "guide", "Nia talks with him, and he smiles again.")
      ]),
      guide: n("At the end, Nia thanks you. She asks if you can come back every Saturday.", [
        c("Say yes", "back", "Nia writes your name on the list.", { mood: { Nia: "happy" } }),
        c("Say “I can do every other week”", "some", "Nia says, “That helps a lot.”"),
        c("Say “No, thank you”", "no", "Nia says, “Thanks for today!”")
      ]),
      back: end(
        "You helped people get food, with respect. Add this to your resume!",
        has("missed", "Nia shows you how to check dates again. Now you know, and you’re coming back. Add this to your resume!")
      ),
      some: end("It’s good to offer what you can really do. Nia is happy to have you."),
      no: end("Volunteering is a gift. You get to decide how much.")
    },
    "skill-food-rush": {
      start: n("Lunch orders are piling up and you feel stressed. What do you do?", [
        c("Take a slow breath and do one order at a time", "calm", "You finish the first order."),
        c("Try to do three orders at once", "fix", "You mix up two orders.", { sets: "mixed" })
      ]),
      calm: n("Morgan asks you to stock cups while you wait for the next order.", [
        c("Stock the cups", "line", "The cups are full when the next customer needs one.", { sets: "cups" }),
        c("Ask which job comes first", "line", "Morgan says, “Orders first, cups when you have a minute.”")
      ]),
      fix: n("Two orders got mixed up. What now?", [
        c("Tell Morgan and fix them together", "line", "Morgan helps you sort them out."),
        c("Ask for a break to calm down", "line", "Morgan says, “Take two minutes, then come back.”")
      ]),
      line: n(
        "A customer says, “I’ve been waiting forever!” He is loud.",
        [
          c("Say “I’m sorry for the wait. I’ll check on it”", "ask", "He crosses his arms, but he waits."),
          c("Get Morgan", "morgan", "Morgan comes over and talks with him."),
          c("Say “It’s not my fault!”", "worse", "He gets louder. People look.")
        ],
        { when: [has("mixed", "The orders are right again. Then a customer says, “I’ve been waiting forever!” He is loud.")] }
      ),
      worse: n("Your heart beats fast. What do you do?", [
        c("Take a breath and get Morgan", "morgan", "Morgan says, “I’ve got this one.”"),
        c("Say sorry for snapping", "ask", "He says, “It’s okay. I’m just hungry.”")
      ]),
      ask: n("His sandwich is next. What do you tell him?", [
        c("“Two more minutes”", "done", "He nods and sits down."),
        c("“Soon”", "soon", "He keeps looking at the clock.")
      ]),
      done: end(
        "A real time helps people wait. He got his lunch and said thank you.",
        has("cups", "A real time helps people wait. You even had a cup ready for his drink.")
      ),
      soon: end("It’s hard to plan around “soon.” A number helps more. He still got his lunch."),
      morgan: end("Some customers are a job for two people. Getting help is part of the work.")
    },
    "skill-bus-late": {
      start: n("Your bus is 10 minutes late. You start work soon. What do you do?", [
        c("Check the bus app or sign for updates", "check", "It says the bus is coming in 5 minutes."),
        c("Walk away and go home", "fix", "Now you will miss work.")
      ]),
      check: n("You will be about 10 minutes late to work.", [
        c("Call or text my supervisor", "ride", "Your supervisor says, “Thanks for letting me know.”", { sets: "told" }),
        c("Say nothing and hope it’s okay", "ride", "Your phone buzzes. It’s your supervisor: “Are you okay?”", { sets: "quiet" })
      ]),
      fix: n("You will miss work. What now?", [
        c("Go back to the stop and check the bus app", "ride", "The bus is coming in 5 minutes. You text your supervisor.", {
          sets: "told"
        }),
        c("Call my supervisor", "ride", "Your supervisor says, “Take the next bus. We’ll see you soon.”", { sets: "told" })
      ]),
      ride: n("The bus comes. It is full, and someone’s bag is on the last seat.", [
        c("Ask “Is this seat free?”", "late", "The person moves the bag and says sorry."),
        c("Stand and hold the rail", "late", "You hold on tight until your stop."),
        c("Get off and wait for the next one", "next", "Too many people can feel like too much. You step off.")
      ]),
      next: n("The next bus is in 20 minutes.", [
        c("Ask Riley about another route", "route", "Riley says, “The 12 goes the same way. It comes in 3 minutes.”"),
        c("Text my supervisor the new time", "again", "She writes back, “Thanks for telling me. See you soon.”")
      ]),
      late: n(
        "You get to work 12 minutes late. Your supervisor is by the door.",
        [
          c("Say sorry and tell her what happened", "done", "She says, “It happens. I’m glad you’re here.”"),
          c("Walk in and start working", "short", "She follows you to ask if everything is okay.")
        ],
        { when: [has("quiet", "You get to work 12 minutes late. Your supervisor looks worried. “I didn’t know where you were.”")] }
      ),
      done: end(
        "Buses run late. People understand when you let them know and tell the truth.",
        has("quiet", "You told the truth, and that helped. Next time, send a message from the stop.")
      ),
      short: end("A quick word helps. You can say, “Sorry I’m late. The bus was slow.”"),
      route: end("Asking someone who knows the buses saved you a long wait."),
      again: end("Two short messages kept your morning calm.")
    }
  };
  /** Puts the deeper versions in place of the short ones. */
  function apply(list) {
    // Each story that has a deeper version gets it, with its new start.
    for (const story of list)
      if (Object.hasOwn(stories, story.id)) {
        story.start = "start";
        story.nodes = stories[story.id];
        story.deep = true;
      }
    return list;
  }
  return { stories, apply };
})();
if (typeof module === "object" && module.exports) module.exports = deepStories;
