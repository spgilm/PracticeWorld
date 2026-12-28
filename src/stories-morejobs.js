/** stories-morejobs.js — Six more job tracks, and work that fits me (after item 500). Same shape as job-community.js.
 * Burns follow the Red Cross, tired eyes the American Academy of Ophthalmology. See docs/roadmap/wave-23-more-jobs.md. */
const storiesMorejobs = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, ...(time ? { time } : {}), with: who });
  const end = text => ({ text, end: true });
  const groups = [["fitwork", "Work that fits me", "Unclear steps, two bosses, a new clock, talking my way, and a task that goes away."]];
  /** Job tracks: id, name, goal, routine in My day, setting, people. */
  const tracks = [
    ["bakeryjob", "Bakery helper", "Take out hot trays, pack orders and be sure about nuts.", "bakery-shift", "kitchen", ["Lena"]],
    ["cafejob", "Café worker", "Read the order, make the drink and stay calm in a rush.", "cafe-shift", "cafe", ["Sofia"]],
    [
      "theaterjob",
      "Theater usher",
      "Check tickets, help people find a seat and clean between shows.",
      "theater-shift",
      "theater",
      ["Jordan"]
    ],
    ["childjob", "Child care helper", "Play, clean up and tell the teacher what you see.", "childcare-shift", "classroom", ["Amina"]],
    ["deliveryjob", "Delivery helper", "Load the van, find the door and lift with a partner.", "delivery-shift", "street", ["Omar"]],
    [
      "computerjob",
      "Computer and scanning clerk",
      "Scan papers, type with care and keep names private.",
      "computer-shift",
      "office",
      ["Lee"]
    ]
  ];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, group, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group, title, setting, cast, card, start: "start", nodes });

  // ── Bakery helper ──
  add("bk-nuts", "bakeryjob", "Are there nuts in it?", "cafe", ["Lena"], "Rule · A question about nuts? Read the label. Then ask Lena.", {
    start: n(
      "A woman points at the muffins. “Are there nuts in these? My son can’t have any.”",
      c("Read the label on the tray", "label", "It says: banana, milk, egg, wheat.", ["nolabel", "There’s no label on this tray."]),
      c("Say “I don’t think so”", "think", "“You don’t think so? I have to be sure,” she says."),
      c("Get Lena", "lena", "Lena wipes her hands and comes out.")
    ),
    think: n(
      "She’s right. This matters a lot.",
      c("Say “Let me ask, so we’re sure”", "lena", "“Thank you. I’ll wait,” she says."),
      c("Read the label on the tray", "label", "It says: banana, milk, egg, wheat.")
    ),
    nolabel: n(
      "You can’t tell from looking.",
      c("Say “I’m not sure, so I’ll ask”", "lena", "“Take your time,” she says."),
      c("Show her the packs with a full label", "pack", "“These I can read myself,” she says.")
    ),
    label: n(
      "No nuts on the label. But you make nut cookies in the same kitchen.",
      c("Tell her that, too", "told", "“Oh. That’s good to know,” she says."),
      c("Ask Lena before I answer", "lena", "“Yes. Always ask me about nuts,” says Lena."),
      c("Say “No nuts!”", "sure", "She gets out her money.")
    ),
    sure: n(
      "Then you think of the nut cookies.",
      c("Say “Wait. There’s something else”", "told", "You tell her about the cookies. She puts her money away."),
      c("Call Lena over", "lena", "“Hold on! We bake with nuts back there,” says Lena.")
    ),
    lena: n(
      "“We can’t promise. We bake with nuts in the same room,” says Lena.",
      c("Show the packs with a full label", "pack", "She reads one from top to bottom."),
      c("Say “I’m sorry. I wish we could”", "kind", "“Don’t be. Most places just guess,” she says.")
    ),
    told: end("She buys nothing today. She tells you, “Thank you for not guessing.”"),
    pack: end("She buys two packs that she can read herself. Her son waves at you."),
    kind: end("That afternoon, there’s a new sign on the counter: “We bake with nuts.” It was your idea.")
  });
  add("bk-tray", "bakeryjob", "A hot tray, and no place for it", "kitchen", ["Lena", "Drew"], "Kitchen · Say “Hot!” Say “Behind you!”", {
    start: n(
      "The oven beeps. The bread is done. Lena is outside with a delivery.",
      c("Put on the long mitts and take it out", "out", "Two hands, slowly. The tray is heavy.", [
        "blocked",
        "You turn around with the tray. There’s a box on your table."
      ]),
      c("Use the towel that’s right here", "towel", "The towel is wet. A wet towel gets hot fast."),
      c("Wait for Lena", "wait", "The bread gets darker.")
    ),
    blocked: n(
      "The tray is hot, and your table is full.",
      c("Say “Hot tray! I need a spot!”", "spot", "Drew moves the box right away."),
      c("Put it back in the oven for a moment", "spot", "Oven off, tray in. You clear the table first."),
      c("Put it on the floor", "floor", "Drew comes around the corner. He almost steps on it.")
    ),
    floor: n(
      "A hot tray on the floor can hurt someone.",
      c("Stand in front of it and say “Hot!”", "spot", "Drew stops. He clears the table for you."),
      c("Pick it up and ask for a spot", "spot", "“Here!” says Drew. He moves the box.")
    ),
    towel: n(
      "Your fingers feel the heat.",
      c("Put it back and get the mitts", "out", "They’re dry, and they go up to your elbows."),
      c("Look at my hand", "hand", "Two fingers are red.")
    ),
    hand: n(
      "It hurts a little.",
      c("Hold them under cool running water", "cool", "Drew sets a timer for ten minutes."),
      c("Keep working", "cool", "Lena comes in and sees it. “Water. Now. Ten minutes,” she says.")
    ),
    wait: n(
      "It smells too brown.",
      c("Call “Lena! The bread!”", "saved", "“Take it out! You can do it!” she calls back."),
      c("Turn off the oven", "saved", "It’s still hot in there. You get the mitts.")
    ),
    out: n(
      "The tray is on the table. It doesn’t look hot, but it is.",
      c("Put the “Hot” sign next to it", "sign", "Drew sees the sign and walks around it."),
      c("Say “Hot tray on the table!”", "said", "“Heard!” says Drew. That means yes in a kitchen.")
    ),
    spot: end("Twelve loaves, and nobody got hurt. Next time, you clear the table first."),
    cool: end("After ten minutes, the red is almost gone. Tomorrow, the mitts come first."),
    saved: end("It’s a bit dark on one side. Lena sells it for half, and it’s gone by ten."),
    sign: end("The sign does the talking. You start on the rolls."),
    said: end("Two words, and everybody knows. You start on the rolls.")
  });
  add("bk-early", "bakeryjob", "Four in the morning", "home", ["Player"], "My shift · 5:00 to 11:00", {
    start: n(
      "Your alarm rings at four. You didn’t sleep.",
      c("Get up and go", "go", "You eat half a banana and find both shoes."),
      c("Call Lena", "call", "“I’m up,” says Lena. Of course she is.", ["mailbox", "It rings and rings. Then it beeps."]),
      c("Lie down for one more minute", "over", "It’s 6:10.")
    ),
    mailbox: n(
      "You can leave a message.",
      c("Say my name, what’s wrong, and when I’ll be in", "six", "She texts back, “OK. 6:00.”"),
      c("Hang up and go to work", "go", "You’re there at five.")
    ),
    call: n(
      "“What’s going on?” she asks.",
      c("“I didn’t sleep. Can I start at six?”", "six", "“Six is fine. Drew is here,” says Lena."),
      c("“I can’t work safely today.”", "off", "“Then stay home. Thank you for calling early.”")
    ),
    go: at(
      "kitchen",
      "At five",
      n(
        "Your eyes want to close. Your first job is the dough cutter.",
        c("Tell Lena I’m too tired for the cutter", "swap", "“Good that you said it. Do the boxes today.”"),
        c("Use it, but slowly", "close", "Your hand slips. It didn’t touch you. It was close."),
        c("Drink some water first", "swap", "Lena sees you. “Bad night? Do the boxes today.”")
      ),
      ["Lena"]
    ),
    close: at(
      "kitchen",
      "",
      n(
        "Your heart is beating fast.",
        c("Turn it off and tell Lena", "swap", "“You stopped. That was right,” says Lena."),
        c("Sit down for five minutes", "swap", "Lena brings you water and a stack of boxes.")
      ),
      ["Lena"]
    ),
    over: n(
      "Lena called two times.",
      c("Call her back now", "late", "“I overslept. I’m sorry. I can be there at seven.” “Come,” she says."),
      c("Text “Sorry!” and go", "late", "She sends a thumbs-up. Your face is hot.")
    ),
    late: at(
      "kitchen",
      "At seven",
      n(
        "Lena asks, “Is five too early for you?”",
        c("“Yes. Could I start later?”", "later", "“From Monday, eight to two. Would that work?”"),
        c("“No. I need a better plan for the night.”", "plan", "“What would help?” she asks.")
      ),
      ["Lena"]
    ),
    six: end("One more hour helps. You drink some tea and take the second bus."),
    off: end("You go back to bed. Drew takes your shift. You’ll take one of his."),
    swap: end("You fold 200 boxes. It’s real work, and all your fingers are still there."),
    later: end("Eight o’clock is a different world. You’re awake, and the bread is still warm."),
    plan: end("Clothes out at night, phone in the kitchen, lights off at eight. You’ll try it this week.")
  });

  // ── Café worker ──
  add("cf-oat", "cafejob", "“I said oat milk!”", "cafe", ["Sofia"], "Sticker on the cup · Large latte · Milk", {
    start: n(
      "A man puts his cup down hard. “I said oat milk!”",
      c("Say “I’m sorry. I’ll make a new one”", "new", "“Thank you,” he says. His foot is still tapping.", [
        "loud",
        "“I’m late because of you!” he says, very loud."
      ]),
      c("Ask “Did you drink any? Is it an allergy?”", "allergy", "He looks surprised. “One sip. It gives me a stomachache.”"),
      c("Say “The sticker says milk”", "sticker", "“I don’t care what it says!” he says.")
    ),
    loud: n(
      "Everyone is looking. Your hands feel shaky.",
      c("Say “I hear you. One minute”", "new", "He looks at the floor. “Okay,” he says."),
      c("Get Sofia", "sofia", "She stands next to you. “I’ve got this. You make the drink.”"),
      c("Step into the back for a moment", "sofia", "Sofia sees you go. She takes over at the counter.")
    ),
    sticker: n(
      "It’s true. It doesn’t help.",
      c("Say “Let’s fix it. Oat milk?”", "new", "“Yes. Please,” he says."),
      c("Ask Sofia what to do", "sofia", "“We make a new one. It’s only milk,” she says.")
    ),
    allergy: n(
      "It isn’t an emergency. He still can’t drink this one.",
      c("Make a new one with a clean cup and spoon", "clean", "You wash your hands first."),
      c("Ask him if he needs anything else", "clean", "“No. But thanks for asking,” he says.")
    ),
    new: n(
      "You make it again.",
      c("Say it back: “Large latte, oat milk”", "right", "“That’s it,” he says."),
      c("Write “OAT” on the cup", "right", "Big letters. He can see it from where he stands.")
    ),
    sofia: end("He gets his drink. Later, Sofia says, “He was loud about milk. That isn’t about you.”"),
    clean: end("“Nobody ever asks me that,” he says. He comes back on Thursday."),
    right: end("He takes a sip and nods. From now on, you say every order back.")
  });
  add("cf-rush", "cafejob", "Six cups in a row", "cafe", ["Sofia", "Alex"], "8:15 · The line goes out the door", {
    start: n(
      "Six cups are in front of you. Sofia calls out two more.",
      c("Do them one at a time, left to right", "row", "One cup. Lid. Name. Next.", [
        "mixed",
        "Alex moves two cups to make room. Now the row is wrong."
      ]),
      c("Start all six at once", "mixed", "Now you don’t know which one has the sugar."),
      c("Say “Please write it down for me”", "row", "Sofia puts a sticker on each cup. “Better for all of us.”")
    ),
    mixed: n(
      "You don’t know which cup is which.",
      c("Read each sticker again", "row", "It takes ten seconds. Now you know."),
      c("Ask Alex to call out the names", "row", "“Nia, tea! Walt, black coffee!”"),
      c("Guess", "guess", "Walt drinks some. “This is very sweet,” he says.")
    ),
    guess: n(
      "Walt smiles, but he doesn’t like sugar.",
      c("Say sorry and make it again", "again", "“No hurry. I’m retired,” says Walt."),
      c("Ask who has Walt’s coffee", "again", "Nia lifts her cup. “I think I have it!”")
    ),
    row: n(
      "It’s loud, and there are nine cups now.",
      c("Put on my earplugs and keep going", "flow", "You can still hear Sofia. The rest gets soft."),
      c("Ask Alex to swap with me", "swap", "“Sure. You take the tables,” says Alex."),
      c("Tell Sofia I need two minutes", "pause", "“Go. We’ve got it,” she says.")
    ),
    again: end("Everyone gets the right cup. Now you read the sticker twice."),
    flow: end("At nine, the line is gone. You made 41 drinks. Sofia counted."),
    swap: end("Clean tables, quiet corner. It’s the same team, and everybody does one part."),
    pause: end("Two minutes, ten slow breaths. You come back, and there are only four cups.")
  });
  add("cf-walt", "cafejob", "He wants to talk, and I have to work", "cafe", ["Walt"], "My list · Tables, trash, milk", {
    start: n(
      "Walt comes in every day. He tells you about his boat. You have three tables to wipe.",
      c("Listen and wipe the table next to him", "wipe", "You can do both, for a while."),
      c("Say “I have to work now”", "work", "“Of course, of course,” says Walt.", [
        "sad",
        "Walt’s smile goes away. “Everybody’s busy,” he says."
      ]),
      c("Sit down with him", "sit", "The boat is called Margaret. She was his wife.")
    ),
    sad: n(
      "He turns his cup around and around.",
      c("Say “My break is at ten. Will you be here?”", "ten", "“I will be,” says Walt."),
      c("Say “I like your stories. I just have to finish this”", "ten", "“Then finish it! I’ll be here,” he says.")
    ),
    sit: n(
      "Sofia looks over at you. The trash is full.",
      c("Say “I have to get up. Tell me more at ten?”", "ten", "“At ten, then,” says Walt."),
      c("Stay five more minutes", "sofia", "Sofia takes out the trash herself. She doesn’t look happy.")
    ),
    wipe: n(
      "Now you have to do the tables on the other side.",
      c("Say “I’ll be back. I want to hear the end”", "ten", "“It has a good end,” says Walt."),
      c("Just walk away", "sad", "He stops in the middle of a word.")
    ),
    work: n(
      "He looks out the window.",
      c("Bring him the newspaper", "paper", "“Ah! Thank you,” he says."),
      c("Say “I have a break at ten”", "ten", "“So do I,” says Walt. “All day.”")
    ),
    sofia: at(
      "cafe",
      "",
      n(
        "“You’re kind to him,” says Sofia. “And I need you on the tables.”",
        c("“Can I sit with him on my break?”", "ten", "“That’s what a break is for,” she says."),
        c("“I didn’t know how to stop.”", "sign", "“I’ll help. I’ll call you over, and then you can go.”")
      ),
      ["Sofia"]
    ),
    ten: end("At ten, you sit down with two cups. The boat story does have a good end."),
    paper: end("Walt does the crossword. He asks you for one word on your way past."),
    sign: end("It works. Sofia calls, you wave, and Walt says, “Duty calls!”")
  });

  // ── Theater usher ──
  add("th-seat2", "theaterjob", "Two people, one seat", "theater", ["Jordan", "Mei"], "Room 2 · 7:00 · Seat F12", {
    start: n(
      "Mei says, “He’s in my seat.” The man says, “No, it’s mine.” The movie starts in five minutes.",
      c("Ask to see both tickets", "tickets", "Both say F12. One says Room 2, and one says Room 3.", [
        "same",
        "Both say F12. Both say Room 2. Both say today."
      ]),
      c("Ask Mei to sit somewhere else", "else", "“But I paid for this one,” says Mei."),
      c("Call Jordan on the radio", "jordan", "“Two minutes,” says the radio.")
    ),
    tickets: n(
      "The man’s movie is in the next room.",
      c("Tell him quietly and walk with him", "walk", "“Oh! I was wondering about the poster,” he says."),
      c("Point to the word “Room 3” on his ticket", "walk", "He laughs. “I need new glasses.”")
    ),
    same: n(
      "The computer sold the same seat two times. It’s nobody’s fault.",
      c("Call Jordan", "jordan", "“That happens,” says the radio. “I’m coming.”"),
      c("Look for two free seats", "free", "Row G has two good ones.")
    ),
    else: n(
      "Mei doesn’t move.",
      c("Say “You’re right. Let me look at the tickets”", "tickets", "The man’s ticket says Room 3."),
      c("Call Jordan", "jordan", "“I’m coming,” says the radio.")
    ),
    jordan: n(
      "People are looking. The lights go down.",
      c("Say “Jordan will be here in two minutes”", "calm", "They both nod. Now they know what’s next."),
      c("Offer the free seats in row G for now", "free", "“For now,” says Mei. She sits down.")
    ),
    walk: end("Mei sits down in F12. The man sees his movie from the start."),
    free: end("Row G is better, Mei tells you later. Jordan gives them both free popcorn."),
    calm: end("Jordan finds a seat for each of them. “You kept it calm. That’s the job,” he says.")
  });
  add("th-film", "theaterjob", "He’s filming the movie", "theater", ["Jordan"], "Rule · See a phone filming? Tell Jordan. Don’t argue.", {
    start: n(
      "It’s dark. A man in row C holds up his phone. It’s filming the screen.",
      c("Go out and tell Jordan", "tell", "“Row C, third seat,” you say."),
      c("Whisper “Please put your phone away”", "whisper", "He puts it in his pocket.", ["mad", "“Mind your own business,” he says."]),
      c("Wait and look again", "again", "Five minutes later, it’s still up.")
    ),
    mad: n(
      "He’s bigger than you, and he’s angry.",
      c("Walk away and get Jordan", "tell", "You don’t have to win this."),
      c("Say it again, louder", "loud", "Now ten people are looking at you.")
    ),
    loud: n(
      "Your hands are shaking.",
      c("Leave the room and call Jordan", "tell", "It’s bright and quiet in the hall."),
      c("Stand by the door until Jordan comes", "tell", "Someone else already went to get him.")
    ),
    whisper: n(
      "He might do it again.",
      c("Tell Jordan anyway", "tell", "“Good. I’ll walk through in ten minutes,” he says."),
      c("Stand at the back and watch", "back", "The phone stays in his pocket.")
    ),
    again: n(
      "It wasn’t just one picture.",
      c("Tell Jordan where he sits", "tell", "You draw the row on your hand: C3."),
      c("Shine my light on him", "mad", "“Hey! What’s your problem?” he says.")
    ),
    tell: n(
      "“Thank you. I’ll talk to him. You stay out here,” says Jordan.",
      c("Stay in the hall", "hall", "You hear nothing. That’s a good sign."),
      c("Ask “What will you do?”", "ask", "“I ask one time. Then I ask him to leave.”")
    ),
    back: end("The movie ends. You tell Jordan about it, so he knows for next time."),
    hall: end("The man leaves by the side door. You did your part, and Jordan did his."),
    ask: end("Now you know how it works. Your part is to see it and say it.")
  });
  add(
    "th-lost",
    "theaterjob",
    "A little boy is crying",
    "theater",
    ["Jordan"],
    "Lost child · Stay with him. Stay where people can see you. Call Jordan.",
    {
      start: n(
        "A small boy stands by the popcorn, crying. Nobody is with him.",
        c("Ask “Are you looking for someone?”", "ask", "“My dad,” he says.", ["quiet", "He cries harder and looks at his shoes."]),
        c("Call Jordan on the radio", "radio", "“Lost child, by the popcorn,” you say."),
        c("Take his hand and go look for his dad", "hand", "Then you stop. If his dad comes back, nobody will be here.")
      ),
      quiet: n(
        "He doesn’t want to talk.",
        c("Sit down on the floor, not too close", "radio", "He looks at you. You call Jordan on the radio."),
        c("Say “I work here. I’ll wait with you”", "radio", "You show him your badge. Then you call Jordan.")
      ),
      ask: n(
        "He doesn’t know which movie.",
        c("Call Jordan and stay right here", "radio", "“Lost child, by the popcorn,” you say."),
        c("Ask what his dad is wearing", "shirt", "“A green shirt. With a fish.”")
      ),
      hand: n(
        "You’re still by the popcorn.",
        c("Stay here and call Jordan", "radio", "“Good. Stay where people can see you,” he says."),
        c("Ask the woman at the popcorn to call him", "radio", "She picks up the phone.")
      ),
      shirt: n(
        "That helps a lot.",
        c("Tell Jordan on the radio: green shirt, a fish", "found", "“I see him! He’s by the restrooms,” says Jordan."),
        c("Look around from here", "found", "There he is! He’s running.")
      ),
      radio: n(
        "Jordan is on his way. The boy looks at you.",
        c("Show him the posters from here", "poster", "He knows all the names. He stops crying."),
        c("Say “We’ll wait right here for your dad”", "waited", "He sits down next to you.")
      ),
      found: end("His dad picks him up. “Thank you. Thank you,” he says."),
      poster: end("Jordan comes with the boy’s dad. The boy tells him about every poster."),
      waited: end("It takes four minutes. You stay the whole time, and then his dad is there.")
    }
  );

  // ── Child care helper ──
  add("cc-snack", "childjob", "Whose snack is this?", "classroom", ["Amina"], "On the wall · Ben: no milk. Ava: no peanuts.", {
    start: n(
      "It’s snack time. Ben reaches for Ava’s yogurt.",
      c("Move it away and say “This one is Ava’s”", "moved", "Ben says, “But I want it!”", [
        "ate",
        "You’re too late. He already has some on his chin."
      ]),
      c("Look at the list on the wall", "list", "Ben: no milk. Yogurt is made from milk."),
      c("Call Amina", "amina", "She’s across the room. She comes right away.")
    ),
    ate: n(
      "It’s only a little. You don’t know what a little does.",
      c("Tell Amina right now", "check", "“Thank you for being so quick,” she says."),
      c("Wipe his chin and say nothing", "bump", "Five minutes later, there are red spots on his neck.")
    ),
    bump: n(
      "Red spots. Something is wrong.",
      c("Call “Amina! Ben ate yogurt!”", "check", "Amina runs over. She has the plan with his picture on it."),
      c("Bring Ben to Amina", "check", "“He ate some yogurt,” you say. She gets his plan.")
    ),
    list: n(
      "Now you know why it matters.",
      c("Swap it for his own snack", "moved", "Crackers and apple. His name is on the box."),
      c("Tell Amina it was close", "amina", "“Good eyes,” she says.")
    ),
    amina: n(
      "“What can we do, so it doesn’t happen again?” asks Amina.",
      c("Names on every cup", "names", "You write them in big letters."),
      c("Ben sits next to me at snack time", "next", "“He’ll like that,” she says.")
    ),
    moved: n(
      "Ben is sad about the yogurt.",
      c("Say “I know. It looks good. Here’s yours”", "kind", "He takes a cracker. Then he takes four."),
      c("Ask him to help me pass out the cups", "kind", "Now he has a job. He’s very serious about it.")
    ),
    check: end("Amina follows his plan and calls his mother. Ben is fine. You were right to say it."),
    names: end("Eight cups, eight names. Even the new helper can’t mix them up."),
    next: end("Ben tells you about trucks. All of them. The yogurt stays with Ava."),
    kind: end("Snack time is over, and everyone ate the right thing.")
  });
  add("cc-alone", "childjob", "“Just for five minutes”", "classroom", ["Amina", "Taylor"], "Rule · Two adults in the room, always.", {
    start: n(
      "Taylor picks up her bag. “I’ll be right back. Can you watch them? Just five minutes.”",
      c("Say “I can’t be alone with them”", "right", "“You’re right. I forgot,” she says. She puts her bag down.", [
        "push",
        "“Oh, come on. Nobody will know,” she says."
      ]),
      c("Say “Okay”", "okay", "She leaves. Now it’s you and six children."),
      c("Call Amina first", "came2", "“I’ll come over,” says Amina.")
    ),
    right: n(
      "Taylor still has to go.",
      c("“Let’s call Amina”", "amina", "Amina is there in one minute."),
      c("“Can it wait until lunch?”", "rule", "“It can,” says Taylor. She sits back down.")
    ),
    came2: n(
      "“What’s the rule?” Amina asks Taylor.",
      c("Stay and listen", "amina", "“Two adults,” says Taylor. “Always.”"),
      c("Go back to the children", "blocks", "They built a tower while you talked.")
    ),
    push: n(
      "Taylor has her hand on the door.",
      c("Say “I’m calling Amina, so she can come”", "came2", "Taylor waits. She isn’t happy about it."),
      c("Point to the sign on the wall", "rule", "TWO ADULTS. ALWAYS. She puts her bag down.")
    ),
    okay: n(
      "One child climbs on a table. Another one is at the door.",
      c("Stand by the door and call Amina", "came", "“I’m on my way,” she says."),
      c("Call them all over for a song", "song", "They sit down. You only know one song.")
    ),
    song: n(
      "You sing it three times. You still need a second adult.",
      c("Call Amina while they sing", "came", "“I can hear them! I’m coming,” she says."),
      c("Ask the teacher next door", "came", "She opens the door between the rooms and gets Amina.")
    ),
    rule: end("The rule keeps the children safe. It keeps you safe, too."),
    amina: end("Amina takes over for Taylor. “Always call me. You did that just right,” she says."),
    blocks: end("The tower is taller than you. Amina and Taylor sort out the rest."),
    came: end("Amina talks to Taylor, not to you. “Next time, say no. I’ll back you up,” she tells you.")
  });
  add(
    "cc-sad",
    "childjob",
    "Something she told me",
    "classroom",
    ["Amina"],
    "Rule · A child tells you something that worries you? Tell Amina the same day.",
    {
      start: n(
        "Zoe is drawing with you. She says very quietly, “I don’t like it at home. It’s scary.”",
        c("Say “I’m glad you told me”", "glad", "She keeps drawing. She sits a little closer.", [
          "secret",
          "“Don’t tell anybody,” she says."
        ]),
        c("Ask a lot of questions", "many", "She stops talking and puts her crayon down."),
        c("Say “I’m sure it’s fine”", "fine", "She looks at the paper. She doesn’t say anything else.")
      ),
      secret: n(
        "You can’t keep this one a secret.",
        c("“I have to tell Amina. She helps children feel safe”", "amina", "Zoe thinks about it. She nods."),
        c("Promise not to tell", "promise", "She smiles at you. Your stomach hurts.")
      ),
      many: n(
        "Finding out more isn’t your job.",
        c("Draw next to her, and tell Amina after", "amina", "She picks the crayon up again."),
        c("Tell Amina now", "amina", "Someone else sits down with Zoe.")
      ),
      fine: n(
        "You don’t know that it’s fine.",
        c("Tell Amina what she said", "amina", "“Tell me her words, if you can,” says Amina."),
        c("Say “Thank you for telling me” to Zoe", "glad", "She looks up at you.")
      ),
      promise: n(
        "Some promises are too heavy to keep.",
        c("Tell Amina anyway", "amina", "“This isn’t breaking a promise. This is helping her.”"),
        c("Tell Zoe first that I have to say it", "amina", "“Okay,” she says, very quietly.")
      ),
      glad: n(
        "She said it to you because she trusts you.",
        c("Tell Amina the same day", "amina", "You find her before you go home."),
        c("Write down her words", "wrote", "You write what she said, not what you think about it.")
      ),
      wrote: n(
        "You have her words on paper.",
        c("Give it to Amina today", "amina", "“This helps a lot,” says Amina."),
        c("Give it to Amina, and ask what happens now", "next", "“I make a phone call today. It’s my job, too,” she says.")
      ),
      amina: n(
        "Amina closes the door and listens to every word.",
        c("Ask “What happens now?”", "next", "“I call people who help families. I do that today.”"),
        c("Say “I feel sad about it”", "sad", "“Me, too. Sit with me for a minute,” she says."),
        c("Ask “Did I do it right?”", "didright", "“You listened, and you came to me. Yes,” she says.")
      ),
      next: end("You don’t have to fix it. You heard her, and you told the right person."),
      didright: end("You write it on a card for next time: Listen. Don’t promise. Tell Amina."),
      sad: end("It’s okay to feel sad. The next day, Zoe saves you a chair.")
    }
  );
  list.at(-1).quiet = true;

  // ── Delivery helper ──
  add("dl-wrong", "deliveryjob", "There is no number 48", "street", ["Omar"], "Order 311 · Priya · 48 Oak Street", {
    start: n(
      "You see 46. You see 50. There’s no 48.",
      c("Look at the slip again", "slip", "It says 48. Under it, in small letters: “In back.”", [
        "same",
        "It says 48 Oak Street. That’s all."
      ]),
      c("Leave it at 46", "leave", "It’s close. But Priya doesn’t live there."),
      c("Ask Omar to call the customer", "call", "Omar gives you the phone. “You can do it.”")
    ),
    slip: n(
      "There’s a small path between the houses.",
      c("Walk down the path with Omar", "path", "There it is: a blue door with a 48 on it."),
      c("Call first, so she knows we’re coming", "call", "It rings two times.")
    ),
    same: n(
      "Maybe it’s hard to see. Maybe the number is wrong.",
      c("Call the customer", "call", "It rings two times."),
      c("Ask the man in front of number 50", "path", "“48? It’s behind this one. Everybody asks,” he says.")
    ),
    leave: n(
      "What if the people at 46 keep it?",
      c("Take it back and call Priya", "call", "It rings two times."),
      c("Ask at 46 if they know her", "path", "“Priya? She’s in the back. Take the path,” they say.")
    ),
    call: n(
      "“Hello?” says Priya.",
      c("“Hi, it’s your delivery. Where is your door?”", "path", "“Down the path. I’ll open it for you.”"),
      c("“Could you wave at us?”", "wave", "A door opens, way in the back. You see a hand."),
      c("Give the phone back to Omar", "omar", "“No problem. You carry, I talk,” he says.")
    ),
    path: end("“You found me!” says Priya. Omar writes “in back” on the list for next time."),
    wave: end("You follow the hand. “Best delivery all week,” says Priya."),
    omar: end("You’re a good team. The box gets to the blue door.")
  });
  add("dl-dog", "deliveryjob", "A dog behind the gate", "street", ["Omar", "Lena"], "Order 312 · Leave it at the front door", {
    start: n(
      "The gate is open a little. A big dog barks at you.",
      c("Stop and stay outside the gate", "stop", "The dog barks, but it stays where it is.", ["runs", "The dog runs to the gate."]),
      c("Go in fast and put the box down", "fast", "Omar holds your sleeve. “Hold on,” he says."),
      c("Talk to the dog", "stop", "“Hi, buddy.” The dog isn’t your buddy yet.")
    ),
    runs: n(
      "It’s at the gate now, and it’s very loud.",
      c("Pull the gate shut", "shut", "Click. Now there’s a gate between you."),
      c("Stand still and hold the box in front of me", "shut", "Omar comes up slowly and pulls the gate shut.")
    ),
    fast: n(
      "“No box is worth a bite,” says Omar.",
      c("Pull the gate shut", "shut", "Click."),
      c("Go back to the van with him", "van", "You both feel better in there.")
    ),
    stop: n(
      "The box has to go to the front door. The dog is in front of it.",
      c("Call the customer", "van", "“Oh, that’s Max! I’ll get him,” says Lena."),
      c("Take a picture and write “Dog” on the list", "note", "Omar nods. “We’ll try again at four.”"),
      c("Ask the neighbor to take the box", "neighbor", "“Sure. I know Max. He’s all bark,” says the neighbor.")
    ),
    shut: n(
      "Your heart is still fast.",
      c("Call the customer", "van", "“Oh, that’s Max! I’ll get him,” says Lena."),
      c("Say “I don’t want to go in there”", "note", "“Then we don’t,” says Omar.")
    ),
    van: end("Lena comes out with the dog on a leash. Max is very friendly now. You wave from the sidewalk."),
    neighbor: end("You leave a card on the gate: “Your box is at number 14.” Max watches you do it."),
    note: end("At four, the gate is closed and the dog is inside. The box is at the door. Nobody got hurt.")
  });
  add("dl-stairs", "deliveryjob", "Three floors, one table", "hallway", ["Omar"], "Order 313 · Table · 70 pounds · Two people", {
    start: n(
      "The elevator is broken. The table goes to the third floor.",
      c("Plan it with Omar first", "plan", "“You take the light end. We stop on every floor.”"),
      c("Pick up my end now", "up", "“One, two…” says Omar. You already lifted.", [
        "slip",
        "It slips. It lands on the floor, next to your foot."
      ]),
      c("Say “My back hurts today”", "back", "Omar puts his end down. “Good to know.”")
    ),
    slip: n(
      "It missed your foot. The table has a mark.",
      c("Show Omar the mark", "mark", "He takes a picture. “We’ll tell them. It happens.”"),
      c("Say “I need a second”", "plan", "“Take two,” says Omar. Then you make a plan.")
    ),
    up: n(
      "You’re out of step. The table pulls you.",
      c("Say “Down!”", "plan", "You both put it down. “Now let’s count together,” he says."),
      c("Keep going", "slip", "It slips on the first step.")
    ),
    plan: n(
      "“Who counts?” asks Omar.",
      c("I count", "count", "One. Two. Three. Lift."),
      c("Omar counts", "count", "You bend your knees and wait for three."),
      c("Ask if the legs come off", "legs", "Omar looks under it. “Four screws! Smart.”")
    ),
    back: n(
      "The table still has to go up.",
      c("Call for another person", "drew", "“I can be there in twenty minutes,” says Drew."),
      c("Carry the chairs, and leave the table for two", "drew", "Four chairs, one by one. Drew comes for the table.")
    ),
    mark: end("The customer gets ten dollars off. Nobody yells. Next time, you count first."),
    count: end("Three floors, three stops, no scratches. The customer brings you both some water."),
    legs: end("Without legs, it’s half the work. You put them back on upstairs."),
    drew: end("Your back is fine the next day. You still got paid for the whole shift.")
  });

  // ── Computer and scanning clerk ──
  add("cp-private", "computerjob", "I know this name", "office", ["Lee"], "Scan pile · 60 pages · Private", {
    start: n(
      "You’re scanning papers. One of them is about Ray. He’s your neighbor.",
      c("Scan it like the others and don’t read it", "scan", "Beep. Next page.", [
        "jam",
        "The scanner stops. It says “Look at page 14.” That’s Ray’s."
      ]),
      c("Read it", "read", "It says that he can’t pay his rent. You wish you didn’t know."),
      c("Tell Lee that I know him", "lee", "“Thank you for saying that,” says Lee.")
    ),
    jam: n(
      "You have to pick it up and look at it.",
      c("Only check if it’s straight", "scan", "It was folded. You make it flat and scan it."),
      c("Ask Lee to do this one", "lee", "“Sure. I’ll take it,” says Lee.")
    ),
    read: n(
      "You can’t unread it.",
      c("Tell Lee what happened", "lee", "“Good that you told me. It stays in this room.”"),
      c("Tell Ray I can help him", "ray", "You start to write to him. Then you stop. How would you know?"),
      c("Keep it to myself and go on", "scan", "You turn the pile over, so you only see the backs.")
    ),
    ray: n(
      "Ray would ask who told you.",
      c("Delete the message and talk to Lee", "lee", "“That was the right moment to stop,” says Lee."),
      c("Delete it and go on scanning", "scan", "Beep. Next page.")
    ),
    lee: n(
      "“If you know someone in the pile, give me that page,” says Lee.",
      c("Give him the page", "rule", "He puts it in his own folder."),
      c("Ask “What if I see something bad in there?”", "ask", "“Then you tell me, and only me.”")
    ),
    scan: n(
      "Ray is outside when you get home. He asks, “How was work?”",
      c("“Good. I scanned a lot of paper.”", "home", "“Better you than me,” says Ray."),
      c("“Fine! How are you?”", "home", "“Oh, you know,” says Ray. You leave it there.")
    ),
    rule: end("Now there’s a rule for it. You finish the other 59."),
    ask: end("That’s a good question, and you got a clear answer. The pile goes on."),
    home: end("What you see at work stays at work. If Ray wants you to know, he’ll tell you.")
  });
  add("cp-save", "computerjob", "Where did it go?", "office", ["Lee"], "Screen · “List of names” · Two hours of work", {
    start: n(
      "You typed for two hours. You press a key, and it’s all gone.",
      c("Take my hands off the keys", "hands", "Good. Nothing gets worse while you sit still."),
      c("Press undo", "back", "There it is. All of it.", ["empty", "Nothing happens. The page is still white."]),
      c("Press a lot of keys", "keys", "Now there’s a window you’ve never seen.")
    ),
    keys: n(
      "You feel hot.",
      c("Stop and call Lee", "lee", "“Don’t close anything. I’m coming,” says Lee."),
      c("Take my hands off the keys", "hands", "One breath. The window waits.")
    ),
    hands: n(
      "What do you try first?",
      c("Undo: Ctrl and Z", "back", "There it is. All of it."),
      c("Ask Lee", "lee", "“Two hours? Oh no. Let’s look,” says Lee.")
    ),
    empty: n(
      "Undo didn’t bring it back.",
      c("Look in the list of older copies", "older", "There’s one from 10:40. It’s 11:00 now."),
      c("Ask Lee", "lee", "“Don’t close it. I’ll show you something,” says Lee.")
    ),
    lee: n(
      "Lee opens a list of older copies. The newest one is from 10:40.",
      c("Open it, and type the last part again", "older", "It’s twelve names, not two hundred."),
      c("Ask him to write down how he did that", "steps", "Three steps on a yellow note.")
    ),
    back: n(
      "Your heart slows down.",
      c("Save it with a new name", "saved", "“List of names 2.” Now there are two."),
      c("Ask Lee how to make it save by itself", "steps", "“There’s a switch for that,” says Lee.")
    ),
    older: end("Twelve names, ten minutes. That’s all you lost."),
    steps: end("The note goes on your screen. The next time, you do it on your own."),
    saved: end("You finish the list by noon. You save it four times. That’s fine.")
  });
  add("cp-eyes", "computerjob", "My eyes hurt", "office", ["Lee"], "2:00 · Page 30 of 50", {
    start: n(
      "The letters move a little. Your eyes are dry, and your head hurts.",
      c("Look out the window for a bit", "window", "A bus. A tree. A dog in a coat."),
      c("Keep typing", "typo", "You type “Nai” and “Oamr.”", ["pain", "Now your neck hurts, too."]),
      c("Tell Lee", "lee", "“Let’s change some things,” says Lee.")
    ),
    typo: n(
      "Mistakes take time to fix.",
      c("Stop for five minutes", "window", "You stand up and look at something far away."),
      c("Ask Lee to check my page", "lee", "“You’re tired. That’s not a mistake, that’s a sign,” he says.")
    ),
    pain: n(
      "Eyes, head and neck. Your body is telling you something.",
      c("Get up and walk to the water", "window", "It’s twenty steps. That helps already."),
      c("Tell Lee I can’t do 50 today", "lee", "“Then do 40. Let’s look at your screen,” he says.")
    ),
    window: n(
      "It’s better. It won’t last until five.",
      c("Set a timer: every 20 minutes, look far away", "timer", "Twenty seconds each time. It’s in your phone now."),
      c("Ask Lee for bigger letters", "lee", "“Two clicks,” says Lee.")
    ),
    lee: n(
      "“Bigger letters? A darker screen? The light behind you?” asks Lee.",
      c("Bigger letters", "bigger", "Now you can lean back."),
      c("Turn off the light behind me", "light", "There was a bright spot on the screen all this time."),
      c("Do something else for an hour", "other", "“The mail needs sorting,” says Lee.")
    ),
    timer: end("Every 20 minutes, you find the dog in the coat. At five, your head is fine."),
    bigger: end("You finish page 50. If your eyes still hurt next week, you’ll get them checked."),
    light: end("One lamp! Lee turns it off for the whole row. Two people say thank you."),
    other: end("An hour of mail, then ten more pages. You didn’t have to do it all in one go.")
  });

  // ── Work that fits me ──
  add("fw-paper", "fitwork", "The steps are all words", "warehouse", ["Pat"], "On the wall · 14 steps in small print", {
    start: n(
      "There’s a new machine. Pat points to a page on the wall. “It’s all on there.”",
      c("Ask “Can you show me one time?”", "show", "Pat shows you. She’s fast.", [
        "notime",
        "“I can’t right now. Read it, okay?” says Pat."
      ]),
      c("Take a picture of the page", "photo", "Now your phone can read it out loud."),
      c("Nod and try it", "try", "You press the green button. Nothing happens.")
    ),
    notime: n(
      "Pat walks away. The page is still all words.",
      c("Let my phone read it to me", "photo", "Fourteen steps in a flat voice."),
      c("Ask Drew, who used it yesterday", "drew", "“It’s really just four things,” says Drew."),
      c("Do another job until Pat has time", "later", "You tape boxes. Pat sees you.")
    ),
    show: n(
      "You got the first three steps.",
      c("“Can I do it while you watch?”", "watch", "“Sure,” says Pat. She puts her hands in her pockets."),
      c("“Can I film you doing it?”", "film", "“My hands, not my face,” says Pat.")
    ),
    photo: n(
      "Step six has a word you don’t know.",
      c("Ask Pat about that one word", "watch", "“Oh! That’s this lever,” says Pat."),
      c("Ask Drew", "drew", "“Everybody asks about that word,” he says.")
    ),
    try: n(
      "A red light comes on.",
      c("Stop and get Pat", "show", "“Good that you stopped. Let me show you.”"),
      c("Take my hands away and ask Drew", "drew", "“You need the blue switch first,” says Drew.")
    ),
    drew: n(
      "He shows you: blue switch, box, lid, green button.",
      c("Draw the four steps", "pictures", "Your drawing goes on the wall, next to the page."),
      c("Say them out loud while I do it", "said", "Blue, box, lid, green.")
    ),
    later: n(
      "“Didn’t you read it?” asks Pat.",
      c("“Long pages don’t work for me. Showing does.”", "watch", "“I didn’t know. Come on, I’ll show you,” she says."),
      c("“Could we make one with pictures?”", "pictures", "“I like that. Will you help me?” she asks.")
    ),
    watch: end("You do it three times. Pat says, “That’s it.” Tomorrow, you’ll do it alone."),
    film: end("You watch her hands two times at lunch. In the afternoon, you don’t need it anymore."),
    pictures: end("Two people thank you for the pictures. The page with the small print is gone by Friday."),
    said: end("By three o’clock, you only say it in your head.")
  });
  add("fw-twoboss", "fitwork", "Two people say two things", "store", ["Pat", "Lee"], "9:00 · Pat: “Do the milk first.”", {
    start: n(
      "You’re doing the milk. Lee says, “Leave that. I need you up front.”",
      c("Say “Pat told me to do the milk first”", "wait", "“Okay. Come when you’re done,” says Lee.", [
        "now",
        "“I need you now,” says Lee."
      ]),
      c("Go up front", "front", "Pat finds the milk on the floor. It’s getting warm."),
      c("Do both, very fast", "both", "You run back and forth. You drop one.")
    ),
    wait: n(
      "Lee walks back to the front. The line there is long.",
      c("Finish the milk, then go", "said", "Six more minutes. Then you’re up front."),
      c("Ask Pat if that was okay", "decide", "“Yes. And I’ll talk to Lee,” says Pat.")
    ),
    now: n(
      "You can’t be in two places.",
      c("“Can you and Pat decide? I’ll do what you say”", "decide", "Lee calls Pat on the radio."),
      c("“Give me two minutes to put the milk away”", "two", "“Two minutes. Fine,” says Lee.")
    ),
    front: n(
      "“Why is the milk out here?” asks Pat.",
      c("“Lee needed me up front.”", "decide", "“Then Lee and I have to talk. Not you,” says Pat."),
      c("“Sorry.” And nothing else", "sorry", "Pat thinks you forgot it.")
    ),
    both: n(
      "There’s milk on the floor. You’re out of breath.",
      c("Clean it up and tell Pat", "decide", "“Nobody can do two jobs at once,” says Pat."),
      c("Ask Lee to wait while I mop", "two", "“Of course. Be careful,” says Lee.")
    ),
    sorry: n(
      "You feel bad, and it wasn’t your fault.",
      c("Tell Pat the rest after lunch", "decide", "“I wish you had told me. I’ll talk to Lee.”"),
      c("Write down who said what", "note", "9:00 Pat: milk. 9:10 Lee: front.")
    ),
    said: end("You put the milk away, and then you go up front. Everyone got what they needed."),
    decide: end("Pat and Lee talk. Now there’s a rule: when two people ask, you call them both."),
    two: end("The milk is cold, and the line is short. Two minutes was enough."),
    note: end("The next day, you show Pat your note. “This helps me,” she says.")
  });
  add("fw-handoff", "fitwork", "Nobody told me", "kitchen", ["Mei"], "Shift starts · 2:00", {
    start: n(
      "You start work. There’s a pot on the stove, and nobody’s there. No note.",
      c("Look, but don’t touch", "look", "It’s soup. The stove is on low."),
      c("Turn off the stove", "off", "Now the pot is getting cold.", ["burn", "You smell it now. It’s burned at the bottom."]),
      c("Ask who was here before me", "who", "“Drew. He left at 1:30,” says someone.")
    ),
    look: n(
      "How long has it been there?",
      c("Call Drew", "drew", "“Oh no! I forgot to write it down. It’s done at 2:15!”"),
      c("Tell Mei", "mei", "“Thank you. I didn’t know either,” says Mei.")
    ),
    off: n(
      "Maybe it wasn’t done.",
      c("Tell Mei what I did", "mei", "“Off is safe. We’ll start it again,” says Mei."),
      c("Call Drew", "drew", "“It needs fifteen more minutes,” he says.")
    ),
    burn: n(
      "It isn’t your soup. It’s your shift.",
      c("Tell Mei right away", "mei", "“That’s on us, not on you,” says Mei."),
      c("Take a picture and write down the time", "mei", "Mei looks at it. “2:04. So it was the shift before.”")
    ),
    who: n(
      "He isn’t far away yet.",
      c("Call him", "drew", "“Oh no! The soup! It’s done at 2:15!” says Drew."),
      c("Tell Mei", "mei", "“I’ll call him,” says Mei.")
    ),
    drew: n(
      "Now you know. What about next time?",
      c("Ask Drew to leave a note", "note", "“I will. I’m sorry,” he says."),
      c("Make a card: What’s on? Until when?", "card", "You tape it next to the stove.")
    ),
    mei: n(
      "“How can we make this easier?” asks Mei.",
      c("“Two minutes together when we switch”", "talk", "“Paid minutes,” says Mei. She writes it down."),
      c("“A card next to the stove”", "card", "“Yes. Will you make it?” she asks.")
    ),
    note: end("The next day, there’s a note: “Soup. Low. 2:15. Sorry again! Drew.”"),
    card: end("The card has two lines. Everybody fills it in, even Mei."),
    talk: end("Now you and Drew talk for two minutes each day. Nothing burns.")
  });
  add(
    "fw-clock",
    "fitwork",
    "The new time clock",
    "warehouse",
    ["Omar"],
    "Old way · A paper card. New way · A screen that looks at your face.",
    {
      start: n(
        "The new clock wants to take a picture of your face. It says “Try again.”",
        c("Try again", "inside", "“Welcome!” it says.", ["again2", "“Try again,” it says. There’s a line behind you."]),
        c("Step aside and let others go first", "aside", "That’s better. Now you have time to look at it."),
        c("Go to work without it", "without", "You work the whole day. The clock doesn’t know that.")
      ),
      inside: n(
        "You’re in. It’s 7:52.",
        c("Write the time in my own calendar", "again", "7:52. You do that every day now."),
        c("Ask Omar what happens with the picture", "omar", "“Good question. I’ll find out,” says Omar.")
      ),
      again2: n(
        "It’s 8:01. You were here at 7:50.",
        c("Write the time on my hand and find Omar", "omar", "“Three people had that today,” says Omar."),
        c("Ask the person behind me", "aside", "“Take your cap off! It did that to me, too.”")
      ),
      aside: n(
        "You look at the screen. There’s a small button: “Use a number.”",
        c("Use a number", "number", "You type four numbers. “Welcome!”"),
        c("Ask Omar what happens with the picture", "omar", "“That’s a good question. I’ll find out,” says Omar.")
      ),
      without: n(
        "On payday, one day is missing.",
        c("Tell Omar which day it was", "fixed", "“I saw you here. We’ll fix it,” he says."),
        c("Look at my own calendar first", "fixed", "Tuesday, 8 to 2. It’s right there.")
      ),
      omar: n(
        "“What would work for you?” asks Omar.",
        c("“A number, not my face”", "number", "“You can do that. I’ll set it up,” he says."),
        c("“Can you practice it with me?”", "practice", "You both make faces at it until it says “Welcome!”"),
        c("“Please write down that I was here at 7:50”", "fixed", "He writes it down, and you both sign.")
      ),
      again: end("On payday, you look at both. The clock and your calendar say the same thing."),
      number: end("Four numbers, one beep. You picked the way that works for you."),
      fixed: end("The missing hours are on your next check. You keep writing down your own times."),
      practice: end("The next day, it works the first time. It still looks a bit scary.")
    }
  );
  add(
    "fw-talker",
    "fitwork",
    "I talk with my device here",
    "store",
    ["Drew", "Pat"],
    "My talk device · My work page: hello, one minute, I’ll show you",
    {
      start: n(
        "A customer asks you something. You start to type. She looks at your device, and then she turns to Drew.",
        c("Finish typing and play it", "play", "“It’s in aisle 4. I’ll show you,” says your device.", [
          "drewsays",
          "Drew answers before you’re done."
        ]),
        c("Press “One minute, please”", "minute", "She stops and waits."),
        c("Point to aisle 4", "point", "She looks where you point.")
      ),
      drewsays: n(
        "“Aisle 4!” says Drew. He wanted to help.",
        c("Play my answer anyway", "play", "“It’s in aisle 4. I’ll show you.” She looks at you now."),
        c("Talk to Drew after she leaves", "drew", "“That was my customer,” you type.")
      ),
      minute: n(
        "You have her attention.",
        c("Type it out", "play", "“It’s in aisle 4. I’ll show you,” says your device."),
        c("Show her the map of the store", "point", "Your finger goes to aisle 4.")
      ),
      drew: n(
        "Drew reads it. “I jumped in. I’m sorry,” he says.",
        c("“Give me ten seconds next time.”", "ten", "He counts to ten in his head. It’s longer than he thought."),
        c("“You can say: ‘My coworker can help you.’”", "coworker", "“I like that,” says Drew.")
      ),
      play: n(
        "“Oh! Thank you,” she says to you.",
        c("Walk with her", "walk", "You find it on the bottom shelf."),
        c("Ask Pat for a sign: “I talk with a device”", "sign", "“What should it say? You decide,” says Pat.")
      ),
      point: n(
        "She finds it on her own. She waves.",
        c("Add “Aisle 4” to my work page", "page", "One button. Next time it’s fast."),
        c("Wave back", "walk", "That’s a talk, too.")
      ),
      walk: end("“You’re the first one who really helped me today,” she says."),
      sign: end("It says: “I talk with a device. Please give me a moment.” People read it and wait."),
      page: end("Your work page has six buttons now. They’re the six things people ask you most."),
      ten: end("The next time, Drew waits. The customer looks at you, and you answer."),
      coworker: end("“My coworker can help you,” says Drew all day. He means you.")
    }
  );
  add(
    "fw-fade",
    "fitwork",
    "My coach comes less now",
    "warehouse",
    ["Robin", "Pat"],
    "Robin · Was every day. From Monday, one time a week.",
    {
      start: n(
        "Robin is your job coach. “You’re doing so well. I’ll only come on Fridays now,” he says.",
        c("Say “I’m not ready”", "notready", "“Thank you for telling me. What’s the hard part?”"),
        c("Say “Okay”", "okay", "On Monday, you look for him two times."),
        c("Ask “Who do I ask when you’re not here?”", "pick", "“Let’s find that person today,” says Robin.", [
          "whowho",
          "“Good question. I don’t know yet,” says Robin."
        ])
      ),
      pick: n(
        "Pat is up front. Drew works right next to you.",
        c("Pick one person", "one", "“Me? Sure!” says Drew."),
        c("Pick two, just in case", "who", "Pat and Drew both say yes.")
      ),
      whowho: n(
        "You need to know before Monday.",
        c("Ask Pat together", "who", "“Me or Drew,” says Pat. “One of us is always here.”"),
        c("Say “Then please come on Monday, too”", "slower", "“That’s fair. Mondays and Fridays,” says Robin.")
      ),
      notready: n(
        "You think about it.",
        c("“When something new happens.”", "who", "“Then you need a person for that. Let’s pick one,” he says."),
        c("“All of it. Can we go slower?”", "slower", "“Three days, then two, then one. How’s that?” he asks."),
        c("“I just like it when you’re here.”", "like", "“I like it, too,” says Robin.")
      ),
      okay: at(
        "warehouse",
        "On Monday",
        n(
          "The belt stops, and Robin isn’t there.",
          c("Ask Drew", "drew", "“Red button, count to five, green button,” says Drew."),
          c("Call Robin", "phone", "“What did we do last time?” he asks. You remember."),
          c("Wait and do nothing", "waited", "After a while, Pat walks by. “Is it stuck?”")
        )
      ),
      waited: at(
        "warehouse",
        "",
        n(
          "Pat fixes it in ten seconds.",
          c("“Who can I ask when Robin isn’t here?”", "who", "“Me or Drew,” says Pat."),
          c("Ask her to show me how", "drew", "Red button, count to five, green button.")
        ),
        ["Pat"]
      ),
      like: n(
        "You can like someone and still work without him.",
        c("“Can we have lunch on Fridays?”", "lunch", "“Every Friday,” says Robin."),
        c("“What if I forget something?”", "who", "“Then you ask. Let’s pick who,” he says.")
      ),
      who: end("You write two names on a card: Pat and Drew. You use it three times in the first week."),
      one: end("On Tuesday, you ask Drew one thing. On Wednesday, he asks you one."),
      slower: end("It’s in the plan now, with dates. You can both change it."),
      drew: end("You fix the belt on your own on Wednesday. You tell Robin about it on Friday."),
      phone: end("You knew it all along. He just helped you find it."),
      lunch: end("On Friday, you have a lot to tell him. He mostly listens.")
    }
  );
  add(
    "fw-party",
    "fitwork",
    "Everyone’s going out after work",
    "hallway",
    ["Alex", "Taylor"],
    "Group chat · Pizza and games, Friday at 6!",
    {
      start: n(
        "Alex says, “Are you coming on Friday? Everybody’s going!”",
        c("“Yes! Where is it?”", "yes", "“Gino’s Pizza. It gets loud,” says Alex."),
        c("“I don’t know yet.”", "maybe", "“Tell me by Thursday,” says Alex.", ["everybody", "“Come on! Everybody’s going!” says Taylor."]),
        c("“No, thank you.”", "no", "“Okay! We’ll miss you,” says Alex.")
      ),
      everybody: n(
        "Two people are looking at you.",
        c("“I’ll think about it.”", "maybe", "“Sure. No pressure,” says Alex."),
        c("“Parties after work aren’t for me.”", "no", "“That’s okay,” says Taylor. “They’re long.”")
      ),
      yes: at(
        "restaurant",
        "On Friday",
        n(
          "It’s loud. Everyone has a drink. Taylor asks, “Beer?”",
          c("“A soda, please.”", "soda", "She brings two. She’s having soda, too."),
          c("“I need five minutes outside.”", "outside", "Alex comes with you. “My ears hurt, too,” he says."),
          c("Go home after one game", "one", "You say bye to three people and leave.")
        ),
        ["Alex", "Taylor"]
      ),
      maybe: n(
        "What would make it okay for you?",
        c("Go for one hour", "yes", "You tell Alex, “I’ll stay until seven.”"),
        c("Ask who else doesn’t like loud places", "quiet", "“Me,” says Taylor. “Want to get tacos?”"),
        c("Stay home", "no", "You text, “Not this time. Have fun!”")
      ),
      no: n(
        "On Monday, everyone talks about Friday.",
        c("Ask “Who won?”", "won", "“Alex! He never stops talking about it,” says Taylor."),
        c("Ask Alex to have lunch with me", "lunch", "“Yes! I’ll tell you everything,” he says.")
      ),
      soda: end("You play two games and lose both. Someone takes a picture. You’re laughing in it."),
      outside: end("It’s cool and quiet out there. You go back in when you’re ready."),
      one: end("One game was just right. On Monday, Alex says, “I’m glad you came.”"),
      quiet: end("Three of you eat tacos in the park. It’s a new Friday thing."),
      won: end("You weren’t there, and you’re still part of the team."),
      lunch: end("Lunch with one person is your kind of party.")
    }
  );
  add(
    "fw-change",
    "fitwork",
    "My task is going away",
    "office",
    ["Priya", "Lee"],
    "Email from Lee · “A machine will sort the mail from March.”",
    {
      start: n(
        "You’ve sorted the mail for six years. From March, a machine will do it.",
        c("Ask Lee “What happens to me?”", "me", "“You stay. The work changes,” says Lee.", [
          "dontknow",
          "“I don’t know yet. I’ll know next week,” says Lee."
        ]),
        c("Read the email again with someone I trust", "read", "Priya reads it with you. It’s about the mail. It isn’t about you."),
        c("Say nothing and worry", "worry", "You don’t sleep well.")
      ),
      dontknow: n(
        "Next week is far away.",
        c("“Please tell me the day”", "day", "“Wednesday at ten. I promise,” says Lee."),
        c("Call my job coach", "coach", "“Let’s go to that talk together,” your coach says.")
      ),
      worry: n(
        "Priya asks, “Is something wrong?”",
        c("Tell her", "read", "“Let’s read it together,” she says."),
        c("“I think I’m losing my job.”", "read", "“Did Lee say that?” she asks. He didn’t.")
      ),
      read: n(
        "Some of it is still not clear.",
        c("Write down two questions for Lee", "me", "Will I stay? What will I do?"),
        c("Ask Priya to come with me to Lee", "me", "“Of course,” she says.")
      ),
      me: n(
        "“What would you like to learn?” asks Lee.",
        c("“The machine. I know the mail.”", "machine", "“Nobody knows it better,” says Lee."),
        c("“The front desk. I like people.”", "desk", "“Try it on Tuesday, next to Priya,” he says."),
        c("“I need time to think.”", "time", "“Take a week. Write down some ideas,” says Lee.")
      ),
      day: at(
        "office",
        "On Wednesday",
        n(
          "“You’re staying,” says Lee. “Would you like to run the machine or try the front desk?”",
          c("The machine", "machine", "“You know the mail better than anybody,” he says."),
          c("The front desk", "desk", "“Start on Tuesday, next to Priya,” he says.")
        ),
        ["Lee"]
      ),
      coach: end("You go in with three questions. You come out with a plan and a date."),
      machine: end("It jams on the first day. You know why. Six years of mail, after all."),
      desk: end("The first person asks you where the restroom is. You know that one."),
      time: end("Your list has four ideas on it. You didn’t know you had four.")
    }
  );

  return { groups, tracks, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesMorejobs;
