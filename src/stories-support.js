/** stories-support.js — Being the one who helps, and the staff who support me (after item 500). Same shape as job-community.js.
 * Seizure first aid follows the CDC, and falls follow the NIA, read December 23, 2026. See docs/roadmap/wave-21-later-and-together.md. */
const storiesSupport = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, ...(time ? { time } : {}), with: who });
  const end = text => ({ text, end: true });
  const groups = [
    ["helping", "I’m the one who helps", "Help a friend, a neighbor or someone new, and know when to stop."],
    ["mystaff", "Me and my staff", "New people, people who leave, privacy, money and your own plan."]
  ];
  // Hard topics: there to open, and never offered on their own.
  const quiet = ["hp-secret", "hp-seizure", "st-other"];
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

  add("helping", "hp-fall", "My friend fell", "park", ["Ray"], "Park path · Ray is on the ground.", {
    start: n(
      "Ray slips on wet leaves. He’s sitting on the path. He holds his arm.",
      c("“Are you hurt? What do you need?”", "asks", "“Give me a second,” says Ray. He breathes.", [
        "dizzy",
        "“I don’t know,” says Ray. He looks pale."
      ]),
      c("Pull him up by the arm", "ow", "“Ow! Stop!” says Ray. You let go."),
      c("Sit down next to him", "asks", "“Thanks,” says Ray. “Don’t pull me up yet.”")
    ),
    ow: n(
      "You wanted to help. It hurt him.",
      c("“Sorry. I should have asked”", "asks", "“It’s okay. You couldn’t know,” says Ray."),
      c("Call for someone who works here", "worker", "A park worker comes over with a bag.")
    ),
    dizzy: n(
      "“Everything is spinning,” says Ray. “I hit my head.”",
      c("Call 911 and stay with him", "help", "They ask where you are. You read the sign to them."),
      c("Tell him to stay still, and get help", "help", "A woman with a dog calls 911. You put your coat over Ray.")
    ),
    asks: n(
      "“My wrist hurts, but I can move it,” says Ray. “I want to try to get up.”",
      c("Bring him something strong to hold", "up", "He holds on to the bench. He gets up on his own."),
      c("“Do you want my arm, or the bench?”", "up", "“Your arm,” he says. You stand still like a wall."),
      c("“Let’s wait for the park worker”", "worker", "“Good idea,” says Ray.")
    ),
    worker: n(
      "“Can you move your fingers?” she asks. Ray can.",
      c("Walk with Ray to the clinic", "clinic", "It’s two blocks. You carry his bag."),
      c("Call his sister for him", "sister", "Ray says her number. You type it.")
    ),
    up: n(
      "Ray is on his feet. He holds his wrist.",
      c("“Do you want to go to the clinic?”", "clinic", "“Maybe I should,” says Ray."),
      c("“Do you want to go home?”", "home", "“Yes. Walk with me,” says Ray.")
    ),
    help: end("The ambulance comes fast. You did the right things: he stayed still, and you stayed there."),
    clinic: end("It’s a sprain. “Thanks for asking me first,” says Ray."),
    sister: end("His sister comes with the car. She thanks you, and so does Ray."),
    home: end("You call him that evening. His wrist is fat and blue, and he’s going to the clinic tomorrow.")
  });

  add("helping", "hp-new", "The new person at work", "store", ["Sofia", "Walt"], "Work · It’s Sofia’s first day.", {
    start: n(
      "“Can you show Sofia around?” asks Walt. You know this store well.",
      c("“Yes. Where do you want to start?”", "start2", "“The bathroom,” says Sofia. You both laugh."),
      c("“I’ve never done that before”", "how", "“Show her what you wish you had known,” says Walt."),
      c("“Not today. I’m having a hard day”", "notnow", "“Thanks for telling me,” says Walt. “Tomorrow, maybe?”")
    ),
    notnow: n(
      "Sofia stands alone at lunch.",
      c("Wave her over", "lunch", "“Is this seat free?” she asks."),
      c("Tell Walt I can do it tomorrow", "how", "“Great,” says Walt.")
    ),
    how: n(
      "What did you need on your first day?",
      c("Someone to show me, not tell me", "start2", "You do it that way."),
      c("A picture of where things are", "map", "You draw one on the back of a receipt.")
    ),
    start2: n(
      "You show her the price machine. She gets it wrong three times.",
      c("Show her again, slowly", "right", "This time, she gets it.", ["upset", "“I’m so stupid,” says Sofia."]),
      c("Do it for her", "did", "It’s done. She still doesn’t know how."),
      c("“I did that, too. Try again”", "right", "She laughs. It works.")
    ),
    upset: n(
      "Her eyes are wet.",
      c("“It took me a week”", "right", "“Really?” she says. She tries again."),
      c("“Do you want a break?”", "lunch", "You sit down in the back for five minutes.")
    ),
    did: n(
      "An hour later, she has to ask you again.",
      c("“You do it. I’ll watch”", "right", "She does it on her own."),
      c("Write the steps on a card", "map", "Three steps, three small pictures.")
    ),
    lunch: n(
      "You eat together. “Were you nervous, too?” she asks.",
      c("“Very”", "friends", "“Good. Then it’s not only me,” she says."),
      c("“A bit. It gets better”", "friends", "She looks happier.")
    ),
    right: end("At four, Sofia shows a customer how it works. You taught her that."),
    map: end("Sofia keeps it in her pocket. A week later, Walt asks for ten copies."),
    friends: end("You save her a seat the next day. Someone did that for you once.")
  });

  add("helping", "hp-sick", "My neighbor is sick", "hallway", ["Lena"], "Lena’s door · She has a bad cold.", {
    start: n(
      "“I feel awful,” says Lena through the door. “Could you go to the store for me?”",
      c("“Yes. What do you need?”", "list", "“Soup, tissues and tea,” she says. She pushes money under the door.", [
        "biglist",
        "She reads you a list. It has 22 things on it."
      ]),
      c("“I can’t today. I can call someone”", "call", "“My brother, maybe,” says Lena."),
      c("“I can go tomorrow”", "tomorrow", "“I have crackers for tonight,” she says.")
    ),
    biglist: n(
      "Twenty-two things are too much to carry.",
      c("“Which three do you need today?”", "list", "“Soup, tissues and tea.”"),
      c("“Let’s order the rest online”", "list", "“Good idea,” says Lena.")
    ),
    list: at(
      "store",
      "",
      n(
        "You find the soup and the tissues. There are nine kinds of tea.",
        c("Call Lena and ask", "bring", "“The one with the lemon on it,” she says."),
        c("Pick one that looks nice", "bring", "You hope she likes it."),
        c("Get cold medicine, too", "medicine", "There are so many boxes.")
      )
    ),
    medicine: n(
      "You don’t know what Lena takes already.",
      c("Ask Lena before I buy it", "bring", "“No, thank you. My doctor told me which one,” she says."),
      c("Leave the medicine and get the tea", "bring", "Medicine is for her to choose.")
    ),
    bring: at(
      "hallway",
      "",
      n(
        "“Come in!” says Lena. She coughs.",
        c("Leave the bag at the door", "door", "“You’re smart,” she says. “Don’t catch it.”"),
        c("Put on a mask and make the tea", "tea", "She sits under two blankets."),
        c("Give her the change and the receipt", "door", "“You keep the quarter,” she says.")
      )
    ),
    call: n(
      "Her brother can come at five.",
      c("Tell Lena", "brother", "“Thank you for calling him,” she says."),
      c("Bring her my own tea until then", "tea", "You put it in front of the door and knock.")
    ),
    tomorrow: n(
      "The next day, Lena’s voice is a bit better.",
      c("Go to the store with her list", "list", "Soup, tissues and tea."),
      c("Ask how she’s doing first", "call", "“My brother could come, too,” she says.")
    ),
    door: end("You washed your hands and went home. A week later, there’s a cake at your door."),
    tea: end("She falls asleep. You close the door quietly."),
    brother: end("You couldn’t go, and you still helped.")
  });

  add("helping", "hp-secret", "“Please don’t tell anyone”", "cafe", ["Nia"], "Corner table · Nia is crying.", {
    start: n(
      "“I have to tell you something,” says Nia. “You can’t tell anyone.”",
      c("“I can listen. I can’t promise that”", "tells", "She thinks for a long time. Then she talks."),
      c("“I promise”", "tells2", "“Someone who helps me at home hits me,” she says."),
      c("“Do you want to go somewhere quiet?”", "tells", "You sit outside, behind the café.")
    ),
    tells: n(
      "“Someone who helps me at home hits me,” says Nia.",
      c("“I believe you. It’s not your fault”", "next", "She holds your hand very hard."),
      c("“Are you safe right now?”", "next", "“Right now, yes. Not tonight,” she says.", ["now", "“No,” she says. “He’s waiting outside.”"])
    ),
    tells2: n(
      "You promised. But this is too big to keep.",
      c("“I was wrong to promise. We need help”", "next", "She cries. Then she nods."),
      c("“I believe you”", "next", "“Really?” she says.")
    ),
    now: n(
      "She’s in danger now.",
      c("Call 911", "police", "You tell them where you are. Mei locks the front door."),
      c("Tell Mei, and stay inside", "police", "Mei calls. You sit with Nia in the back.")
    ),
    next: n(
      "“If I tell, he’ll be angry,” says Nia.",
      c("“We can call together, right now”", "call", "There’s a number just for this in every state."),
      c("“Who do you trust?”", "trust", "“My sister,” she says. You call her."),
      c("“I’ll tell someone if you can’t”", "tell", "She looks at you. “Okay. You do it.”")
    ),
    call: end("The person on the phone is kind. Someone comes to talk with Nia the same day. She doesn’t go home tonight."),
    trust: end("Her sister comes in twenty minutes. They make the call together."),
    tell: end("You tell Dana what Nia said, in Nia’s words. Dana reports it that day. Telling was right."),
    police: end("They come fast. Nia is safe. Some secrets are too heavy to keep.")
  });

  add("helping", "hp-toomuch", "I said yes too many times", "home", ["Omar"], "Sunday · Your phone rings again.", {
    start: n(
      "You helped Omar move, fixed his TV and fed his fish. “Can you come over?” he asks. You’re so tired.",
      c("“Not today. I need to rest”", "ok", "“Oh. Okay,” says Omar.", ["please", "“Please! It’s only an hour!” says Omar."]),
      c("“Okay”", "went", "You put on your shoes. You feel angry."),
      c("Don’t pick up", "missed", "He calls four more times.")
    ),
    please: n(
      "He sounds stressed.",
      c("“I can’t. I can help on Wednesday”", "ok", "“Wednesday is good, too,” he says."),
      c("“No. I’m sorry”", "ok", "It’s quiet for a second. “Okay,” he says."),
      c("“Fine”", "went", "You put on your shoes.")
    ),
    went: n(
      "You build his shelf. You drop a screw and shout.",
      c("“I’m too tired. I should have said no”", "ok", "“Oh. You could have told me,” says Omar."),
      c("Finish it and go home", "crash", "You sleep for eleven hours.")
    ),
    missed: n(
      "You feel bad about it.",
      c("Text him: “Resting today. Talk tomorrow?”", "ok", "“Sure! Sorry I called so much,” he writes."),
      c("Turn my phone off", "crash", "It’s quiet at last.")
    ),
    ok: n(
      "You like helping. You also need time for yourself.",
      c("One day a week for helping", "day", "You pick Wednesday."),
      c("Ask Omar for help, too", "both", "“Me? Sure!” says Omar. He sounds happy."),
      c("Ask who else could help him", "others", "“Drew is good with tools,” you say.")
    ),
    crash: end("You needed that. You can say no before you’re this tired."),
    day: end("On Wednesdays, you’re glad to help. On Sundays, you rest."),
    both: end("Omar cooks for you on Friday. It goes both ways now."),
    others: end("Drew comes over with a big toolbox. It doesn’t all have to be you.")
  });

  add("helping", "hp-cat", "Taking care of her cat", "home", ["Casey"], "Casey’s place · She is away for five days.", {
    start: n(
      "Casey gave you her key. Food in the morning, and clean water. Today is day two.",
      c("Follow her list", "day2", "The cat eats. She looks at you like you’re late."),
      c("Give extra food. She looks hungry", "sickcat", "She eats it all. She always looks hungry.", [
        "day2",
        "She sniffs it and walks away."
      ])
    ),
    sickcat: n(
      "Later, there’s a mess on the rug.",
      c("Clean it up and text Casey", "day2", "“That happens. One cup only!” she writes."),
      c("Clean it up and say nothing", "day2", "The rug has a spot now.")
    ),
    day2: at(
      "kitchen",
      "Day four",
      n(
        "You wake up at noon. You didn’t go yesterday. You forgot.",
        c("Go there right away", "fine", "The water bowl is empty. The cat is fine, and very loud."),
        c("Call Casey first", "called", "“Go now, please!” she says. “Then call me back.”")
      )
    ),
    called: at(
      "home",
      "",
      n(
        "The cat is okay. You fill both bowls.",
        c("Send Casey a picture", "truth", "“Phew,” she writes. “Thanks for telling me.”"),
        c("Set an alarm for tomorrow", "alarm", "It says CAT in big letters.")
      )
    ),
    fine: at(
      "home",
      "",
      n(
        "She drinks for a long time. What do you tell Casey?",
        c("“I missed a day. She’s okay”", "truth", "“Thanks for telling me,” she writes. “Can you set an alarm?”"),
        c("“All good!”", "lie", "She sends a heart. You don’t feel good about it."),
        c("Ask a neighbor to help me remember", "alarm", "“I’ll knock at nine,” says Gus.")
      )
    ),
    truth: end("Casey comes home on Sunday. She asks you to do it again in May."),
    alarm: end("You go on time every day after that. The cat sits on your lap once."),
    lie: end("Nothing bad happened this time. Next time, she would want to know.")
  });

  add("helping", "hp-lost", "Someone asks me the way", "street", ["Player"], "Main Street · A man with a map.", {
    start: n(
      "“Excuse me. Where is the library?” asks a man. You know that.",
      c("“Two blocks that way, on the left”", "clear", "He looks where you point.", ["nohear", "“Sorry, I don’t hear well,” he says."]),
      c("Show him on the map", "clear", "You put your finger on it."),
      c("Shake my head and keep walking", "walk", "He asks someone else. You don’t have to stop.")
    ),
    nohear: n(
      "He points to his ear.",
      c("Show him on the map", "clear", "“Ah! Thank you,” he says."),
      c("Type it on my phone, big", "clear", "He reads it and smiles.")
    ),
    clear: n(
      "“Could you walk there with me?” he asks.",
      c("“It’s easy to find. Good luck!”", "bye", "“You’re right. Thanks!” he says."),
      c("“I’m going that way, too”", "along", "You walk on the busy side of the street."),
      c("“Ask in that store. They’ll help”", "bye", "He goes in.")
    ),
    along: n(
      "Now he says, “My car is behind that house. I can give you a ride.”",
      c("“No, thanks”", "safe", "You stay where there are people."),
      c("Go into the bakery", "safe", "You wait until he’s gone. The bakery smells good.")
    ),
    walk: n(
      "You think about it at the corner.",
      c("I didn’t feel like it, and that’s fine", "own", "You go on with your day."),
      c("Next time, I could point", "own", "Pointing is quick. You don’t have to talk.")
    ),
    bye: end("You helped a stranger, and you stayed where you were."),
    safe: end("You can be kind and still say no. You don’t go anywhere with someone you don’t know."),
    own: end("Nobody has to help every time.")
  });

  add(
    "helping",
    "hp-seizure",
    "My friend has a seizure",
    "centerhall",
    ["Andre"],
    "Game night · Andre has epilepsy. He told you about it.",
    {
      start: n(
        "Andre falls off his chair. His arms and legs shake. People jump up.",
        c("Look at the clock, and stay with him", "time", "It’s 7:12. You say it out loud."),
        c("“Give him space! Move the chairs!”", "time", "People move the table and the chairs away."),
        c("Hold his arms so he stops", "hold", "“Don’t hold him,” says Lena. “It can hurt him.”")
      ),
      hold: n(
        "You let go. He still shakes.",
        c("Move things away from him", "time", "Now he can’t hit anything."),
        c("Look at the clock", "time", "It’s 7:12.")
      ),
      time: n(
        "Someone says, “Put a spoon in his mouth!”",
        c("“No! Nothing in his mouth”", "side", "You put your folded jacket under his head.", [
          "crowd",
          "“Are you sure?” They crowd around him."
        ]),
        c("Turn him gently on his side", "side", "Lena helps you. That way, Andre can breathe better.")
      ),
      crowd: n(
        "Eight people talk at the same time.",
        c("“Please step back. I know what to do”", "side", "They step back. You turn him on his side."),
        c("Ask Lena to keep them away", "side", "Lena opens her arms wide. “Back up, please!”")
      ),
      side: n(
        "It’s 7:15. The shaking slows down and stops. He’s confused.",
        c("Stay, and talk to him quietly", "after", "“You’re at game night. You’re okay,” you say.", [
          "long",
          "It starts again. It’s 7:17 now."
        ]),
        c("Give him water right away", "wait", "“Wait until he’s all the way awake,” says Lena.")
      ),
      wait: n(
        "You put the water down.",
        c("Sit with him until he can talk", "after", "“What happened?” he asks after a while."),
        c("Ask the others to give him quiet", "after", "They go to the next room.")
      ),
      long: n(
        "It’s a second one. This is the time to get help.",
        c("Call 911", "called", "You tell them the times: 7:12 and 7:17."),
        c("“Lena, call 911!”", "called", "Lena calls. You stay with Andre.")
      ),
      after: n(
        "“Did it take long?” asks Andre. He’s very tired.",
        c("“Three minutes. I looked at the clock”", "home", "“That’s normal for me,” he says."),
        c("“Who should I call for you?”", "sister", "“My sister,” he says. “She’s in my phone.”"),
        c("“You can rest. I’ll stay here”", "rest", "He closes his eyes.")
      ),
      home: end("He rests on the couch. Later, a friend takes him home. You did what the CDC says: stay, keep him safe, look at the time."),
      rest: end("You sit next to him until he’s all the way awake. That’s part of the first aid, too."),
      sister: end("She comes to get him. “You did everything right,” she says."),
      called: end("The ambulance comes. A second seizure, or one longer than five minutes, needs 911. You knew that.")
    }
  );

  add("mystaff", "st-leaving", "My favorite staff person is leaving", "home", ["Dana"], "At home · Dana has something to tell you.", {
    start: n(
      "“I found a new job,” says Dana. “My last day is Friday.” She has helped you for four years.",
      c("“Did I do something wrong?”", "why", "“No! Not at all,” says Dana. “It’s closer to my home.”"),
      c("Cry", "feel", "Dana gives you a tissue. Her eyes are wet, too."),
      c("Say nothing and go to my room", "room", "You close the door.", ["why", "Dana waits. “I’m here when you want to talk,” she says."])
    ),
    room: n(
      "You’re sad and angry.",
      c("Come out and ask her why", "why", "“It’s closer to my home,” she says. “It’s not because of you.”"),
      c("Stay in my room today", "friday", "Dana puts a note under your door: “I’ll miss you.”")
    ),
    why: n(
      "It isn’t about you. It still hurts.",
      c("“I’m going to miss you”", "feel", "“I’ll miss you, too,” says Dana."),
      c("“I’m angry”", "feel", "“You can be,” says Dana."),
      c("“Who will help me now?”", "nextp", "“You get to say what you want in the next person,” she says.")
    ),
    feel: n(
      "“What do you want to do with our last week?” asks Dana.",
      c("Go to our café one more time", "cafe", "You order what you always order."),
      c("Write down what works for me", "nextp", "“That’s a great idea,” says Dana."),
      c("Nothing special", "friday", "“Okay,” says Dana. “A normal week.”")
    ),
    nextp: n(
      "You make a page for the next person. What goes first?",
      c("How I like my mornings", "page", "Coffee first. No talking until eight."),
      c("What makes me upset, and what helps", "page", "Dana knows it all. She wants you to say it.")
    ),
    friday: at(
      "home",
      "Friday",
      n(
        "It’s Dana’s last day.",
        c("Say goodbye", "bye", "You shake hands. Then you hug."),
        c("Give her a card", "bye", "She reads it twice."),
        c("Stay away. It’s too hard", "hard", "She leaves a card on the table for you.")
      ),
      ["Dana"]
    ),
    cafe: end("You take a picture together. It’s on your fridge now."),
    page: end("Drew reads your page on Monday. He makes coffee and says nothing. It’s a good start."),
    bye: end("You’re sad on Saturday. That’s what missing someone feels like."),
    hard: end("You read the card a week later. You can write back if you want to.")
  });

  add("mystaff", "st-new", "Someone new is at my door", "hallway", ["Drew"], "9 AM · You’re waiting for Dana.", {
    start: n(
      "It isn’t Dana. “Hi, I’m Drew. I’m helping you today,” says the man.",
      c("“Can I see your ID?”", "id", "He holds up a card with his picture. “Good question,” he says.", [
        "noid",
        "“I left it in the car,” he says."
      ]),
      c("“Wait. I’ll call the office”", "office", "“Sure. I’ll stand here,” says Drew."),
      c("Let him in", "in", "He walks in and puts his bag on your chair.")
    ),
    noid: n(
      "He smiles. You still don’t know who he is.",
      c("“Please get it. I’ll wait”", "id", "He comes back with it."),
      c("Close the door and call the office", "office", "The door is locked. You’re safe inside.")
    ),
    office: n(
      "“Yes, that’s Drew,” they say. “Sorry! Someone should have told you.”",
      c("“Please tell me the day before”", "id", "“We’ll text you from now on,” they say."),
      c("“I’d rather have someone I know”", "someone", "“Kwame could come at eleven,” they say.")
    ),
    in: n(
      "You feel strange. You don’t know him.",
      c("“Can I see your ID, please?”", "id", "“Of course. Sorry,” he says."),
      c("Call the office while he waits", "office", "You go to the kitchen with your phone.")
    ),
    id: n(
      "It’s really Drew, from your agency. “What should I know?” he asks.",
      c("Give him my page", "page", "He sits down and reads all of it."),
      c("“Take off your shoes. Ask before you touch my things”", "rules", "His shoes are off already."),
      c("“Watch first. I’ll show you”", "show", "He follows you to the kitchen.")
    ),
    page: end("“You like your eggs hard,” he says. He asks two more questions. It’s okay."),
    rules: end("He asks about everything today. You’d let him come back."),
    show: end("You show him how you do your morning. You’re the one who knows."),
    someone: end("You wait for Kwame. You can meet Drew another day, with someone you know there.")
  });

  add("mystaff", "st-noshow", "Nobody came this morning", "home", ["Player"], "8:40 · Someone should have been here at eight.", {
    start: n(
      "You need help to get out of bed. It’s forty minutes late.",
      c("Call the office", "office", "It rings for a long time.", ["voice", "It’s a recording. “We open at nine.”"]),
      c("Call the backup number on my plan", "backup", "“I’m so sorry,” says a woman. “I’ll find someone.”"),
      c("Wait a bit more", "wait", "You look at the ceiling. It’s nine now.")
    ),
    voice: n(
      "They’re closed. You can’t wait that long.",
      c("Call the backup number", "backup", "Someone picks up right away."),
      c("Call my neighbor Gus", "gus", "“I’m on my way,” says Gus.")
    ),
    wait: n(
      "You need the bathroom now.",
      c("Call the backup number", "backup", "“Someone will be there in twenty minutes.”"),
      c("Call my neighbor Gus", "gus", "“I’m on my way,” says Gus. He has your key.")
    ),
    office: n(
      "“He called in sick,” they say. “Nobody told you?”",
      c("“No. I need someone now”", "backup", "“You’re right. Someone is coming,” they say."),
      c("“This can’t happen again”", "plan", "“Let’s fix that today,” they say.")
    ),
    gus: n(
      "Gus helps you with what you ask for. “Does this happen a lot?” he asks.",
      c("“It’s the third time”", "report", "“You should tell someone,” says Gus."),
      c("“It’s the first time”", "plan", "“Good. Still, tell them,” says Gus.")
    ),
    backup: n(
      "Kwame comes at 9:15. You’re up and dressed at ten.",
      c("Ask for a better backup plan", "plan", "You write three names on it."),
      c("Write down the date and time", "report", "You write: “Nobody came until 9:15.”"),
      c("Have breakfast first", "breakfast", "You’re hungry and angry. Food helps with one of them.")
    ),
    breakfast: end("You call the office after breakfast. You tell them how the morning felt."),
    plan: end("Your plan has three names and numbers now. If someone is ten minutes late, you call."),
    report: end("You send it to your service coordinator. Being left without help isn’t small, and it isn’t your fault.")
  });

  add("mystaff", "st-other", "I want someone else to help me", "office", ["Taylor"], "Agency office · You asked for this talk.", {
    start: n(
      "“What’s going on?” asks Taylor. She decides who works with whom.",
      c("“I don’t want Drew to help me shower”", "why", "“Okay. Thank you for telling me,” says Taylor.", [
        "push",
        "“But Drew is so nice!” says Taylor."
      ]),
      c("“It’s hard to say”", "easier", "“Take your time,” says Taylor. “You can write it, too.”"),
      c("Show her my note", "why", "She reads it slowly.")
    ),
    push: n(
      "He is nice. That’s not the point.",
      c("“It’s my body. I decide”", "why", "“You’re right,” says Taylor. “I’m sorry.”"),
      c("“I want my coordinator here”", "coord", "“That’s your right,” says Taylor. She calls her.")
    ),
    easier: n(
      "She gives you paper and a pen.",
      c("Write: “I want a woman to help me shower”", "why", "“That’s clear,” says Taylor."),
      c("Write: “I want a man to help me shower”", "why", "“That’s clear,” says Taylor."),
      c("Point to Drew’s name, then to “No”", "why", "“Got it. Not Drew,” says Taylor.")
    ),
    why: n(
      "“Did something happen? You don’t have to tell me,” says Taylor.",
      c("“No. I just don’t feel comfortable”", "change", "“That’s enough of a reason,” says Taylor."),
      c("“Yes. Something happened”", "happened", "Taylor puts her pen down. “I believe you. Let’s get you help.”")
    ),
    coord: n(
      "Your coordinator is on the phone. “What do you want?” she asks.",
      c("“Someone else in the shower”", "change", "“That should be easy to do,” she says."),
      c("“Someone else for everything”", "all", "“We’ll look for someone together,” she says.")
    ),
    change: n(
      "“I can change it next week,” says Taylor. “What about until then?”",
      c("“Kwame can do it”", "swap", "Taylor writes it on the board."),
      c("“I’ll wash at the sink”", "sink", "“Only if you want to,” says Taylor.")
    ),
    swap: end("Drew still comes on Fridays to cook. For the shower, it’s someone you picked."),
    sink: end("On Monday, someone new comes. You tell her how you like it."),
    all: end("You meet two people next week. You get to ask them questions."),
    happened: end("She calls the people who have to know, today. Drew won’t come to your home. It’s not your fault.")
  });

  add("mystaff", "st-phone", "She’s on her phone again", "park", ["Casey"], "In the park · Casey is here to support you.", {
    start: n(
      "You talk about the ducks. Casey looks at her phone. “Mm-hm,” she says.",
      c("“Casey? I’m talking to you”", "looks", "She looks up. “Sorry. What did you say?”", [
        "mm",
        "“Mm-hm,” she says. She keeps on typing."
      ]),
      c("Walk to the ducks on my own", "ducks", "She doesn’t see you go."),
      c("Say nothing", "home", "It’s a quiet walk. You could have gone alone.")
    ),
    mm: n(
      "She didn’t hear you.",
      c("Stand in front of her", "looks", "“Oh!” She puts the phone down."),
      c("Walk to the ducks on my own", "ducks", "She looks up a minute later. “Wait for me!”")
    ),
    ducks: n(
      "Casey runs after you. “You can’t just walk off!”",
      c("“You weren’t here, either”", "looks", "She goes red. “That’s true,” she says."),
      c("“I told you. You didn’t hear me”", "looks", "She looks at her phone, then at you.")
    ),
    looks: n(
      "“I’m sorry,” she says. “My son is sick. I’m waiting for a call.”",
      c("“Oh. Is he okay?”", "agree", "“It’s a fever,” she says. “Thanks for asking.”"),
      c("“Then tell me. Don’t just type”", "agree", "“You’re right,” she says. “I should have said so.”"),
      c("“It’s like this every week”", "every", "She doesn’t say anything for a while.")
    ),
    every: n(
      "This isn’t only about today.",
      c("Ask for phone-free walks", "agree", "“Phone in the bag. Only calls from my son,” she says."),
      c("Tell her boss", "boss", "“Thank you. I’ll talk with her,” says Taylor."),
      c("“I’d like to go with Kwame on Tuesdays”", "swap", "Casey nods. “I’ll tell the office,” she says.")
    ),
    home: n(
      "At home, it still bothers you.",
      c("Tell Casey tomorrow", "looks", "“I didn’t notice,” she says."),
      c("Tell her boss", "boss", "“You did right to tell me,” says Taylor.")
    ),
    swap: end("Kwame knows the names of all the ducks. Casey still helps you with your mail."),
    agree: end("The phone stays in her bag. You count fourteen ducks together."),
    boss: end("Next week, it’s better. This is your time, and it’s her job to be there for it.")
  });

  add("mystaff", "st-friends", "Are we friends?", "home", ["Kwame"], "Your birthday is on Saturday.", {
    start: n(
      "“Come to my party!” you say. Kwame helps you every week. You like him a lot.",
      c("Give him an invitation", "says", "“Thank you!” he says. Then he looks serious."),
      c("“You’re my best friend”", "says", "He smiles. Then he sits down with you.", ["quiet", "Kwame is quiet for a moment."]),
      c("Send him a friend request online", "says", "“I saw it,” he says. “Let me explain something.”")
    ),
    quiet: n(
      "He’s thinking about how to say it.",
      c("“Did I say something wrong?”", "says", "“No. You said something nice,” says Kwame."),
      c("Wait", "says", "“Okay. It’s like this,” says Kwame.")
    ),
    says: n(
      "“I like you, too,” says Kwame. “But being here is my job. I can’t come as a friend.”",
      c("“That makes me sad”", "sad", "“I get that,” says Kwame."),
      c("“Then what are we?”", "what", "“I’m on your side. And I get paid for it. Both are true.”"),
      c("“That’s a stupid rule”", "what", "“Sometimes it feels like it,” says Kwame. “It keeps things fair.”")
    ),
    sad: n(
      "You wanted him there.",
      c("“Can you help me plan it?”", "plan", "“I’d love to,” says Kwame."),
      c("“I want to be alone now”", "alone", "“Okay. I’ll be in the kitchen,” he says.")
    ),
    what: n(
      "You think about it.",
      c("“Who are my friends, then?”", "friends", "You count on your fingers: Rosa, Omar, Lena."),
      c("“Can you help me plan it?”", "plan", "“Yes! How many people?” asks Kwame.")
    ),
    plan: end("Six people come on Saturday. On Monday, Kwame wants to hear all about it."),
    friends: end("You invite all three. They don’t get paid to come. They come because they like you."),
    alone: end("You’re sad for an hour. Then you call Rosa. She’s coming, and she’s bringing cake.")
  });

  add("mystaff", "st-money", "“Can you lend me twenty?”", "home", ["Drew"], "Kitchen · Drew works for you today.", {
    start: n(
      "“I’m a bit short this week,” says Drew. “Can you lend me twenty dollars?”",
      c("“No. Staff can’t borrow from me”", "no", "“Right. Sorry. Forget it,” he says.", [
        "push",
        "“Come on. I’ll pay you back Friday,” he says."
      ]),
      c("“I have to think about it”", "think", "“Sure. Just don’t tell anyone,” says Drew."),
      c("Give it to him", "gave", "“You’re the best,” he says. “It’s our secret.”")
    ),
    push: n(
      "You feel bad. He’s nice to you.",
      c("“No”", "no", "He shrugs. “Okay, okay.”"),
      c("“I’ll ask Taylor if that’s allowed”", "taylor", "“No, no. Don’t ask her!” he says."),
      c("Give it to him", "gave", "He puts it in his pocket.")
    ),
    think: n(
      "“Don’t tell anyone.” That sounds wrong.",
      c("Tell someone I trust", "taylor", "“He’s not allowed to ask you that,” says Rosa."),
      c("Tell him no", "no", "“Fine,” says Drew.")
    ),
    gave: n(
      "On Friday, he doesn’t have it. “Next week,” he says.",
      c("Tell his boss", "taylor", "“Thank you for telling me,” says Taylor."),
      c("Wait one more week", "more", "Next week, he asks for forty.")
    ),
    more: n(
      "Now it’s forty dollars.",
      c("“No. I want my twenty back”", "taylor", "He gets angry. You call Taylor."),
      c("Call Taylor", "taylor", "“I’m coming over today,” she says.")
    ),
    no: n(
      "He doesn’t talk much for the rest of the day.",
      c("Tell Taylor about it", "taylor", "“You did nothing wrong,” she says."),
      c("Write it down with the date", "wrote", "You put the paper in your drawer.")
    ),
    taylor: n(
      "“Staff can’t borrow from people they support,” says Taylor. “What do you want to happen?”",
      c("“I don’t want him here any more”", "gone", "“Then he won’t come back,” says Taylor."),
      c("“I want my money, and a promise”", "paid", "“You’ll get both, in writing,” says Taylor."),
      c("“I want to know my rights”", "rights", "She goes through the paper with you.")
    ),
    gone: end("Someone else comes on Monday. If money went missing, Taylor has to report it."),
    paid: end("You get your money back. The rule is there for you."),
    rights: end("Your money is yours. Nobody who works for you may borrow it, hold it back or keep it secret."),
    wrote: end("If he asks again, you have it on paper. You can tell someone at any time.")
  });

  add("mystaff", "st-plan", "What’s in my plan?", "office", ["Taylor"], "Office · A thick folder with your name on it.", {
    start: n(
      "“That’s your support plan,” says Taylor. You’ve never read it.",
      c("“Can I have a copy?”", "copy", "“Of course. It’s yours,” says Taylor.", ["long", "She prints it. It has 31 pages."]),
      c("“What does it say about me?”", "read", "She opens it to page one."),
      c("“Is there an easy version?”", "easy", "“There should be. Let’s make one,” says Taylor.")
    ),
    long: n(
      "Thirty-one pages with long words.",
      c("“Let’s read one page a day”", "read", "You start with the page about mornings."),
      c("“I need this in plain words”", "easy", "“That’s fair,” says Taylor.")
    ),
    copy: n(
      "You take it home. On page four it says, “Refuses to cook.”",
      c("“That isn’t true. I don’t like onions”", "wrong", "“Then it has to change,” says Taylor."),
      c("Mark the words I don’t like", "wrong", "You use a yellow pen. There are nine.")
    ),
    read: n(
      "“Goal: Will be on time for day program,” reads Taylor.",
      c("“That’s not my goal”", "goal", "“What is?” asks Taylor. She turns to a clean page."),
      c("“Who wrote that?”", "wrong", "“Someone before me,” says Taylor. “Without you, it looks like.”")
    ),
    easy: n(
      "You make it together: one page, with pictures.",
      c("Put my goals on top", "goal", "“Tell me,” says Taylor. She holds the pen."),
      c("Put what I’m good at on top", "good", "It takes a while. Then you can’t stop.")
    ),
    wrong: n(
      "“How should it read?” asks Taylor.",
      c("“Likes to cook. Doesn’t want onions”", "fixed", "She types it while you watch."),
      c("“Ask me before you write about me”", "asks", "She puts that on page one.")
    ),
    goal: end("“Learn to swim.” It’s on the first page now. Your first lesson is on Tuesday."),
    good: end("“Knows every bus in town. Never forgets a birthday.” That’s you."),
    fixed: end("The next person who reads it will know you better."),
    asks: end("At your next meeting, you sit at the head of the table. It’s your plan.")
  });
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesSupport;
