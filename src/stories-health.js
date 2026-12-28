/** stories-health.js — Stories about new health visits, feeling well, and loss (roadmap items 143, 147, 148 and 149). Same shape as job-community.js.
 * No story gives medical advice. In the loss stories every feeling is fine, so no answer is a wrong one. */
const storiesHealth = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, ...choices) => ({ text, choices });
  const end = text => ({ text, end: true });
  const groups = [
    ["visits", "Eyes, blood tests and vaccines", "What happens at each visit. You can stop, take a break or pick another day."],
    ["feeling", "Feeling well", "A noisy night, a hard moment, and a plan that helps."],
    [
      "loss",
      "Big changes and loss",
      "Stories about goodbyes. Every feeling is okay here. You can stop at any time.",
      "These stories are sad in parts. You can stop now or later, and you can ask someone to sit with you."
    ]
  ];
  const list = [];
  /** Adds one story to the list, with its id, group, title, place, people, card and steps. */
  const add = (id, group, title, setting, cast, card, nodes) =>
    list.push({
      id: "skill-" + id,
      group,
      title,
      setting,
      cast,
      card,
      start: "start",
      nodes,
      ...(group === "loss" ? { quiet: true } : {})
    });

  add("eye-visit", "visits", "An eye exam", "eyeclinic", ["Priya"], "Eye clinic · 10:00 · Bring my glasses.", {
    start: n(
      "Priya checks eyes. She says, “First you’ll look at letters. If you don’t read letters, we can use pictures.”",
      c("Say “Pictures, please”", "chart", "Priya puts up a chart with a house, an apple and a star."),
      c("Try the letters", "chart", "You read the big ones. The small ones are blurry. That’s okay.")
    ),
    chart: n(
      "Next is a machine that blows a little air at your eye. Priya says, “It’s quick, but it can surprise you.”",
      c("Ask to feel the air on my hand first", "puff", "It’s just a small puff. Now you know what it feels like."),
      c("Say “I don’t want that one”", "skip", "Priya says, “We can check another way.”"),
      c("Do it now", "puff", "Puff! You jump a little. Priya smiles. “Most people do.”")
    ),
    puff: n(
      "Priya has drops that make things blurry for a few hours.",
      c("Ask how I’ll get home", "home", "Priya says, “Bring sunglasses, and go with someone.”"),
      c("Ask to do drops on another day", "later", "Priya finds a day when your sister can come.")
    ),
    skip: n(
      "Priya looks at your eyes with a small light.",
      c("Ask for a break halfway", "rest", "She turns the light off. You blink and breathe."),
      c("Keep going", "glasses", "It takes one minute. You did it.")
    ),
    home: end("You asked about the ride home before the drops. That was good planning."),
    later: end("You can pick another day for one part of a visit."),
    rest: end("You asked for a break and got one. Then you finished."),
    glasses: end("Now you know if you need glasses. You also know what an eye exam is like.")
  });

  add("blood-test", "visits", "A blood test", "clinic", ["Casey"], "Clinic · Blood test · A few minutes.", {
    start: n(
      "Casey takes blood for tests. You feel nervous. Casey says, “What would help you today?”",
      c("Ask for numbing cream", "numb", "Casey puts cream on your arm. After a while, it feels less."),
      c("Ask to lie down", "ready", "Casey makes the chair flat."),
      c("Ask Casey to tell me each step", "ready", "Casey says, “First I clean your arm. It’s cold.”")
    ),
    numb: n(
      "You wait for the cream to work.",
      c("Listen to my music", "ready", "Two songs later, Casey checks your arm."),
      c("Squeeze a soft ball", "ready", "Your hand is busy, and your mind is, too.")
    ),
    ready: n(
      "Casey says, “Ready? You’ll feel a pinch. You can look away.”",
      c("Look away and breathe out", "done", "It pinches. You count to ten. It’s over."),
      c("Say “Wait, I need a minute”", "wait", "Casey stops right away. “Take your time.”"),
      c("Say “Not today”", "notoday", "Casey puts everything down. “Okay. Let’s make a plan.”")
    ),
    wait: n(
      "You breathe slowly. Casey waits.",
      c("Say “Okay, now”", "done", "It pinches. You look at the ceiling. It’s over."),
      c("Ask if someone can hold my hand", "hand", "Your support person sits next to you and holds your hand.")
    ),
    done: end("You did it. Ask when and how you will hear about the test."),
    hand: end("With someone next to you, it was easier. You can ask for that each time."),
    notoday: end("You said no, and Casey listened. You both pick a new day and a new plan.")
  });

  add("vaccine", "visits", "Getting a vaccine", "pharmacy", ["Mei"], "Pharmacy · Vaccine · You sit for 15 minutes after.", {
    start: n(
      "Mei asks if you want your vaccine today. She gives you a page about it.",
      c("Ask what it’s for", "why", "Mei says, “It helps your body fight one kind of sickness.”"),
      c("Ask how I may feel after", "why", "Mei says, “Your arm may be sore. Some people feel tired for a day.”"),
      c("Say “I want to ask my doctor first”", "ask", "Mei says, “Good idea. Here is the page to take with you.”")
    ),
    why: n(
      "Mei says, “Do you want it today?”",
      c("Say yes", "arm", "Mei asks which arm. You pick the one you don’t write with."),
      c("Say “I need to think about it”", "think", "Mei says, “No problem. Come back any time.”")
    ),
    arm: n(
      "Mei cleans your arm. “Do you want me to count?”",
      c("Say “Yes, count to three”", "after", "One, two, three. It’s over fast."),
      c("Say “No, tell me when it’s done”", "after", "You look at a poster. “All done!”")
    ),
    ask: n(
      "You write down your question for the doctor.",
      c("Ask someone to help me call", "call", "The nurse on the phone answers your question."),
      c("Take the page to my next visit", "visit", "You put the page in your bag.")
    ),
    after: n(
      "Now you sit for 15 minutes to be sure you feel fine.",
      c("Tell Mei I feel dizzy", "dizzy", "Mei brings water and stays with you. Soon it’s better."),
      c("Read and rest", "fine", "You feel fine. Mei gives you a sticker.")
    ),
    think: end("You can take time to decide. It’s your body."),
    call: end("You got an answer before you decided. That’s your right."),
    visit: end("You have your question ready for the doctor."),
    dizzy: end("You spoke up when you felt dizzy. That’s why people wait 15 minutes."),
    fine: end("You asked, you decided, and you waited to be safe.")
  });

  add("noisy-night", "feeling", "A noisy night", "home", ["Drew"], "Home · 11:15 at night · Work is at 9.", {
    start: n(
      "You are in bed. Drew’s TV is loud. You have work in the morning.",
      c("Knock and ask Drew to turn it down", "asked", "Drew opens the door. “Oh! Is it that loud?”"),
      c("Put on headphones with quiet sounds", "sounds", "Rain sounds cover some of the TV."),
      c("Yell through the wall", "yell", "Drew yells back. Now you both feel awake and angry.")
    ),
    asked: n(
      "Drew says, “My show ends in 20 minutes.”",
      c("Say “Could you use headphones?”", "quiet", "Drew finds some. The room is quiet."),
      c("Say “Okay, 20 minutes, then quiet”", "wait", "You read until it ends. Drew keeps the deal.")
    ),
    sounds: n(
      "You can still hear the TV a little.",
      c("Go ask Drew to turn it down", "quiet", "Drew says, “Sorry! I didn’t know.”"),
      c("Breathe slowly and rest", "rest", "You don’t fall asleep right away, but your body rests.")
    ),
    yell: n(
      "Your heart is beating fast.",
      c("Take three slow breaths. Then go talk", "quiet", "You say, “I’m sorry I yelled. I need to sleep.” Drew turns it off."),
      c("Write a note for the morning", "note", "The note says, “Can we talk about noise at night?”")
    ),
    quiet: end("You asked for what you need, and now you can sleep."),
    wait: end("You made a deal that worked for both of you."),
    rest: end("You got some rest. Tomorrow you can talk with Drew about quiet time."),
    note: end("You and Drew talk at breakfast. You agree on quiet after 10:30.")
  });

  add(
    "calm-plan-work",
    "feeling",
    "Using my calm plan at work",
    "warehouse",
    ["Walt"],
    "My calm plan · Loud noise bothers me. Headphones and a walk help me.",
    {
      start: n(
        "Two loud machines start at once. Your hands feel tight. You know this feeling.",
        c("Show Walt my calm plan card", "card", "Walt reads it. “Headphones and a walk. Got it.”"),
        c("Put on my headphones", "phones", "It’s quieter. Your hands are still tight."),
        c("Keep working and say nothing", "build", "It gets bigger. You drop a box.")
      ),
      card: n(
        "Walt says, “Take ten minutes. I’ve got your spot.”",
        c("Walk outside", "walk", "The air is cool. Your hands let go."),
        c("Sit in the break room", "sit", "It’s quiet. You drink some water.")
      ),
      phones: n(
        "You still need more.",
        c("Tell Walt I need a short walk", "walk", "Walt nods. You walk around the building once."),
        c("Do the next step on my plan: slow breaths", "breathe", "In, and out. In, and out. It gets smaller.")
      ),
      build: n(
        "Walt comes over. “Are you okay?”",
        c("Point to my calm plan card", "card", "Walt reads it. “Headphones and a walk. Got it.”"),
        c("Say “It’s too loud”", "sit", "Walt takes you to the break room. You sit where it’s quiet.")
      ),
      walk: end("Your plan worked. You go back when you are ready."),
      sit: end("A quiet place helped. You can add “break room” to your plan."),
      breathe: end("You used your own plan and kept going.")
    }
  );

  add(
    "calm-plan-people",
    "feeling",
    "When people help too much",
    "centerhall",
    ["Jamie", "Pat"],
    "My calm plan · Please give me space. Please don’t touch me.",
    {
      start: n(
        "You’re upset at the center. Jamie and Pat both start talking to you. Pat puts a hand on your back.",
        c("Say “Please give me space”", "space", "Pat steps back. “I’m sorry. I’ll wait over here.”"),
        c("Hold up my calm plan card", "read", "Jamie reads it out loud. “Give space. Don’t touch.”"),
        c("Walk away", "away", "You go to the hall. Jamie follows you, still talking.")
      ),
      space: n(
        "They wait. It’s quiet now.",
        c("Rock and breathe until it gets smaller", "small", "It takes six minutes. No one hurries you."),
        c("Ask for my headphones", "small", "Jamie brings them and goes back.")
      ),
      read: n(
        "Jamie asks, “Should we go or stay close?”",
        c("Point to “stay close”", "close", "They sit across the room and don’t talk."),
        c("Point to “go”", "alone", "They leave the door open and check back in ten minutes.")
      ),
      away: n(
        "Jamie means well, but it’s too much.",
        c("Put my hand up: stop", "space", "Jamie stops. “Okay. I’ll be right here.”"),
        c("Show the card", "read", "Jamie reads it. “Give space. Don’t touch.”")
      ),
      small: end("They followed your plan. You know best what helps you."),
      close: end("You weren’t alone, and you had space. Your plan said just what you need."),
      alone: end("Time alone was right for you today.")
    }
  );

  add("staff-leaves", "loss", "Someone I like is leaving", "home", ["Dana", "Player"], "Dana has worked with me for four years.", {
    start: n(
      "Dana says, “I have something to tell you. I’m starting a new job. My last day is Friday.”",
      c("Say “I’m sad”", "say", "Dana says, “I’m sad too.”", { mood: { Dana: "sad" } }),
      c("Ask why", "why", "Dana says, “I’m going back to school. It’s not because of you.”"),
      c("Say nothing right now", "quiet", "Dana says, “That’s okay. We have all week.”")
    ),
    say: n(
      "You both sit for a while.",
      c("Ask who will help me now", "who", "Dana tells you about Robin. You can meet Robin tomorrow."),
      c("Ask if we can do something on Friday", "friday", "Dana says, “I’d love that. You pick.”")
    ),
    why: n(
      "You think about it.",
      c("Ask if I can write to you", "write", "Dana tells you what the rules at work allow. You can send a card."),
      c("Say “I don’t want you to go”", "friday", "Dana says, “I know. Let’s make Friday a good day.”")
    ),
    quiet: n(
      "Later you’re in your room. You think about Dana.",
      c("Draw or write how I feel", "write", "You make a card. It takes a long time, and that’s okay."),
      c("Tell someone about it", "who", "They listen. They say you can meet the new person before Friday.")
    ),
    who: end("Someone new will come. You can still miss Dana."),
    friday: end("On Friday you get ice cream. You say goodbye. You might feel sad for a while."),
    write: end("Your card tells Dana what the four years meant to you.")
  });

  add("moving-away", "loss", "Moving to a new home", "home", ["Player"], "Moving day is in two weeks.", {
    start: n(
      "You’re moving to a new apartment. Your room is full of boxes. It looks strange.",
      c("Take pictures of my old room", "photos", "You take one of the window and one of your door."),
      c("Pack my favorite things last", "last", "Your blanket and your lamp stay out until the end."),
      c("Sit on the floor for a while", "sit", "It’s quiet. You think about all the days you had here.")
    ),
    photos: n(
      "You look at the pictures.",
      c("Put them on my wall in the new home", "wall", "They’ll be the first thing on the wall."),
      c("Show them to a friend", "friend", "Your friend says, “I remember that window!”")
    ),
    last: n(
      "Your favorite things go in one special box.",
      c("Open that box first", "first", "In the new room, your lamp is on the first night."),
      c("Carry it myself", "first", "You hold it on your lap in the car.")
    ),
    sit: n(
      "Someone knocks. “Do you want company?”",
      c("Say “Yes”", "friend", "They sit on the floor with you."),
      c("Say “Not yet”", "alone", "They say, “I’ll be in the kitchen.”")
    ),
    wall: end("A new place can hold old things. It may take time to feel like home."),
    friend: end("You can miss a place and like a new one at the same time."),
    first: end("Your own things help a new room feel like yours."),
    alone: end("You said goodbye in your own way.")
  });

  add("pet-died", "loss", "My cat died", "home", ["Player", "Rosa"], "Biscuit was my cat for eleven years.", {
    start: n(
      "Biscuit was very old and very sick. This morning Biscuit died. Her body stopped working, and she won’t come back.",
      c("Cry", "cry", "Rosa sits next to you. She is crying, too."),
      c("Ask what happened", "ask", "Rosa says, “She was old, and her heart stopped. You took good care of her.”"),
      c("Go to my room", "room", "Her bed is still by the window.")
    ),
    cry: n(
      "Rosa says, “Do you want to talk about her?”",
      c("Tell a story about Biscuit", "story", "You tell how she slept in the sink. Rosa laughs and cries."),
      c("Just sit", "sit", "You sit together. No one has to say anything.")
    ),
    ask: n(
      "You think about it.",
      c("Ask where her body is now", "where", "Rosa tells you. She asks if you want to say goodbye."),
      c("Say “I miss her”", "sit", "Rosa says, “Me too.”")
    ),
    room: n(
      "You see her toys.",
      c("Keep one toy in a special place", "keep", "You put the blue mouse on your shelf."),
      c("Put them away for now", "sit", "You put them in a box. You can look when you want to.")
    ),
    story: end("Telling stories is one way to remember. You can tell them for as long as you like."),
    sit: end("Being sad can come and go for a long time. That’s okay."),
    where: end("You can say goodbye if you want to. You can also say no."),
    keep: end("The blue mouse will be there when you want to think about her.")
  });

  add("someone-died", "loss", "My grandfather died", "home", ["Player", "Taylor"], "Grandpa Joe liked fishing and bad jokes.", {
    start: n(
      "Taylor says, “I have very sad news. Grandpa Joe died last night.” Died means his body stopped working. He can’t come back.",
      c("Ask how he died", "how", "Taylor says, “He was very sick. The doctors tried to help him.”"),
      c("Say “No”", "no", "Taylor stays with you. “I know. It’s so hard to hear.”"),
      c("Feel nothing yet", "nothing", "That happens to many people. Feelings can come later.")
    ),
    how: n(
      "Taylor asks if you have more questions.",
      c("Ask if I could catch it", "catch", "Taylor says, “No. You can’t catch it.”"),
      c("Ask what happens next", "service", "Taylor tells you about the funeral.")
    ),
    no: n(
      "You hold Taylor’s hand.",
      c("Ask to stay together tonight", "stay", "Taylor makes soup. You watch his favorite show."),
      c("Ask what happens next", "service", "Taylor tells you about the funeral.")
    ),
    nothing: n(
      "You go on with your day. In the evening, you see his fishing hat.",
      c("Put the hat on", "stay", "It smells like the lake. Now you cry, and Taylor holds you."),
      c("Ask Taylor to tell me a joke of his", "joke", "It’s a very bad joke. You both laugh. Then you both cry.")
    ),
    service: n(
      "A funeral is where people say goodbye. You can choose if you want to go.",
      c("Say “I want to go”", "go", "Taylor tells you what you will see and who will be there."),
      c("Say “I want to say goodbye my own way”", "own", "You go to the lake with Taylor.")
    ),
    catch: end("It’s okay to ask anything, now or later."),
    stay: end("You were not alone tonight. Tomorrow you may feel sad, angry or fine. All of it is okay."),
    joke: end("Laughing doesn’t mean you’re not sad. You can feel both."),
    go: end("You go, and you sit near the door so you can take a break. You can be sad there."),
    own: end("You throw one stone into the lake for him. That was your goodbye.")
  });

  add("friend-moves", "loss", "My friend is moving away", "cafe", ["Omar"], "Omar and I have coffee each Tuesday.", {
    start: n(
      "Omar says, “My family is moving far away next month.”",
      c("Say “I’ll miss you”", "miss", "Omar says, “I’ll miss you too. A lot.”", { mood: { Omar: "sad" } }),
      c("Ask how we can keep in touch", "touch", "Omar takes out his phone. “Let’s find a way.”"),
      c("Feel angry", "angry", "Your face is hot. You don’t want to talk right now.")
    ),
    miss: n(
      "You both look at your cups.",
      c("Plan a last coffee", "last", "You pick a Tuesday. You’ll bring a picture of you both."),
      c("Ask how we can keep in touch", "touch", "Omar says, “Let’s find a way.”")
    ),
    touch: n(
      "There are many ways to talk from far away.",
      c("Video call each Tuesday", "call", "Same day, same coffee, on a screen."),
      c("Send cards and pictures", "cards", "Omar writes down his new address.")
    ),
    angry: n(
      "Omar says, “Are you mad at me?”",
      c("Say “I’m mad that you have to go”", "miss", "Omar nods. “Me too.”"),
      c("Say “I need some time”", "time", "Omar says, “Okay. Text me when you want to.”")
    ),
    last: end("You have one more Tuesday to enjoy. It’s okay if it’s a sad one."),
    call: end("It’s not the same, but it’s still Omar."),
    cards: end("The first card has a picture of a very tall tree."),
    time: end("Two days later you text him. He writes back right away.")
  });

  add(
    "program-closes",
    "loss",
    "My day program is closing",
    "centerhall",
    ["Lena", "Kwame"],
    "The center has been my place for six years.",
    {
      start: n(
        "Lena tells everyone, “The center will close at the end of June.” The room gets loud.",
        c("Ask why", "why", "Lena says, “There isn’t enough money to keep it open. I’m so sorry.”"),
        c("Go somewhere quiet", "quiet", "The hall is empty. You hear people crying."),
        c("Ask Kwame how he feels", "kwame", "Kwame says, “Angry. This is my place.”", { mood: { Kwame: "mad" } })
      ),
      why: n(
        "You have more questions.",
        c("Ask what I’ll do each day", "plan", "Lena says you will have a meeting about it. You can say what you want."),
        c("Ask if we can speak up about it", "speak", "Lena tells you about a public meeting on Thursday.")
      ),
      quiet: n(
        "Lena comes and sits near you.",
        c("Tell her what I’ll miss most", "album", "You say, “Music on Fridays.” Lena writes it down."),
        c("Ask what I’ll do each day", "plan", "Lena says you will have a meeting about it. You can say what you want.")
      ),
      kwame: n(
        "Kwame says, “What do we do?”",
        c("Say “Let’s stay friends after”", "friends", "You share phone numbers."),
        c("Say “Let’s make a memory book”", "album", "Everyone brings a picture.")
      ),
      plan: end("You can start a list now: what you like, and what you want to try."),
      speak: end("The center may still close. You used your voice, and people heard you."),
      album: end("The book has 40 pages. You can look at it whenever you like."),
      friends: end("The place is closing. The people are still your friends.")
    }
  );

  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesHealth;
