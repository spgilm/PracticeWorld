/** stories-care.js — Health visits in my words: questions, a new time, unclear instructions, privacy, the hospital, the pharmacy,
 * the dentist and a food allergy (roadmap items 366–377). Same shape as job-community.js.
 * These are about talking and asking. They never name an illness, change a medicine or give a dose. */
const storiesCare = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, time, with: who });
  const end = text => ({ text, end: true });
  const groups = [
    [
      "healthtalk",
      "Health visits, my way",
      "Ask your questions, say who comes in, and get clear answers.",
      "This is practice in talking and asking. For your own health, ask your doctor, nurse or pharmacist."
    ]
  ];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "healthtalk", title, setting, cast, card, start: "start", nodes });

  add(
    "hv-list",
    "My questions for the doctor",
    "home",
    ["Player"],
    "Tomorrow, 10:30 · Doctor. Last time, you forgot what you wanted to ask.",
    {
      start: n(
        "It’s the evening before your visit.",
        c("Write or draw three questions", "clinic", "Three is easy to hold on to."),
        c("Put them on my talk board", "clinic", "Now it’s one tap for each one."),
        c("Ask someone to help me think", "clinic", "“What bothers you most?” they ask. That goes first."),
        c("Go without a list", "nolist", "You’ll remember. Probably.")
      ),
      clinic: at(
        "clinic",
        "The next day",
        n(
          "Dana, the nurse, says, “We only have ten minutes today.”",
          c("“I have three questions”", "two", "“Good. Start with the big one,” says Dana.", [
            "cut",
            "“Let’s do the check-up first,” says Dana. She starts right away."
          ]),
          c("Give her the list", "two", "She reads it. “These are good questions,” she says."),
          c("Say nothing about the list", "cut", "The check-up starts.")
        ),
        ["Dana"]
      ),
      nolist: at(
        "clinic",
        "The next day",
        n(
          "“Any questions?” asks Dana. Your mind is empty.",
          c("“I had some. I need a minute”", "two", "“Take your time,” says Dana. One comes back to you."),
          c("“Can I call you later?”", "called", "“Of course. Here’s the number,” says Dana."),
          c("“No”", "called", "On the bus home, you remember all three.")
        ),
        ["Dana"]
      ),
      cut: n(
        "The visit is nearly over. Dana has her hand on the door.",
        c("Hold up my list", "two", "“Oh! I’m sorry,” says Dana. She sits down again."),
        c("“Can I send you my questions?”", "called", "“Yes, please do,” says Dana."),
        c("“Can I have a longer visit next time?”", "longer", "“I’ll book you 30 minutes,” says Dana.")
      ),
      two: n(
        "She answers two. The third one is hard.",
        c("“Can you say it another way?”", "done", "She draws it for you. Now it makes sense."),
        c("“I don’t want to talk about the last one today”", "saved", "“That’s fine,” says Dana. “It can wait.”"),
        c("Write down what she says", "done", "You read it back to her. She nods.")
      ),
      done: end("Three questions, three answers. The list did the remembering for you."),
      saved: end("You asked what you wanted to ask. The rest is yours to keep."),
      called: end("You call the next morning with your list in front of you. That works, too."),
      longer: end("Next time, there’s room for all of it. Asking for more time is okay.")
    }
  );

  add("hv-move", "Two things on Tuesday", "home", ["Player"], "Calendar · Tuesday 2:00 eye doctor. Tuesday 1:00 to 5:00 work.", {
    start: n(
      "You see it now. You can’t be in two places.",
      c("Call the clinic to move the visit", "call", "“We have Thursday at nine, or the week after,” says the person.", [
        "hold",
        "“Please hold,” says a voice. Then there’s music."
      ]),
      c("Ask my boss to change my shift", "boss", "“Let me see who can swap,” says Pat."),
      c("Ask someone to call with me", "call", "You talk. They hold the calendar.")
    ),
    hold: n(
      "The music plays for ten minutes.",
      c("Keep waiting", "call", "“Sorry about that,” says the person. “Thursday at nine?”"),
      c("Hang up and use the website", "web", "There’s a button: “Change my visit.”"),
      c("Try again tomorrow", "call", "In the morning, someone answers right away.")
    ),
    call: n(
      "Thursday at nine. Your ride can’t come before ten.",
      c("“Nine is too early. My ride starts at ten”", "eleven", "“How about 11:15?” they say."),
      c("“Can we do it by video?”", "video", "“Not for eyes,” they say. “But 11:15 is free.”"),
      c("“Yes, nine”", "nine", "You’ll have to find another way to get there.")
    ),
    boss: n(
      "Pat calls back. “Nobody can swap,” she says. “I’m sorry.”",
      c("“Okay. I’ll move the doctor”", "call", "You call the clinic. “Thursday at nine?” they ask."),
      c("“Can I start at three?”", "late", "“Three is fine,” says Pat. “Good idea.”")
    ),
    web: n(
      "The website asks for your birthday and your name. It’s the clinic’s own site.",
      c("Pick a new time", "eleven", "Thursday, 11:15. You get a message: “See you then.”"),
      c("I’m not sure about this page. Call instead", "eleven", "“You can do either,” they say. They book it for you.")
    ),
    nine: n(
      "You need a ride at half past eight.",
      c("Ask a friend", "ninego", "“I drive past there anyway,” they say."),
      c("Call back and ask for later", "eleven", "“11:15,” they say. “No problem at all.”")
    ),
    eleven: end("Thursday, 11:15. You write it down and book your ride."),
    video: end("You take 11:15. Asking about video was a good idea, even when the answer was no."),
    ninego: end("You’re there at five to nine. Your friend waits with a coffee."),
    late: end("You go to the eye doctor at two and start work at three. Nobody had to move twice.")
  });

  add(
    "hv-unclear",
    "What does “take it easy” mean?",
    "clinic",
    ["Dana"],
    "Clinic · You twisted your ankle. Dana says, “Take it easy for a while.”",
    {
      start: n(
        "“Okay?” says Dana. You’re not sure what she means.",
        c("“What does ‘take it easy’ mean?”", "asks", "“Good question,” says Dana.", [
          "fuzzy",
          "“You know, just rest up,” says Dana. That isn’t clear, either."
        ]),
        c("“Can I go to work tomorrow?”", "asks", "“What do you do at work?” asks Dana."),
        c("“Okay,” and leave", "home", "You walk out slowly.")
      ),
      fuzzy: n(
        "Rest up. For how long? From what?",
        c("“How many days? And can I walk?”", "asks", "“Oh, I see,” says Dana. “Let me be clear.”"),
        c("“Please write down what I can do and can’t do”", "paper", "She draws a line down the page: yes on one side, no on the other."),
        c("“I still don’t get it”", "asks", "“Then I didn’t explain it well,” says Dana.")
      ),
      asks: n(
        "Dana tells you what you can do, what you can’t, and until what day.",
        c("Say it back in my own words", "back", "“Almost,” says Dana. “Friday, not Thursday.”"),
        c("“Can you write that down?”", "paper", "She writes four short lines."),
        c("“Can you tell my support person, too?”", "back", "“If you want me to,” says Dana. You do.")
      ),
      home: at(
        "home",
        "That evening",
        n(
          "Your friend asks, “Can you come bowling tomorrow?” You don’t know.",
          c("Call the clinic and ask", "nurse", "“No bowling yet,” says the nurse. She tells you why."),
          c("Ask my friend what they think", "nurse", "“I don’t know, either,” they say. “Call the clinic.” You do."),
          c("Go bowling", "sore", "It hurts after one ball.")
        )
      ),
      sore: n(
        "Your ankle is bigger than yesterday.",
        c("Call the clinic now", "nurse", "“I’m glad you called,” says the nurse. She tells you what to do next."),
        c("Ask someone I trust to call with me", "nurse", "You call together. The nurse is kind about it.")
      ),
      back: end("Now you know it, and Dana knows that you know it."),
      paper: end("It’s on your fridge. You look at it twice a day."),
      nurse: end("You got a clear answer from someone who knows. You can always call and ask.")
    }
  );

  add("hv-notice", "What I noticed", "urgentcare", ["Priya"], "Urgent care · Your arm has been itchy since you worked in the garden.", {
    start: n(
      "“What’s going on?” asks Priya. “When did it start?”",
      c("“On Saturday. I was in the garden”", "more", "Priya writes it down."),
      c("“I don’t know when it started”", "more", "“That’s okay,” says Priya. “Not knowing is an answer, too.”"),
      c("Show her my arm", "more", "She looks at it. “Thank you for showing me,” she says."),
      c("“I think it’s poison ivy”", "guess", "“What makes you think so?” asks Priya.")
    ),
    guess: n(
      "A coworker told you that. You didn’t see any.",
      c("“My coworker said it. I didn’t see it”", "more", "“That helps,” says Priya. “I’ll take a look.”"),
      c("“I’m sure”", "more", "Priya looks closely. “It could be,” she says. “Let’s check.”")
    ),
    more: n(
      "“Does it hurt, or is it itchy?” she asks. “Did you put anything on it?”",
      c("“Itchy. And I put cream on it”", "cream", "“Which one?” asks Priya.", [
        "mixup",
        "“You put cream on it today?” asks Priya. It was yesterday."
      ]),
      c("“Itchy. Nothing on it”", "done", "“Good to know,” says Priya."),
      c("“I don’t want to say”", "private", "“Okay,” says Priya. “It would help me to know. You can tell me later.”")
    ),
    mixup: n(
      "She wrote down the wrong day.",
      c("“No. Yesterday”", "cream", "She fixes it. “Thanks,” she says."),
      c("Show her on my calendar", "cream", "You point to Monday.")
    ),
    cream: n(
      "You don’t remember what it’s called.",
      c("Show her a photo of it", "done", "“Perfect,” says Priya."),
      c("Call home and ask", "done", "Your roommate reads the name to you."),
      c("“I don’t remember”", "nexttime", "“Then bring it next time,” says Priya. “Or send a picture.”")
    ),
    private: n(
      "You used your roommate’s cream. You feel bad about it.",
      c("Tell her after all", "done", "“Thank you,” says Priya. “I’m not angry. I just need to know.”"),
      c("Keep it to myself", "kept", "“If you change your mind, call me,” says Priya.")
    ),
    done: end("What you saw, what someone told you, and what you don’t know: all three helped."),
    nexttime: end("She takes care of your arm. At home, you take a photo of the tube and send it."),
    kept: end("She takes care of your arm. You have the number, and you can still call.")
  });

  add(
    "hv-who",
    "Who comes in with me?",
    "clinic",
    ["Dana", "Walt"],
    "Clinic · Your dad drove you here. He stands up when your name is called.",
    {
      start: n(
        "“You can both come in,” says Dana.",
        c("“I’d like to go in alone first”", "alone", "“Of course,” says Dana. She looks at your dad. “We’ll come and get you.”", [
          "dad",
          "“But I always come in,” says Walt."
        ]),
        c("“Dad can come in”", "both", "He carries your coat."),
        c("“Can he come in at the end?”", "alone", "“Good idea,” says Dana.")
      ),
      dad: n(
        "He looks hurt.",
        c("“I’ll tell you about it after”", "alone", "“All right,” says Walt. He sits down and opens the paper."),
        c("“I need this, Dad”", "alone", "“You’re right,” he says. “You’re a grown-up.”"),
        c("“Okay, come in”", "both", "He walks in first and sits in the big chair.")
      ),
      both: n(
        "Dana asks how you’ve been sleeping. Your dad answers.",
        c("“I can answer that”", "yours", "“Sorry,” says Walt. He puts his hand over his mouth."),
        c("Ask Dana for a few minutes alone", "alone", "Dana says, “I do that with everyone.” Walt goes out."),
        c("Let him talk", "talked", "Dana looks at you. “Is that right?” she asks.")
      ),
      talked: n(
        "It’s not all right. You sleep badly.",
        c("Shake my head", "yours", "“Tell me,” says Dana. She waits."),
        c("“I’d like to tell you alone”", "alone", "“Walt, could you give us five minutes?” says Dana.")
      ),
      alone: n(
        "It’s just you and Dana. “Can I tell your dad about this?” she asks at the end.",
        c("“No. It’s private”", "private", "“Then I won’t,” says Dana."),
        c("“Only the part about the next visit”", "part", "“Just the date,” says Dana."),
        c("“Yes, all of it”", "all", "He comes in, and Dana goes over it with both of you.")
      ),
      yours: end("You did the talking, and your dad was there if you needed him."),
      private: end("“How was it?” asks your dad. “Fine,” you say. That’s all you have to say."),
      part: end("Your dad writes down the date. The rest is between you and Dana."),
      all: end("It was your choice to share it. Next time you can choose again.")
    }
  );

  add(
    "hv-hospital",
    "At the hospital desk",
    "urgentcare",
    ["Nia"],
    "Hospital · You have a small operation today. It’s bright and loud. You have your card.",
    {
      start: n(
        "“Name?” asks the person at the desk. The lights buzz.",
        c("Say my name, and what I like to be called", "name", "“Nice to meet you,” says Nia. She types it in."),
        c("Give her my hospital card", "card", "She reads it from top to bottom.", ["notread", "She puts it on the pile without looking."]),
        c("Cover my ears", "loud", "Nia looks up. “Is it too loud?” she asks.")
      ),
      notread: n(
        "It’s an important card.",
        c("“Please read it now”", "card", "“You’re right,” says Nia. She picks it up."),
        c("Ask to have it on the front of my file", "card", "She tapes it on. Everyone will see it."),
        c("Ask my support person to say it", "card", "“She needs low lights and time to answer,” they say. Nia writes it down.")
      ),
      loud: n(
        "You nod.",
        c("Point to a quieter place", "room", "“There’s a small room,” says Nia. “I’ll find you there.”"),
        c("Put on my headphones and show my card", "card", "She writes her questions on paper.")
      ),
      name: n(
        "“Who’s with you today?” asks Nia.",
        c("“My friend. She stays with me”", "stay", "“She can stay until the operation,” says Nia. “Then she waits right outside.”"),
        c("“Nobody. I’d like to call someone”", "stay", "Nia turns the phone around for you."),
        c("“I’m by myself, and that’s okay”", "card", "“Then I’ll check on you more often,” says Nia.")
      ),
      card: n(
        "“Low lights, tell you before I touch you, time to answer,” she says. “Anything else?”",
        c("“Tell me what happens, step by step”", "stay", "She shows you four pictures. You keep the paper."),
        c("“I want my own blanket”", "stay", "“You can keep it until the operation room,” says Nia."),
        c("“I’m scared”", "scared", "“Most people are,” says Nia. She sits down next to you."),
        c("“That’s all”", "room", "“Come with me,” says Nia. She turns the lights down.")
      ),
      stay: n(
        "A new person comes in. He takes your arm without a word.",
        c("“Stop. Tell me first”", "told", "He lets go. “I’m sorry. I’m Sam. I need to put on a wristband. Okay?”"),
        c("Point to my card", "told", "He reads it. “Got it. I’ll tell you first,” he says."),
        c("Ask Nia to tell him", "told", "“It’s on the card, Sam,” says Nia. He goes red.")
      ),
      scared: end("She stays until you’re ready. Being scared is something you can say, too."),
      told: end("Everyone on this floor knows how you like it now. You had to say it twice, and it worked."),
      room: end("It’s dim and quiet in here. You breathe. They know your name and what helps.")
    }
  );

  add(
    "hv-worse",
    "I feel worse now",
    "urgentcare",
    ["Nia"],
    "Waiting room · You’ve been here an hour. Your stomach hurt a little. Now it hurts a lot.",
    {
      start: n(
        "The sign says “We’ll call your name.” Eight people are before you.",
        c("Go to the desk and say “It’s worse now”", "desk", "“Thank you for telling me,” says Nia.", [
          "busy",
          "“We’ll call you,” says the man at the desk. He doesn’t look up."
        ]),
        c("Wait for my name", "wait", "You hold on to the chair."),
        c("Ask the person next to me to get someone", "desk", "They wave. Nia comes over.")
      ),
      busy: n(
        "He doesn’t know that something has changed.",
        c("“It’s not the same as before. It’s much worse”", "desk", "Now he looks up. He calls the nurse."),
        c("Hold up fingers: it was 3, now it’s 8", "desk", "“I’ll get the nurse,” he says."),
        c("Go to another worker", "desk", "Nia is by the door. You tell her.")
      ),
      wait: {
        ...n(
          "It’s getting hard to sit. You feel hot.",
          c("Go to the desk now", "desk", "“You did the right thing,” says Nia. “Come with me.”"),
          c("Call out “I need help!”", "desk", "Two people come right away."),
          c("Text someone I trust", "desk", "“Tell the nurse NOW,” they write. You do.")
        ),
        time: "20 minutes later"
      },
      desk: n(
        "“When did it change?” asks Nia. “Show me where.”",
        c("Tell her, and point", "seen", "“Come with me,” says Nia. “You’re next.”"),
        c("“I feel dizzy, too”", "seen", "She gets you a wheelchair. “We’re going in now,” she says."),
        c("Show her on my body card", "seen", "She takes the card with her.")
      ),
      seen: n(
        "Someone looks at you right away. “Is there anyone we should call?” they ask.",
        c("“Yes, my sister”", "called", "Nia dials the number and gives you the phone."),
        c("“Can my friend come in with me?”", "friend", "“Yes,” says Nia. “She can sit right there.”"),
        c("“No, thank you”", "care", "“Okay. We’re right here,” says Nia.")
      ),
      friend: end("Your friend holds your bag and your hand. You told them it got worse, and they listened."),
      called: end("Your sister is on her way. You’re in the right place, because you said something."),
      care: end("They take good care of you. When something changes, telling them isn’t being rude.")
    }
  );

  add(
    "hv-home",
    "Going home with a paper",
    "urgentcare",
    ["Priya"],
    "Hospital · You can go home today. You have three pages of small print.",
    {
      start: n(
        "“Here you go. All set?” says Priya.",
        c("“Can you go over it with me?”", "over", "“Yes. Let’s sit down,” says Priya.", [
          "rush",
          "“It’s all in there,” says Priya. Her phone rings."
        ]),
        c("“Is there one with pictures or big letters?”", "over", "“There is!” says Priya. She prints it."),
        c("“All set”", "home", "You put the paper in your bag.")
      ),
      rush: n(
        "She’s on the phone. You’re not ready.",
        c("Wait until she’s done", "over", "“Sorry. Now I’m all yours,” she says."),
        c("“I don’t feel ready to go home yet”", "over", "She puts the phone down. “Then we’re not done,” she says."),
        c("Ask for another nurse", "over", "“I can do it,” says a man with a green badge. He pulls up a chair.")
      ),
      over: n(
        "“What do you want to know?” she asks.",
        c("“Who do I call if I have a question tonight?”", "back", "She writes the number at the top, very big."),
        c("“When should I be worried?”", "back", "She marks three lines in yellow. “Any of these, call. This one, 911.”"),
        c("“What’s the first thing I do at home?”", "back", "She puts a 1, a 2 and a 3 on the page.")
      ),
      back: n(
        "“Can you tell me in your own words?” asks Priya. “Then I know I said it well.”",
        c("Tell her", "clear", "You get two out of three. She goes over the last one again."),
        c("Point to the parts I understood", "clear", "“And this one?” she asks. She explains it again."),
        c("“I’d like my friend to hear it, too”", "friend", "You call her and put her on speaker.")
      ),
      home: at(
        "home",
        "That night",
        n(
          "You read the paper. One line makes no sense.",
          c("Call the number on the paper", "night", "“I’m glad you asked,” says a nurse. She explains it."),
          c("Ask someone to read it with me", "night", "They don’t get it, either. You call together."),
          c("Guess", "guess", "You’re not sure you did it right.")
        )
      ),
      guess: n(
        "It keeps you awake.",
        c("Call now. They’re open all night", "night", "“No question is too small,” says the nurse."),
        c("Call first thing in the morning", "night", "“Let’s go over the page,” they say.")
      ),
      clear: end("You know what to do first, who to call and when. The paper makes sense now."),
      friend: end("Two people heard it. Between you, nothing gets lost."),
      night: end("You got your answer from someone who knows. The number stays on your fridge.")
    }
  );

  add(
    "hv-label",
    "This bottle looks different",
    "pharmacy",
    ["Kwame"],
    "Pharmacy · Your medicine is always white and round. These are yellow.",
    {
      start: n(
        "You look in the bag before you leave.",
        c("Go back and ask", "ask", "“Good that you looked,” says Kwame.", ["line", "There are six people at the desk now."]),
        c("Read the label", "label", "It has your name on it. You don’t know the other word."),
        c("Go home", "home", "You’ll think about it later.")
      ),
      line: n(
        "It would take a while.",
        c("Wait in line", "ask", "It’s your turn after ten minutes."),
        c("Ask for the pharmacist", "ask", "“One question about a medicine? Come over here,” says Kwame."),
        c("Call from home before I take any", "phone", "You don’t open the bottle.")
      ),
      label: n(
        "The name of the medicine isn’t the one you know.",
        c("Show Kwame my old bottle", "ask", "He puts them side by side."),
        c("Ask “Is this the same medicine?”", "ask", "Kwame types something in and reads.")
      ),
      ask: n(
        "Kwame checks the bottle. “It’s the same medicine from another company,” he says.",
        c("“Can you write that on the bottle?”", "same", "He puts a sticker on it.", [
          "wrong",
          "He stops. “Wait. This has someone else’s name on it,” he says."
        ]),
        c("“Can I have the white ones?”", "white", "“I can order those for next time,” he says."),
        c("“Why is it different?”", "same", "“Companies use different colors and shapes,” he says. “You did right to ask.”")
      ),
      wrong: n(
        "It was in the wrong bag.",
        c("Give it back and wait for mine", "swapped", "“I’m so sorry,” says Kwame. He checks yours two times."),
        c("“How can this not happen again?”", "swapped", "“I’ll check your birthday with you every time,” says Kwame.")
      ),
      home: at(
        "home",
        "At home",
        n(
          "It’s time for your medicine. The pills are yellow.",
          c("Call the pharmacy before I take any", "phone", "Kwame answers. “Don’t take it yet,” he says. “Read me the label.”"),
          c("Ask someone I trust to look", "phone", "“That’s not what they looked like before,” they say. You call together."),
          c("Text my friend a photo", "phone", "“I don’t know pills,” she writes. “Call the pharmacist!”")
        )
      ),
      phone: end("Kwame tells you what it is and what to do. When something looks different, ask first."),
      same: end("Same medicine, new color. Now you know, and it says so on the bottle."),
      white: end("You take these home for now. Next month, they’ll be white and round."),
      swapped: end("You have your own medicine. You looked in the bag, and that was the right thing to do.")
    }
  );

  add("hv-dentist", "Stop means stop", "clinic", ["Alex"], "Dentist · You don’t like the sound. You and Alex agreed: hand up means stop.", {
    start: n(
      "Alex starts. It’s loud. You don’t like it.",
      c("Put my hand up", "stopped", "The noise stops right away.", ["onemore", "“Just two more seconds,” says Alex. The noise goes on."]),
      c("Hold on", "tense", "Your hands hurt from holding the chair."),
      c("Turn my head away", "stopped", "Alex stops. “Is that a stop?” he asks. You nod.")
    ),
    onemore: n(
      "That wasn’t the deal.",
      c("Put my hand up again, and push the mirror away", "stopped", "Everything stops. “You’re right,” says Alex. “Stop means stop.”"),
      c("Sit up", "stopped", "“I’m sorry,” says Alex. “I should have stopped the first time.”")
    ),
    tense: n(
      "You’re not breathing much.",
      c("Put my hand up now", "stopped", "“Good,” says Alex. “Take a break.”"),
      c("Make a sound", "stopped", "Alex hears you and stops."),
      c("Wait until it’s over", "over", "It’s over in a minute. You’re shaking a little.")
    ),
    stopped: n(
      "It’s quiet. “What would help?” asks Alex.",
      c("“Show me the tool first”", "slow", "He lets you hold it. He turns it on in the air."),
      c("Headphones", "slow", "Your song is louder than the drill."),
      c("“Count to five, then stop”", "slow", "“One, two, three, four, five. Stop,” says Alex. You do that six times."),
      c("“I want to finish another day”", "another", "“Then I’ll make it safe for now, and we’ll go on next week,” says Alex.")
    ),
    over: n(
      "“All done!” says Alex. “How was that?”",
      c("“Too long. I needed a break”", "note", "“I’ll write it down,” says Alex. “A break every minute, next time.”"),
      c("“Okay”", "note", "Alex looks at your hands. “Next time, we’ll go slower,” he says.")
    ),
    slow: end("It took twice as long, and that was fine. It was your mouth and your pace."),
    another: end("You go back on Tuesday. The second time, you know the sound."),
    note: end("It’s in your notes now. The next visit starts with “How do you say stop?”")
  });

  add(
    "hv-cake",
    "What’s in the cake?",
    "centerhall",
    ["Casey", "Drew"],
    "Party · You can’t have nuts. There’s a homemade cake with no label.",
    {
      start: n(
        "“It’s so good!” says Casey. She holds out a plate to you.",
        c("“Does it have nuts in it?”", "who", "“I don’t think so,” says Casey."),
        c("“No, thanks”", "nothanks", "“Just a small piece?” says Casey."),
        c("Ask who made it", "maker", "“Drew did,” says Casey. She points to him.")
      ),
      who: n(
        "“I don’t think so” isn’t a sure thing.",
        c("Ask Drew. He made it", "maker", "He’s by the window."),
        c("Don’t eat it", "nothanks", "“If I’m not sure, I don’t eat it,” you say."),
        c("“Is there anything with a label?”", "label", "“There are chips, and fruit,” says Casey.")
      ),
      maker: n(
        "“No nuts in the cake,” says Drew.",
        c("“Did you use the same bowl or spoon for nuts?”", "bowl", "Drew thinks about it.", [
          "clean",
          "“No. I washed everything first, because of you,” says Drew."
        ]),
        c("“Can I see what you used?”", "bowl", "He shows you photos of the packages. One says “May contain nuts.”"),
        c("“Thanks, but I’ll stay with the fruit”", "label", "“Good plan,” says Drew.")
      ),
      bowl: n(
        "“Hmm,” says Drew. “I made nut cookies in the same bowl.”",
        c("“Then I won’t have any. Thanks for telling me”", "label", "“I’m glad you asked,” says Drew."),
        c("Step back from the table", "moved", "Drew moves the cookies to the other room.")
      ),
      clean: n(
        "He sounds sure. You still decide.",
        c("Have some, with my medicine near me", "ate", "You checked with the person who made it. It’s good."),
        c("Not today", "label", "“No problem,” says Drew. You have some grapes.")
      ),
      nothanks: n(
        "“Come on, one bite won’t hurt!” says someone.",
        c("“It could. I have an allergy”", "label", "“Oh! I didn’t know,” they say. They take the plate away."),
        c("Walk away", "label", "You don’t have to explain it again."),
        c("Ask Casey to tell people", "known", "“Listen up,” says Casey. “No nuts near my friend, okay?”")
      ),
      label: end(
        "You eat what you know is safe. Not being sure is a good enough reason to say no. If you feel sick after eating, tell someone right away. If it’s hard to breathe, call 911."
      ),
      known: end("Now the whole room knows. Two people ask you what you can eat, for next time."),
      moved: end("The cookies are gone, and someone wipes the table. You stay for the games, with your own snack."),
      ate: end("You asked, you got a sure answer, and you decided. If you ever feel a reaction, use your plan and call 911.")
    }
  );
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesCare;
