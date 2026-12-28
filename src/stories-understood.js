/** stories-understood.js — Seven stories about being understood: saying it again, showing it, asking for time, and stopping a talk
 * (roadmap items 248–252, 254, 256 and 258). Same shape as job-community.js. Speaking, pointing, typing and a talk board all count. */
const storiesUnderstood = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, time, with: who });
  const end = text => ({ text, end: true });
  const groups = [["understood", "Being understood", "When a message gets lost: say it again, show it, type it, or take your time."]];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "understood", title, setting, cast, card, start: "start", nodes });

  add("um-again", "They didn’t hear me", "cafe", ["Mei"], "Café counter · It’s loud in here.", {
    start: n(
      "You ask for a tea. “Coffee?” says Mei.",
      c("Say it again: “Tea, please”", "size", "“Tea! Sorry, it’s loud,” says Mei.", [
        "still",
        "“Sorry, what?” says Mei. She leans closer."
      ]),
      c("Point to the tea on the menu", "size", "Mei looks where you point. “Tea. Got it.”"),
      c("Say “Okay” and take the coffee", "coffee", "Mei gives you a coffee. You don’t drink coffee.")
    ),
    still: n(
      "There is a line behind you. Your voice is tired.",
      c("Show the word on my phone", "size", "“Oh, tea!” says Mei. “Thanks for showing me.”"),
      c("Move closer and say one word: “Tea”", "size", "One word is easier to hear. Mei nods."),
      c("Leave without a drink", "left", "You walk out. You are still thirsty.")
    ),
    size: n(
      "“Hot or iced?” asks Mei.",
      c("Say or show “Hot”", "hot", "Mei writes it on a cup.", ["iced", "Mei nods and makes the drink. It has ice in it."]),
      c("Ask to see both cups", "hot", "She holds them up. You point to the hot one.")
    ),
    iced: n(
      "This is an iced tea. You asked for hot.",
      c("Say or show “I asked for hot”", "swap", "“My mistake,” says Mei. “One minute.”"),
      c("Drink the iced tea", "fine", "It’s good, too. It’s a warm day.")
    ),
    coffee: n(
      "You have a coffee that you didn’t want.",
      c("Go back and point to the tea", "swap", "“Oh! You wanted tea,” says Mei."),
      c("Give it to a friend", "gave", "Your friend is happy. You still have no drink.")
    ),
    hot: end("You got the tea you asked for. There was more than one way to say it."),
    swap: end("Mei makes a new one for free. A mix-up gets fixed when someone says so."),
    fine: end("You chose not to fix it this time. That’s okay, too."),
    left: end("You can try again another day. A picture or a card can speak for you."),
    gave: end("Next time, you can show what you want before you pay.")
  });

  add("um-direct", "They ask the wrong person", "pharmacy", ["Priya", "Rosa"], "Pharmacy desk · Rosa came with you today.", {
    start: n(
      "Priya looks at Rosa, not at you. “What are we picking up today?” she asks.",
      c("Say or show “I can answer”", "answer", "Rosa steps back. Priya turns to you.", [
        "again",
        "Priya smiles at you. Then she asks Rosa again."
      ]),
      c("Look at Rosa and wait", "answer", "“It isn’t my medicine,” says Rosa. “Please ask my friend.”"),
      c("Let Rosa answer this time", "quick", "Rosa tells her. It’s over in a minute.")
    ),
    again: n(
      "Priya still isn’t looking at you.",
      c("Put my card on the desk: “Please talk to me”", "answer", "Priya reads it. “I’m sorry. What can I do for you?”"),
      c("Ask Rosa to tell her", "answer", "“Please ask my friend,” says Rosa. “I’m only here for company.”"),
      c("Say nothing", "quick", "Rosa answers. You get your medicine.")
    ),
    answer: n(
      "“Do you have any questions about it?” asks Priya.",
      c("Take my time and ask one", "asked", "It takes you a minute. Priya waits.", [
        "rush",
        "You start. Priya looks at the line behind you."
      ]),
      c("Say or show “No, thank you”", "done", "“Okay. You can call me any time.”")
    ),
    rush: n(
      "Three people are waiting. You aren’t finished.",
      c("Say or show “I’m still talking”", "asked", "“Of course. Go ahead,” says Priya."),
      c("Ask for a quiet place to talk", "quiet", "Priya opens the small room next to the desk."),
      c("Stop, and call later", "later", "You call in the afternoon. Nobody is waiting then.")
    ),
    quick: n(
      "You leave with the right medicine. You didn’t get to talk.",
      c("Tell Rosa “Next time, I want to answer”", "plan", "“Got it,” says Rosa. “I’ll stand behind you.”"),
      c("Say it was fine today", "fine", "Some days you don’t feel like talking.")
    ),
    asked: end("You asked your question, and you got an answer. It was your visit."),
    done: end("You did it yourself, from start to finish."),
    quiet: end("You ask three things in the quiet room. Nobody is in a hurry."),
    later: end("You got your answer on the phone. You picked a better time."),
    plan: end("You and Rosa have a plan. Next month, Priya talks to you first."),
    fine: end("You can talk, or let someone help. You pick each time.")
  });

  add("um-fast", "Too fast for me", "clinic", ["Dana"], "Clinic · You hurt your foot. Dana says what to do at home.", {
    start: n(
      "Dana talks fast. “Rest it, ice it, keep it up high, and come back Thursday at nine, okay?”",
      c("Say or show “Slower, please”", "slow", "Dana takes a breath. “Sure. First, rest it.”", [
        "speeds",
        "Dana slows down for one sentence. Then she speeds up again."
      ]),
      c("Ask her to write it down", "paper", "Dana writes four lines on a card."),
      c("Nod and say “Okay”", "nod", "Dana smiles and leaves the room.")
    ),
    speeds: n(
      "She doesn’t notice. She talks fast all day.",
      c("Hold up my hand to stop her", "slow", "“Oh! I did it again,” says Dana. “Sorry.”"),
      c("Ask “Can you draw it?”", "paper", "Dana draws four small pictures."),
      c("Ask to record it on my phone", "record", "“Good idea,” says Dana. She says it all again.")
    ),
    slow: n(
      "You heard three of the four things.",
      c("Say them back to her", "back", "“Rest, ice, keep it up high,” you say. “And Thursday at nine,” says Dana."),
      c("Ask “What was the last one?”", "back", "“Thursday at nine,” says Dana.")
    ),
    paper: n(
      "You can read most of it. One part is messy.",
      c("Point and ask “What is this?”", "back", "“Keep it up high,” says Dana. “My writing is terrible.”"),
      c("Guess", "guess", "You put the card in your pocket.")
    ),
    nod: at(
      "home",
      "That evening",
      n(
        "You remember the ice. You don’t remember the rest.",
        c("Call the clinic and ask", "called", "“People call about this every day,” they say. They read it to you."),
        c("Ask someone I trust to call with me", "called", "You call together. You write down all four things."),
        c("Wait and see", "missed", "On Friday, the clinic calls. You missed your visit.")
      )
    ),
    guess: at(
      "home",
      "That evening",
      n(
        "You look at the messy part again. You still can’t read it.",
        c("Call and ask what it says", "called", "“Keep it up high,” they say. “On a pillow is good.”"),
        c("Leave it", "pictures", "On Thursday, your foot still hurts. Dana explains it again.")
      )
    ),
    back: end("You know all four things. Asking again is part of listening."),
    record: end("You play it at home, as many times as you want."),
    called: end("Now you know. It’s never too late to ask."),
    missed: end("They give you a new day. You ask for a reminder and a written note."),
    pictures: end("You tell Dana that pictures work best for you. She writes that in your file.")
  });

  add("um-tone", "Was that a joke?", "office", ["Casey"], "Break room · Casey talks to you a lot.", {
    start: n(
      "You drop your lunch. “Nice one!” says Casey, and laughs.",
      c("Ask “Is that a joke, or are you mad?”", "meant", "“A joke! I drop things all day,” says Casey.", [
        "shrug",
        "Casey shrugs. “What do you think?”"
      ]),
      c("Laugh, too", "laugh", "Casey gets you some paper towels."),
      c("Say “That didn’t feel nice”", "told", "Casey stops laughing.")
    ),
    shrug: n(
      "That doesn’t help. You still can’t tell.",
      c("Say “I can’t tell. Please use plain words”", "meant", "“Oh. It was only a joke. I’m sorry,” says Casey."),
      c(
        "Clean up, and ask a friend at work later",
        "friend",
        "“Casey jokes with everyone,” says Nia. “You can still say when it’s too much.”"
      ),
      c("Step outside for a bit", "outside", "You get some air. Nobody stops you.")
    ),
    meant: n(
      "Now you know what Casey meant.",
      c("Ask “Can you tell me when it’s a joke?”", "deal", "“Deal,” says Casey. “I’ll say ‘just kidding.’”"),
      c("Say “Okay” and pick up my lunch", "okay", "Casey helps you pick it up.")
    ),
    told: n(
      "“I didn’t mean it like that,” says Casey.",
      c("Say “I know. It still hurt”", "heard", "“I hear you,” says Casey. “I won’t laugh next time.”"),
      c("Ask Casey to help me clean up", "okay", "You pick up the rice together.")
    ),
    laugh: {
      ...n(
        "Casey calls you “Butterfingers.”",
        c("Laugh. I like it", "nick", "You call Casey “Crumbs.” It’s a game now."),
        c("Say “Please use my name”", "heard", "“Sure,” says Casey. “No problem.”")
      ),
      time: "The next day"
    },
    outside: n(
      "You come back. Casey has cleaned up your lunch.",
      c("Say thanks, and ask about the joke", "deal", "“It was a joke, but not a good one,” says Casey."),
      c("Say thanks", "okay", "“Any time,” says Casey.")
    ),
    deal: end("Casey says “just kidding” now. You don’t have to guess."),
    okay: end("You still aren’t sure about every joke. Lots of people aren’t."),
    heard: end("Casey didn’t want to hurt you, and it hurt. Both are true."),
    nick: end("You both like it. If you stop liking it, you can say so."),
    friend: end("You asked someone you trust. Now you have two ways to look at it.")
  });

  add("um-wait", "Give me a minute", "centerhall", ["Lena", "Omar"], "Community center · The group is picking a trip.", {
    start: n(
      "“Where do you want to go?” asks Lena. Everyone looks at you.",
      c("Say or show “I need a minute”", "think", "“Take your time,” says Lena.", [
        "skipped",
        "Lena waits a little. Then Omar starts to talk."
      ]),
      c("Say the first thing I think of", "first", "“The zoo!” you say. You aren’t sure that you want the zoo."),
      c("Say “Ask me last, please”", "last", "Lena writes your name at the end of the list.")
    ),
    skipped: n(
      "They are talking about the beach now. You have your answer.",
      c("Raise my hand", "vote", "Lena sees your hand. “Wait, everyone.” You point to the museum."),
      c("Say or show “I wasn’t finished”", "vote", "“You’re right. Sorry,” says Omar. You point to the museum."),
      c("Tell Lena after the meeting", "after", "“I’m glad you told me,” says Lena. She adds it to the list.")
    ),
    think: n(
      "You look at the pictures. It takes a while, and nobody hurries you.",
      c("Point to the museum", "vote", "Lena puts a star next to the museum."),
      c("Say “I don’t know yet”", "notyet", "“You can tell me tomorrow,” says Lena.")
    ),
    last: n(
      "Four people pick first. Two of them pick the museum.",
      c("Pick the museum, too", "vote", "“That’s three for the museum,” says Lena."),
      c("Pick what I want: a train ride", "train", "“Nobody said that yet. I like it,” says Omar.")
    ),
    first: n(
      "The group likes the zoo. You keep thinking about the museum.",
      c("Say “I changed my mind”", "vote", "“No problem. That’s why I use a pencil,” says Lena."),
      c("Go to the zoo", "zoo", "You see a red panda. It’s a good day.")
    ),
    vote: n(
      "“Museum or beach? Let’s vote,” says Lena.",
      c("Vote for the museum", "won", "You raise your hand. Five more hands go up.", [
        "lost",
        "You raise your hand. Most people pick the beach."
      ]),
      c("Say “I like both”", "both", "Lena flips a coin. It’s the beach.")
    ),
    won: end("You took your time, and the museum won."),
    lost: end("It isn’t the museum this time. You can go along, stay home, or ask again next month."),
    both: end("You like the beach, too. You pack a towel."),
    after: end("Next month’s trip is your idea. You didn’t have to say it in front of everyone."),
    notyet: end("You tell Lena the next day. A late answer is still an answer."),
    train: end("The train ride goes on the list for spring."),
    zoo: end("You had a nice day. Next time, you can ask for a minute first.")
  });

  add("um-wrong", "That’s not what I meant", "store", ["Kwame"], "Store · You use a talk board on your phone today.", {
    start: n(
      "You want help to find the rice. You tap your board. It says, “I’m hurt.”",
      c("Shake my head and tap “no”", "what", "“Oh! You’re not hurt?” says Kwame.", [
        "rush",
        "Kwame doesn’t see it. He runs to get the first aid box."
      ]),
      c("Tap “help” and point to the shelf", "find", "Kwame looks at the shelf. “You need something from here?”"),
      c("Walk away", "follow", "Kwame comes after you. He is worried.")
    ),
    rush: n(
      "Two workers hurry over. People look at you.",
      c("Hold up my hand and tap “I’m okay”", "what", "Everyone stops. “Phew,” says Kwame."),
      c("Type “wrong button”", "what", "Kwame laughs a little. “I do that, too.”")
    ),
    follow: n(
      "“Are you hurt?” asks Kwame. “Do you want me to call someone?”",
      c("Tap “no” and “wrong word”", "what", "“Oh, good,” says Kwame."),
      c("Show my card: “I use a board to talk. Please wait”", "what", "Kwame reads it and waits.")
    ),
    what: n(
      "“So what do you need?” he asks.",
      c("Show a picture of rice", "rice", "“Aisle five. Come with me,” says Kwame."),
      c("Tap “help” again, slowly", "find", "This time it says “help.”"),
      c("Say or show “Nothing, thanks”", "self", "“Okay. I’m here if you need me.”")
    ),
    find: n(
      "“Is it pasta?” asks Kwame. It isn’t.",
      c("Shake my head and wait for the next guess", "rice", "“Beans? Rice?” You nod at “rice.”"),
      c("Look up a picture on my phone", "rice", "“Rice! It’s right here,” says Kwame."),
      c("Take the pasta. It’s close enough", "pasta", "You go home with pasta. You wanted rice.")
    ),
    rice: end("You got your rice. One wrong word isn’t the end of a talk."),
    self: end("You find the rice yourself, in aisle five."),
    pasta: end("It’s pasta for dinner. Next time, you can keep going until he gets it.")
  });

  add("um-stop", "I’m done talking now", "hallway", ["Ray"], "Hallway · Ray likes to talk. Your show starts soon.", {
    start: n(
      "Ray has been talking about his car for a long time.",
      c("Say or show “I have to go now. Bye!”", "inside", "“Oh, sure! Good night,” says Ray.", [
        "more",
        "“Just one more thing,” says Ray. He keeps talking."
      ]),
      c("Look at my watch and hope", "hope", "Ray doesn’t notice."),
      c("Walk away while he talks", "nextday", "Ray stops in the middle of a word.")
    ),
    more: n(
      "He means well. You are tired.",
      c("Say it again, and open my door", "inside", "“Okay, okay. See you tomorrow!” says Ray."),
      c("Say “Tell me on Saturday”", "saturday", "“It’s a plan,” says Ray."),
      c("Listen a little longer", "longer", "Ten minutes later, he is still talking.")
    ),
    hope: n(
      "Another five minutes go by.",
      c("Say or show “I need to stop now”", "inside", "“You can always tell me that,” says Ray. He isn’t upset."),
      c("Say I have a phone call", "call", "There is no call. “Go, go!” says Ray.")
    ),
    longer: n(
      "Your show has started.",
      c("Say or show “I’m going in now”", "inside", "“Look at the time! Good night,” says Ray."),
      c("Go in without a word", "nextday", "Ray looks at your closed door.")
    ),
    inside: at(
      "home",
      "A minute later",
      n(
        "You are home, and it’s quiet.",
        c("Watch my show", "show", "You sit down and put your feet up."),
        c("Save a goodbye line on my phone", "line", "You type, “I have to go now. Bye!”")
      )
    ),
    nextday: {
      ...n(
        "Ray doesn’t say hello.",
        c("Say “I was tired. I didn’t know how to stop”", "sign", "“I talk a lot,” says Ray. “Just tell me to stop.”"),
        c("Say hello first", "hello", "“Hello,” says Ray. He smiles a little.")
      ),
      time: "The next day"
    },
    show: end("You stopped when you wanted to. You don’t need to give a reason."),
    line: end("Now it’s one tap away."),
    saturday: end("On Saturday you hear all about the car. You have time then."),
    call: end("It worked, but it wasn’t true. “I have to go” is enough."),
    sign: end("Now you have a sign. You wave, and he stops."),
    hello: end("You two are fine. Neighbors have long talks and short ones.")
  });
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesUnderstood;
