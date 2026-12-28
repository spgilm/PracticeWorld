/**
 * convo.js — Longer conversations (10–20 turns) with cues like "Your turn", "Listen" and "They
 * changed the topic". Engine format: every node has a speaker, a line and a cue; choices are what
 * you say, and feedback is how the other person answers. Each conversation has 3 or more endings.
 */
const conversations = (() => {
  /** One line of a conversation: who speaks, what they say, the cue to answer, and the choices. */
  const say = (speaker, text, cue, choices) => ({
    speaker,
    text,
    cue,
    choices: choices.map(([label, next, feedback, detail]) => ({ label, next, feedback, ...detail }))
  });
  const end = (text, cue = "Conversation over") => ({ speaker: "Narrator", text, cue, end: true });
  // Keep the time fixed. The two picture choices and the direct answers lead to the same stops.
  const stop = (place, symbol) => [
    "The " + place + " at two",
    place,
    "The " + place + " at two.",
    { meaning: "You get off at the " + place + " at two. Kwame repeats your stop.", ...(symbol ? { symbol } : {}) }
  ];
  const pictures = ["Ask me with pictures", "pictures", "I have two pictures."];
  const leaveOpen = ["Neither", "open", "Okay. I’ll leave it open.", { meaning: "You leave the stop open. Kwame waits." }];
  const list = Object.freeze(
    [
      {
        id: "cv-lunch",
        title: "Lunch with a coworker",
        setting: "breakroom",
        cast: ["Alex"],
        start: "a",
        nodes: {
          a: say("Alex", "Hey, mind if I sit here?", "Your turn", [
            ["Sure, have a seat", "b", "Alex sits down. “Thanks. Busy morning?”"],
            ["Keep eating and say nothing", "r1", "Alex waits, then looks unsure."]
          ]),
          r1: say("Alex", "Um… is this seat taken?", "Your turn", [
            ["Sorry, I was thinking. Please sit!", "b", "Alex smiles and sits. “No worries. Busy morning?”"],
            ["Shrug", "short", "Alex sits at another table."]
          ]),
          b: say("Alex", "I stocked the whole cereal aisle. How about you?", "Your turn", [
            ["I did the dairy case. What was the hardest part?", "c", "“The top shelf. I needed the step stool.”"],
            ["Tell every detail of my morning", "r2", "Alex nods slowly and checks the time."]
          ]),
          r2: say("Alex", "Wow, that's a lot.", "Listen", [
            ["Ask, “What about your morning?”", "c", "Alex laughs. “The top shelf was the worst.”"],
            ["Keep talking about my morning", "long", "Alex says, “I'm going to finish my lunch,” and goes quiet."]
          ]),
          c: say("Alex", "Oh, did you see the game last night?", "They changed the topic", [
            ["I didn't. Who won?", "d", "“We did, in overtime!”"],
            ["Go back to talking about shelves", "r3", "Alex says, “Ha, yeah,” and looks at their phone."]
          ]),
          r3: say("Alex", "So… anyway.", "Listen", [
            ["Ask about the game", "d", "“We won in overtime!” Alex lights up."],
            ["Say nothing", "quiet", "Lunch gets quiet."]
          ]),
          d: say("Alex", "It was so close. Do you like sports?", "Your turn", [
            ["Say what I like and ask what they like", "e", "You talk about your favorite things."],
            ["Say “No” and stop", "e2", "Alex says, “That's cool. What do you like?”"]
          ]),
          e2: say("Alex", "What do you do for fun?", "Your turn", [
            ["Tell one thing I like", "e", "“Oh nice, I like that too!”"],
            ["Say “Nothing”", "quiet", "Alex nods and finishes eating."]
          ]),
          e: say("Alex", "Oh! My break is almost over.", "Time to wrap up", [
            ["Say “See you later!”", "warm", "“See you! Let's do this again.”"],
            ["Keep talking", "late", "Alex says, “Sorry, I have to go,” and hurries off."]
          ]),
          warm: end("A good lunch chat. Alex wants to eat together again."),
          late: end("Alex had to go. Next time, listen for “My break is almost over.”"),
          short: end("Next time, say “Sure, sit down!” and see where it goes."),
          long: end("Taking turns keeps a chat going. Ask them a question too."),
          quiet: end("A quiet lunch is okay. A question can help when you want to talk.")
        }
      },
      {
        id: "cv-neighbor",
        title: "A neighbor in the hall",
        setting: "hallway",
        cast: ["Nia"],
        start: "a",
        nodes: {
          a: say("Nia", "Oh hi! You're the new neighbor, right?", "Your turn", [
            ["Yes! I'm in 4B. I'm new.", "b", "“Welcome! I'm Nia, in 4A.”"],
            ["Nod and walk past", "r1", "Nia says, “Oh, okay,” and looks a little hurt."]
          ]),
          r1: say("Nia", "…", "Listen", [
            ["Turn back and say hi", "b", "Nia smiles. “Hi! I'm Nia, in 4A.”"],
            ["Keep walking", "short", "You get to your door."]
          ]),
          b: say("Nia", "How do you like the building?", "Your turn", [
            ["I like it. The laundry room is nice.", "c", "“It is! Tuesdays are quiet there.”"],
            ["Say “It's fine”", "c2", "Nia waits for more."]
          ]),
          c2: say("Nia", "Have you found the laundry room yet?", "Your turn", [
            ["Not yet. Where is it?", "c", "“Basement. Tuesdays are quiet.”"],
            ["Yes", "c", "“Tuesdays are quiet there,” Nia says."]
          ]),
          c: say("Nia", "By the way, do you like dogs? I have a puppy.", "They changed the topic", [
            ["I love dogs! What's its name?", "d", "“Pepper!”"],
            ["Talk about laundry again", "r3", "Nia says, “Ha, right,” and laughs a little."]
          ]),
          r3: say("Nia", "Anyway, Pepper might bark sometimes. Sorry in advance!", "Listen", [
            ["That's okay. Thanks for telling me.", "d", "“You're sweet.”"],
            ["Say “Dogs are loud”", "d", "Nia says, “She's learning to be quiet.”"]
          ]),
          d: say("Nia", "You should come meet her sometime.", "Your turn", [
            ["Maybe this weekend?", "e", "“Saturday works!”"],
            ["Say “Maybe” and change the subject", "e", "Nia says, “Sure, whenever.”"]
          ]),
          e: say("Nia", "Well, I'd better take her out. Nice meeting you!", "Time to wrap up", [
            ["Nice meeting you too!", "warm", "Nia waves."],
            ["Ask one more question", "late", "Nia says, “Let's talk later, she needs to go out!”"]
          ]),
          warm: end("You know your neighbor now. Saying hi in the hall built a friendship."),
          late: end("Nia had to go. “Nice meeting you” is a good goodbye."),
          short: end("Next time, a simple “Hi, I'm new here” can start a friendship.")
        }
      },
      {
        id: "cv-new-friend",
        title: "A new friend at the community center",
        setting: "centerhall",
        cast: ["Andre"],
        start: "a",
        nodes: {
          a: say("Andre", "Is this the board game club?", "Your turn", [
            ["Yes! Want to play with us?", "b", "“Sure! I'm Andre.”"],
            ["Point without saying anything", "r1", "Andre isn't sure what you mean."]
          ]),
          r1: say("Andre", "Sorry, is that a yes?", "Listen", [
            ["Yes, sorry! Come sit down.", "b", "Andre laughs. “Great, I'm Andre.”"],
            ["Shrug", "short", "Andre asks someone else."]
          ]),
          b: say("Andre", "What's your favorite game?", "Your turn", [
            ["Uno. What's yours?", "c", "“Checkers. I'm pretty good!”"],
            ["Say “I don't know”", "c", "Andre says, “We can try a few!”"]
          ]),
          c: say("Andre", "Hey, do you come here a lot?", "They changed the topic", [
            ["Every Thursday. Do you?", "d", "“This is my first time.”"],
            ["Keep talking about games", "r3", "Andre says, “Cool,” and looks around the room."]
          ]),
          r3: say("Andre", "I'm new here. I don't know anybody yet.", "Listen", [
            ["Say “Now you know me!”", "d", "Andre laughs. “True!”"],
            ["Say nothing", "quiet", "Andre looks at his phone."]
          ]),
          d: say("Andre", "Maybe we can play again next week.", "Your turn", [
            ["I'd like that. Same time?", "e", "“Same time!”"],
            ["Ask for his home address", "r4", "Andre looks uncomfortable."]
          ]),
          r4: say("Andre", "Um, let's just meet here for now.", "Listen", [
            ["Sure, that sounds good", "e", "Andre relaxes. “Cool.”"],
            ["Ask again", "quiet2", "Andre says he has to go."]
          ]),
          e: say("Andre", "Okay, game's starting. Ready?", "Your turn", [
            ["Let's play!", "warm", "You play two rounds of Uno."],
            ["Ask more questions first", "late", "Andre says, “Let's talk while we play!”"]
          ]),
          warm: end("You made a new friend at the club."),
          late: end("Talking while you play works too. A good start."),
          short: end("A simple “Yes, come sit with us” can make a new friend."),
          quiet: end("Asking a question back keeps a new friendship going."),
          quiet2: end("Meeting in a public place first is a good, safe way to make friends.")
        }
      },
      {
        id: "cv-family-call",
        title: "A family phone call",
        setting: "home",
        cast: ["Rosa"],
        start: "a",
        nodes: {
          a: say("Rosa", "Hi sweetheart! How are you?", "Your turn", [
            ["I'm good! How are you, Aunt Rosa?", "b", "“Oh, I'm well. My garden is blooming!”"],
            ["Say “Fine” and nothing else", "r1", "Rosa waits. “Just fine?”"]
          ]),
          r1: say("Rosa", "Tell me something about your week.", "Your turn", [
            ["Tell her about work", "b", "“That sounds busy! I'm proud of you.”"],
            ["Say “Nothing happened”", "b", "“Well, my garden is blooming!” she says."]
          ]),
          b: say("Rosa", "The tomatoes are huge this year.", "Listen", [
            ["Ask if she'll make sauce", "c", "“Yes! I'll save you a jar.”"],
            ["Interrupt to talk about my game", "r2", "Rosa says, “Oh! Okay, tell me.”"]
          ]),
          r2: say("Rosa", "Sorry, go ahead.", "Your turn", [
            ["Say “Sorry, finish your story first”", "c", "Rosa laughs and tells you about the tomatoes."],
            ["Keep talking about my game", "c", "Rosa listens, then says, “Oh, before I forget…”"]
          ]),
          c: say("Rosa", "Oh, before I forget, are you coming to dinner on Sunday?", "They changed the topic", [
            ["Yes! What time?", "d", "“Five o'clock.”"],
            ["Check my calendar first", "d2", "“Take your time.”"],
            ["Say “I can't this week, sorry”", "no", "“That's okay, sweetheart. Maybe next time.”"]
          ]),
          d2: say("Rosa", "Is Sunday okay?", "Your turn", [
            ["Sunday works. What time?", "d", "“Five o'clock.”"],
            ["Sunday doesn't work. How about next week?", "d", "“Next Sunday then!”"]
          ]),
          d: say("Rosa", "Wonderful. I'll let you go now. Love you!", "Time to wrap up", [
            ["Love you too! Bye!", "warm", "“Bye, sweetheart!”"],
            ["Hang up without saying bye", "rude", "Rosa wonders if the call dropped."]
          ]),
          warm: end("A warm call. You have plans for Sunday."),
          no: end("Saying no kindly is okay. Rosa understands, and you'll see her soon."),
          rude: end("Saying “Bye” before hanging up lets people know the call is done.")
        }
      },
      {
        id: "cv-bus",
        title: "Small talk on the bus",
        setting: "busride",
        cast: ["Kwame"],
        start: "a",
        nodes: {
          a: say("Kwame", "Cold one today, huh?", "Your turn", [
            ["It sure is!", "b", "Kwame nods. “Can't wait for spring.”"],
            ["Put my headphones in", "quiet", "Kwame looks out the window."]
          ]),
          b: say("Kwame", "Where are you headed?", "Your turn", [
            ["To work. And you?", "c", "“The library. I volunteer there.”"],
            ["Tell him my full address", "r1", "Kwame looks surprised."],
            ["I get off at two", "guess", "Two. Got it."]
          ]),
          guess: say("Kwame", "Your friend said the mall at two. Is that right?", "Check the stop", [
            stop("library"),
            ["No, ask me directly", "direct", "Of course."],
            pictures
          ]),
          direct: say("Kwame", "Where do you get off at two?", "Your turn", [
            stop("library"),
            stop("park"),
            pictures,
            ["I’ll leave it open", "open", "Okay. Take your time."]
          ]),
          pictures: say("Kwame", "You can point.", "Your stop at two", [stop("library", "book_shelf"), stop("park", "tree"), leaveOpen]),
          library: end("Your stop is the library. The time is still two."),
          park: end("Your stop is the park. The time is still two."),
          open: end("The time is two. You haven’t picked a stop."),
          r1: say("Kwame", "Oh, um… okay.", "Listen", [
            ["Say “I mean, just to work”", "c", "Kwame smiles. “Me, the library.”"],
            ["Keep sharing details", "r2", "Kwame says, “You don't have to tell strangers all that.”"]
          ]),
          r2: say("Kwame", "It's good to keep some things private on the bus.", "Listen", [
            ["Thanks, that's good advice", "c", "“No problem.”"],
            ["Say “Okay”", "c", "Kwame nods."]
          ]),
          c: say("Kwame", "Hey, did you hear the bus route is changing next month?", "They changed the topic", [
            ["No! What's changing?", "d", "“Route 7 will stop at the mall now.”"],
            ["Say “Whatever”", "d", "Kwame shrugs. “Route 7 will stop at the mall.”"]
          ]),
          d: say("Kwame", "This is my stop. Have a good day!", "Time to wrap up", [
            ["You too!", "warm", "Kwame waves."],
            ["Keep talking as he leaves", "late", "Kwame says, “Sorry, gotta go!”"]
          ]),
          warm: end("A friendly bus chat, and you learned about the route change."),
          late: end("When someone says “This is my stop,” say goodbye."),
          quiet: end("Headphones are fine. Small talk is always your choice.")
        }
      },
      {
        id: "cv-clerk",
        title: "Talking with a store clerk",
        setting: "store",
        cast: ["Casey"],
        start: "a",
        nodes: {
          a: say("Casey", "Hi! Can I help you find something?", "Your turn", [
            ["Yes, where's the rice?", "b", "“Aisle 6, near the pasta.”"],
            ["Say “No” and look lost", "r1", "Casey says, “Let me know if you need anything!”"]
          ]),
          r1: say("Casey", "…", "Listen", [
            ["Actually, where's the rice?", "b", "“Aisle 6!”"],
            ["Keep looking alone", "long", "You find it after a long time."]
          ]),
          b: say("Casey", "We also have a sale on beans today.", "Listen", [
            ["Oh, what's the price?", "c", "“Two cans for a dollar.”"],
            ["Say “I only came for rice”", "c", "“No problem!”"]
          ]),
          c: say("Casey", "How's your day going?", "Your turn", [
            ["Good, thanks! How about you?", "d", "“Busy, but good.”"],
            ["Tell a long story about my day", "r2", "Casey nods, then a customer calls her."]
          ]),
          r2: say("Casey", "Sorry, I have to help someone. Anything else?", "Listen", [
            ["No, thanks for the help!", "warm", "“Anytime!”"],
            ["Keep telling my story", "late", "Casey has to go help the other customer."]
          ]),
          d: say("Casey", "Anything else you need?", "Your turn", [
            ["No, thanks for your help!", "warm", "“Have a great day!”"],
            ["Ask for her phone number", "r3", "Casey says, “Sorry, I'm working. Have a good day!”"]
          ]),
          r3: say("Casey", "I'm here most Mondays if you need help.", "Listen", [
            ["Okay, thanks!", "warm", "Casey waves."],
            ["Ask again", "late", "Casey goes back to work."]
          ]),
          warm: end("You found what you needed and had a nice chat."),
          late: end("Store workers are busy. Short and friendly works best."),
          long: end("Asking a clerk is faster. They're there to help.")
        }
      }
    ].map(Object.freeze)
  );
  // More ways each one can go (story-paths-phone.js).
  const node = typeof module === "object" && module.exports,
    paths = node ? require("./story-paths.js") : storyPaths,
    more = node ? require("./story-paths-phone.js") : storyPathsPhone,
    grown = paths.grow(list, more.talks);
  const find = id => grown.find(c => c.id === id) || null;
  return { list: grown, find };
})();
if (typeof module === "object" && module.exports) module.exports = conversations;
else globalThis.conversations = conversations;
