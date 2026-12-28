/** stories-outings.js — Out in town: trips, buses, events, the library, helping out, meetings, voting and weather
 * (roadmap items 336–349). Same shape as job-community.js. Each story can go more than one way. */
const storiesOutings = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, time, with: who });
  const end = text => ({ text, end: true });
  const groups = [
    ["trips", "Trips and plans", "Stops, buses, rides and weather, when things don’t go as planned."],
    ["joinin", "Joining in", "Events, the library, helping out, town meetings and voting."]
  ];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (group, id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group, title, setting, cast, card, start: "start", nodes });

  add(
    "trips",
    "out-three",
    "Three stops, and one is closed",
    "street",
    ["Player"],
    "My plan · 1. Bank 2. Lunch with Nia at noon 3. Post office, closes at 2",
    {
      start: n(
        "The bank has a sign: “Closed today for training. Open tomorrow at nine.”",
        c("Go to the next stop on my list", "lunch", "Lunch isn’t for another hour. You have time.", [
          "early",
          "Nia won’t be there yet. It starts to rain."
        ]),
        c("Do the post office first", "post", "It’s open now, and it closes at two."),
        c("Go home", "rest", "One closed door can spoil a plan. You think about it on the bus.")
      ),
      early: n(
        "You have an hour, and no umbrella.",
        c("Go to the post office now", "post", "It’s dry in there, too."),
        c("Wait in the library", "lunch", "You read about whales until noon."),
        c("Text Nia: “Can we eat early?”", "lunch", "“Yes! I’m starving,” Nia writes.")
      ),
      post: n(
        "The line is long. It’s 11:40.",
        c("Stay in line", "late", "You’re third now.", ["lunch", "A second window opens. You’re done at 11:50."]),
        c("Come back after lunch", "lunch", "You take a picture of the sign with the times."),
        c("Ask how long it will take", "lunch", "“About 40 minutes now,” they say. “After one, it’s quiet.”")
      ),
      late: n(
        "It’s five past twelve. You have your stamps. Nia is waiting.",
        c("Text her “I’m on my way”", "lunch", "“No rush,” she writes. “I got us a table.”"),
        c("Hurry, and say sorry when I get there", "lunch", "“I was worried,” says Nia. “I’m glad you’re here.”")
      ),
      lunch: {
        ...n(
          "Lunch is good. “Where do you go next?” asks Nia. It’s one o’clock.",
          c("Finish my list", "done", "The post office is quiet now."),
          c("Leave the rest for tomorrow", "tomorrow", "The bank opens at nine. You can do both then."),
          c("Ask Nia to come along", "together", "“Sure,” says Nia. “I need stamps, too.”")
        ),
        at: "cafe",
        with: ["Nia"]
      },
      rest: n(
        "Nia is still waiting for you at noon.",
        c("Get off and turn around", "lunch", "You make it just in time."),
        c("Text her that I’m not coming", "quiet", "“Okay. Feel better,” she writes. “Next week?”")
      ),
      done: end("Two stops out of three. You put the bank on tomorrow’s list."),
      tomorrow: end("The next day, you do both before ten. A plan can have two days."),
      together: end("Errands are more fun with company. The bank can wait."),
      quiet: end("You rest at home. Tomorrow, the bank is open, and you go.")
    }
  );

  add(
    "trips",
    "out-route",
    "Which way is easier?",
    "street",
    ["Drew"],
    "To the museum · Short way: hill and 12 steps. Long way: flat, with a ramp.",
    {
      start: n(
        "“The short way is ten minutes,” says Drew. “The long way is twenty.”",
        c("Take the long, flat way", "flat", "No steps, and there are benches."),
        c("Take the short way", "hill", "It’s steep. You’re halfway up."),
        c("Ask if there’s an elevator", "lift", "“Yes, at the station,” says Drew. “It goes right to the top.”", [
          "broken",
          "There is one. Today it has a sign: “Out of order.”"
        ])
      ),
      broken: n(
        "The elevator isn’t working.",
        c("Take the long, flat way", "flat", "“Fine with me,” says Drew."),
        c("Call the number on the sign", "flat", "“Thanks for telling us,” they say. You go the flat way."),
        c("Go another day", "another", "You look up when it will be fixed.")
      ),
      hill: n(
        "You’re out of breath. The steps are still ahead.",
        c("Stop and rest", "steps", "Drew sits on the wall next to you."),
        c("Turn around and go the flat way", "flat", "Turning around is part of finding a way."),
        c("Keep going", "steps", "You’re at the steps now. Your legs feel heavy."),
        c("Go another day", "restday", "“There’s no hurry,” says Drew.")
      ),
      steps: n(
        "Twelve steps, and a rail on one side.",
        c("Go slowly, and hold the rail", "top", "One at a time. Nobody is counting."),
        c("Ask Drew for an arm", "top", "“Here,” says Drew. “You say when.”"),
        c("Say “This doesn’t work for me”", "flat", "“Then we don’t do it,” says Drew.")
      ),
      flat: n(
        "It’s loud here. Buses and trucks go by.",
        c("Put on my headphones", "top", "Drew taps your arm at each crossing."),
        c("Ask for the quieter street", "park", "“Through the park, then,” says Drew."),
        c("Keep going", "top", "It’s only two more blocks.")
      ),
      lift: n(
        "The elevator is small. Four people get in with you.",
        c("Wait for the next one", "top", "The next one is empty."),
        c("Get in", "top", "It’s tight, and it’s quick.")
      ),
      top: end("You’re at the museum. You found a way that worked for your body."),
      restday: end("You go on a day when your legs feel better. The museum is still there."),
      park: end("The park is quiet and has a ramp. Now that’s your way."),
      another: end("The elevator works again on Friday. You go then.")
    }
  );

  add("trips", "out-platform", "The wrong platform", "trainstation", ["Ray"], "Ticket · Train to Lakeside, 3:10, platform 2. It’s 3:04.", {
    start: n(
      "You’re on platform 2. The train that comes in says “Harbor,” not “Lakeside.”",
      c("Look at the big sign again", "sign", "It says “Lakeside: platform 5 today.”"),
      c("Ask a worker", "ask", "Ray has a badge and a yellow vest. “Lakeside? Platform 5,” he says.", [
        "busy",
        "Ray is helping someone with a stroller. “One minute,” he says."
      ]),
      c("Get on anyway", "wrong", "The doors close behind you.")
    ),
    busy: n(
      "It’s 3:06.",
      c("Wait for Ray", "ask", "“Sorry about that,” he says. “Platform 5. You have three minutes.”"),
      c("Look for the big sign", "sign", "It says “Lakeside: platform 5 today.”"),
      c("Ask the person next to me", "maybe", "“I think it’s this one,” they say. They don’t sound sure.")
    ),
    maybe: n(
      "They mean well, but they don’t work here.",
      c("Check the big sign", "sign", "It says platform 5."),
      c("Get on", "wrong", "The doors close. The next stop is Harbor.")
    ),
    sign: n(
      "It’s 3:07. Platform 5 is on the other side.",
      c("Go, but don’t run", "made", "You take the elevator. The train is still there.", [
        "missed",
        "You take the elevator. The doors close as you get there."
      ]),
      c("Ask Ray to call ahead", "made", "Ray talks into his radio. “They’ll wait for you,” he says."),
      c("Take the next one", "missed", "The next one is at 3:40.")
    ),
    ask: n(
      "“Do you want me to show you?” asks Ray.",
      c("“Yes, please”", "made", "You go together. He knows a shortcut."),
      c("“No, thanks. I can find it”", "made", "You follow the number 5 all the way.")
    ),
    wrong: at(
      "trainstation",
      "One stop later",
      n(
        "The train says “Next stop: Harbor.” That isn’t where you’re going.",
        c("Get off and ask a worker", "back", "“It happens every day,” she says. “The train back is right there.”"),
        c("Call the person I’m meeting", "back", "“No problem,” they say. “I’ll wait for you.”"),
        c("Stay on and wait", "far", "The train goes further away.")
      )
    ),
    far: n(
      "It’s the last stop. Everyone gets off.",
      c("Show my ticket to the driver", "back", "“Stay on,” says the driver. “I go back in ten minutes.”"),
      c("Go to the help desk", "back", "They print a new plan for you, with times.")
    ),
    made: end("You’re on the right train. You checked before it was too late."),
    missed: end("You have half an hour and a bench. You text that you’ll be late."),
    back: end("You get there an hour late. The wrong train goes both ways.")
  });

  add("trips", "out-missed", "I missed my connection", "bus", ["Gus"], "Two buses · The 4 to Main Street, then the 9 at 5:15. It’s 5:18.", {
    start: n(
      "Bus 4 was slow. Bus 9 has just left. The next one is in 40 minutes.",
      c("Ask the driver about another way", "driver", "“Take the 12 from across the street,” says Gus. “It comes in five minutes.”", [
        "nodriver",
        "“Sorry, I only know this route,” says Gus. “Try the number on the sign.”"
      ]),
      c("Wait for the next bus 9", "wait", "You sit down. It’s getting cold."),
      c("Call someone", "call", "You find a name in your phone.")
    ),
    nodriver: n(
      "There’s a phone number and a code on the bus stop.",
      c("Call the number", "driver", "“The 12 goes there, too,” they say. “It’s across the street.”"),
      c("Look at the map on my phone", "driver", "The map shows bus 12."),
      c("Ask someone who’s waiting", "driver", "“I take the 12,” says a woman with a green bag. “It’s over there.”")
    ),
    driver: n(
      "Bus 12 stops on the other side of a busy street.",
      c("Go to the light and cross there", "twelve", "You wait for the signal. You still make it."),
      c("Ask where bus 12 stops at the end", "twelve", "“Two blocks from your stop,” they say. Now you know."),
      c("Stay here. I know bus 9", "wait", "Knowing the way matters, too.")
    ),
    wait: n(
      "40 minutes is a long time. It’s getting dark.",
      c("Wait inside the store with a view of the stop", "nine", "It’s warm in here. You can see the bus from the window."),
      c("Tell someone I’ll be late", "nine", "“Thanks for telling me,” they write. “I’ll keep dinner warm.”"),
      c("Ask for a ride home", "ride", "You call someone you trust.")
    ),
    call: n(
      "“Where are you?” they ask.",
      c("Tell them, and ask for a ride", "ride", "“Stay where it’s bright,” they say. “I’m coming.”", [
        "noride",
        "“I’m at work until eight,” they say. “I’m sorry.”"
      ]),
      c("Just tell them I’ll be late", "nine", "“Okay. Text me when you’re home.”")
    ),
    noride: n(
      "They can’t come. But they stay on the phone.",
      c("Look at the bus map together", "twelve", "“Bus 12!” they say. “It stops near the bakery.”"),
      c("Wait for bus 9, and keep talking", "nine", "The time goes faster with a voice in your ear.")
    ),
    twelve: end("Bus 12 gets you home. Now you know two ways."),
    nine: end("You’re home at half past six. Late, warm and safe."),
    ride: end("They pull up in twenty minutes. Next time, you may try the 12.")
  });

  add(
    "trips",
    "out-pickup",
    "The van went to the wrong door",
    "street",
    ["Omar"],
    "Ride · Pickup 9:30, side door with the ramp. Doctor at 10:15.",
    {
      start: n(
        "It’s 9:40. Your phone says “Your driver is here.” You don’t see a van.",
        c("Call the ride company", "call", "“He’s at the front door,” they say. “Can you get there?”", [
          "gone",
          "“The driver waited five minutes and left,” they say. “It says you weren’t there.”"
        ]),
        c("Look at my booking", "proof", "It says “Side door, ramp.” You were in the right place."),
        c("Go to the front door", "steps", "There he is. There are also six steps.")
      ),
      call: n(
        "The front door has steps. That’s why you asked for the side door.",
        c("Say “I booked the side door”", "side", "“You’re right. I see it here,” they say. “He’s driving around.”"),
        c("Go around to the front", "steps", "It takes you four minutes.")
      ),
      proof: n(
        "The booking has a number on it: R-4417.",
        c("Call and give them the number", "side", "“Side door. Our mistake,” they say. “Two minutes.”"),
        c("Wait where I am", "gone", "Ten more minutes go by. Then your phone says “Ride canceled.”")
      ),
      steps: n(
        "Omar, the driver, gets out. “Oh. They didn’t tell me about the ramp,” he says.",
        c("Ask him to drive to the side door", "side", "“Of course,” says Omar. “Meet you there.”"),
        c("Ask him to fix it in the booking", "side", "Omar types a note, so the next driver knows. Then he drives around.")
      ),
      gone: n(
        "It’s 9:55. Your visit is at 10:15.",
        c("Ask them to send another one", "late", "“20 minutes,” they say. “And we’ll mark this as our mistake.”", [
          "none",
          "“There’s nothing until noon,” they say."
        ]),
        c("Call the doctor’s office", "moved", "“We can see you at 11:30,” they say."),
        c("Ask someone I trust for a ride", "late", "They come in ten minutes.")
      ),
      none: n(
        "No ride until noon.",
        c("Move my doctor’s visit", "moved", "“Thursday at one?” they ask. That works."),
        c("Ask them to write down what happened", "moved", "They give you a number. Then you call the doctor and pick Thursday.")
      ),
      side: end("You’re at the doctor’s on time. Your booking says it right, and now they do, too."),
      late: end("You get there late. You called first, so they kept your spot."),
      moved: end("You have a new time. You also have the booking number, if you want to complain.")
    }
  );

  add(
    "joinin",
    "out-concert",
    "A concert that works for me",
    "park",
    ["Lena"],
    "Free concert · 6 to 9. Loud near the stage. A quiet tent by the trees.",
    {
      start: n(
        "“Front row!” says Lena. The speakers are as tall as a house.",
        c("Say “I’d like to sit further back”", "back", "“Then we’ll both see the stars,” says Lena.", [
          "split",
          "“But I want to dance,” says Lena."
        ]),
        c("Ask where the quiet tent is", "tent", "A worker shows you. It has soft chairs and water."),
        c("Go to the front with her", "front", "You can feel the music in your chest.")
      ),
      split: n(
        "You two want different things.",
        c("“You dance. I’ll be by the trees”", "back", "“I’ll come and find you after three songs,” says Lena."),
        c("“One song in front, then back”", "front", "“Deal,” says Lena."),
        c("“I’d rather go home”", "home", "“Already?” says Lena. “Okay. I’ll walk with you to the bus.”")
      ),
      front: n(
        "It’s very loud. People bump into you.",
        c("Point to the trees", "back", "Lena nods. You go together."),
        c("Put in my earplugs", "stay", "Now it’s just music."),
        c("Leave without telling her", "lost", "Now you can breathe. Your phone starts to buzz.")
      ),
      lost: n(
        "“Where are you?” Lena writes. “I can’t find you!”",
        c("Tell her where I am", "tent", "“I’m coming,” she writes. “I was scared.”"),
        c("Send her a picture of the tent", "tent", "She’s there in two minutes.")
      ),
      back: n(
        "You can hear everything from here. It’s nearly eight.",
        c("Stay until the end", "stay", "The last song is slow."),
        c("Go home while it’s still light", "home", "“That was enough for me,” you say.")
      ),
      tent: n(
        "It’s calm in here. You can still hear the music a little.",
        c("Go back out when I’m ready", "stay", "Two songs later, you feel fine."),
        c("Stay here", "tentend", "Lena brings you a lemonade."),
        c("Go home", "home", "“I’m glad you came,” says Lena.")
      ),
      stay: end("You heard the last song. You found a way to be there that felt good."),
      tentend: end("You heard the whole concert from a soft chair. That counts."),
      home: end("You stayed as long as you liked. Two hours or ten minutes, it’s your evening.")
    }
  );

  add(
    "joinin",
    "out-library",
    "My book is late",
    "library",
    ["Morgan"],
    "Library card · “Whale Songs,” due last Friday. You haven’t finished it.",
    {
      start: n(
        "You found the book under your bed. It was due four days ago.",
        c("Bring it back and ask about it", "desk", "“No fee,” says Morgan. “We stopped doing that.”", [
          "fee",
          "“It’s 40 cents,” says Morgan. “You can pay it any time.”"
        ]),
        c("Ask to keep it longer", "renew", "Morgan looks at the screen."),
        c("Hide it and don’t go back", "hidden", "You like the library. Now you feel bad about it.")
      ),
      fee: n(
        "You don’t have any coins today.",
        c("Ask to pay next time", "desk", "“Of course,” says Morgan. “It’s only 40 cents.”"),
        c("Pay with my card", "desk", "It takes one tap.")
      ),
      renew: n(
        "“Someone else is waiting for it,” says Morgan.",
        c("Give it back, and ask for the next turn", "hold", "“You’re number two,” says Morgan. “We’ll text you.”"),
        c("Ask if there’s another copy", "audio", "“There’s one to listen to,” says Morgan. “You can have it today.”"),
        c("Ask to finish it here today", "here", "“Take the chair by the window,” says Morgan.")
      ),
      desk: n(
        "“Did you like it?” asks Morgan. The letters were very small.",
        c("Ask for a book with bigger letters", "big", "“A whole shelf of them,” says Morgan."),
        c("Ask for one I can listen to", "audio", "Morgan puts it on your phone with you."),
        c("“I’m done for today”", "ok", "“See you next time,” says Morgan.")
      ),
      hidden: {
        ...n(
          "A letter comes from the library: “We miss our book!” There’s a smiling whale on it.",
          c("Put it in the return box at night", "ok", "Nobody asks you anything."),
          c("Go in and say sorry", "desk", "“I’m just happy it’s back,” says Morgan."),
          c("Ask someone to bring it back for me", "ok", "They drop it off on the way to work.")
        ),
        time: "Two weeks later",
        at: "home",
        with: ["Player"]
      },
      hold: end("Your phone buzzes in ten days. Your turn again."),
      audio: end("You fall asleep to whale songs. The book reads itself."),
      here: end("You finish it by four o’clock. The whale gets home."),
      big: end("You can read this one without your glasses. You take two."),
      ok: end("The book is back. The library is still yours to use.")
    }
  );

  add(
    "joinin",
    "out-volunteer",
    "Can you do one more day?",
    "centerhall",
    ["Sam"],
    "Food pantry · You help on Tuesdays, two hours. You like it.",
    {
      start: n(
        "“We’re short on Thursday and Friday,” says Sam. “Can you come?”",
        c("“I can do Thursday, not Friday”", "thursday", "“One is great,” says Sam. “Thank you.”"),
        c("“No, Tuesdays are right for me”", "okay", "“That’s okay,” says Sam.", ["push", "“Please?” says Sam. “We really need you.”"]),
        c("“Yes, both”", "both", "Sam puts your name down twice.")
      ),
      okay: n(
        "“Do you know anyone who could help?” asks Sam.",
        c("“I’ll ask my neighbor”", "no", "Your neighbor says maybe."),
        c("“Sorry, I don’t”", "no", "“No problem,” says Sam. “See you Tuesday.”")
      ),
      push: n(
        "Sam looks tired. You feel a little bad.",
        c("“I’m sorry. I can’t”", "no", "“You’re right to say it,” says Sam. “I’ll ask someone else.”"),
        c("“Let me check my calendar first”", "thursday", "On Thursday, there’s nothing. You tell Sam yes for that day."),
        c("“Okay, both”", "both", "You say it because Sam looks sad.")
      ),
      thursday: at(
        "centerhall",
        "On Thursday",
        n(
          "It’s busier than on Tuesdays. After an hour, your back hurts.",
          c("Ask to sit and fold bags", "sit", "“Good idea,” says Sam. “We need those.”"),
          c("Say I have to stop early", "early", "“Thanks for the hour,” says Sam."),
          c("Keep going", "sore", "You finish. You’re very tired.")
        ),
        ["Sam"]
      ),
      both: at(
        "home",
        "On Friday morning",
        n(
          "You’re worn out. You promised to go today.",
          c("Call and say I can’t come today", "early", "“Rest,” says Sam. “You did a lot this week.”"),
          c("Go, and tell Sam it’s too much", "talk", "“I should have asked for one day,” says Sam."),
          c("Not go, and not call", "empty", "Your phone rings at ten. It’s Sam.")
        )
      ),
      empty: n(
        "“Are you okay?” asks Sam. “We were worried.”",
        c("Tell the truth: I’m tired", "talk", "“I’m glad you’re all right,” says Sam. “Just call me next time.”"),
        c("Text “Sorry, I can’t today”", "early", "“Thanks for letting me know,” Sam writes.")
      ),
      sore: n(
        "Tomorrow is a rest day. Sam asks about next Thursday.",
        c("“Only if I can sit”", "sit", "“You’ll have a chair with your name on it,” says Sam."),
        c("“Tuesdays only, please”", "no", "“Tuesdays it is,” says Sam.")
      ),
      no: end("You help on Tuesdays, and you like it. That’s a real help."),
      sit: end("You fold 200 bags in a chair. Helping can look like that."),
      early: end("You gave the time you had. The pantry is still glad to see you on Tuesday."),
      talk: end("Now it’s Tuesdays again, and one extra day a month. You both wrote it down.")
    }
  );

  add(
    "joinin",
    "out-try",
    "What should I try?",
    "centerhall",
    ["Casey"],
    "Winter list · Swimming $4, Drumming free, Chair yoga $2, Bowling $6.",
    {
      start: n(
        "“Everybody loves bowling,” says Casey at the desk. You’re not so sure.",
        c("Ask to watch a class first", "watch", "“Drumming starts in five minutes,” says Casey. “Sit in the back.”"),
        c("Ask about swimming with a lift", "swim", "“The pool has a lift,” says Casey. “Ask for it at the desk.”", [
          "nolift",
          "“The lift is being fixed,” says Casey. “It will be back in January.”"
        ]),
        c("Pick bowling, like everybody", "bowl", "Casey writes your name down.")
      ),
      nolift: n(
        "No swimming until January.",
        c("Put my name down for January", "wait", "“You’re first on the list,” says Casey."),
        c("Try something else until then", "watch", "“Come and see the drums,” says Casey.")
      ),
      watch: n(
        "Twelve people, twelve drums. It’s loud and happy.",
        c("Join in", "drum", "Someone hands you a drum. There’s no wrong way to hit it."),
        c("Ask for a quieter one", "yoga", "“Chair yoga,” says Casey. “You can hear a pin drop.”"),
        c("Just watch", "watched", "Your foot taps along.")
      ),
      swim: n(
        "You don’t have a swimsuit that fits.",
        c("Ask if I can borrow one", "yoga", "“We don’t have any,” says Casey. “But shorts and a T-shirt are fine for chair yoga.”"),
        c("Go in shorts and a T-shirt", "wet", "“That’s allowed on Tuesdays,” says Casey."),
        c("Buy one first, and come next week", "wait", "The thrift store may have one.")
      ),
      bowl: n(
        "You try bowling. It’s okay. The shoes are strange.",
        c("Go again", "again", "The second time, you laugh more."),
        c("Say “It’s not for me”", "yoga", "“Then it’s not,” says Casey. “Want to see chair yoga?”")
      ),
      drum: end("Your hands tingle all the way home. You’ll be back next week."),
      yoga: end("Nobody minds how far you stretch. You feel looser after."),
      watched: end("You had a good time without joining. Maybe next time, maybe not."),
      wait: end("You have something to look forward to."),
      wet: end("The water is warm. You float for half an hour."),
      again: end("Nobody keeps your score but you, and you don’t have to.")
    }
  );

  add(
    "joinin",
    "out-meeting",
    "Speaking at a town meeting",
    "townhall",
    ["Dana"],
    "Town meeting · Tonight: benches at the bus stops. You have an idea.",
    {
      start: n(
        "A sign says “Want to speak? Write your name on the list. Two minutes each.”",
        c("Put my name on the list", "list", "You’re number four.", ["full", "“The list is full tonight,” says Dana at the desk."]),
        c("Ask for the papers in easy words", "papers", "“I have a short one with pictures,” says Dana."),
        c("Just sit and listen", "listen", "Anyone can listen. You take a chair by the door.")
      ),
      full: n(
        "You came all this way.",
        c("Ask to give my idea in writing", "written", "“They read every one,” says Dana. She gives you a card."),
        c("Ask to be first next month", "month", "“Done,” says Dana. “Your name is on top.”"),
        c("Stay and listen", "listen", "You learn who wants benches, and who doesn’t.")
      ),
      papers: n(
        "Now you know what they’ll talk about.",
        c("Put my name on the list", "list", "You’re number five."),
        c("Keep the paper and listen", "listen", "You mark the part about benches.")
      ),
      list: n(
        "“Number four,” says the woman in front. Everyone looks at you. Your mouth is dry.",
        c("Say my idea", "said", "“People wait a long time,” you say. “Some can’t stand that long.” The room is quiet."),
        c("Play it from my talk board", "said", "Every word is clear. People clap."),
        c("Ask for a minute", "said", "“Take your time,” she says. It takes 30 seconds. Then you’re ready.", [
          "written",
          "“We have to keep going,” she says. “Would you like to write it instead?”"
        ]),
        c("Say “Not tonight”", "pass", "“That’s fine,” she says. “Number five.”")
      ),
      listen: n(
        "A man says “Nobody uses the bus.” You do, every day.",
        c("Raise my hand", "said", "“Yes?” says the woman in front. You tell them about your stop."),
        c("Write it down and hand it in", "written", "Dana puts it with the others."),
        c("Go home. I’ve heard enough", "pass", "You know more than you did this morning.")
      ),
      said: end("They write your idea down. They may do it or not. You were heard."),
      written: end("Your words are in the town’s papers now. Speaking up can be written."),
      month: end("You have a month to get ready. You know what to say already."),
      pass: end("You were there. You can speak next time, or never. It’s still your town.")
    }
  );

  add(
    "joinin",
    "out-vote",
    "Voting my way",
    "townhall",
    ["Jordan"],
    "Voting day · You signed up last month. The letters on the ballot are small.",
    {
      start: n(
        "Jordan, a poll worker, finds your name. He looks at the friend who came with you. “Will you vote for him?” he asks.",
        c("Say “I vote for myself”", "how", "“Of course. I’m sorry,” says Jordan. He turns to you."),
        c("Ask what help I can get", "how", "“A machine that reads it to you, or a person you choose,” says Jordan."),
        c("Go home", "leave", "You’re at the door. You haven’t voted.")
      ),
      how: n(
        "You can choose how to do it.",
        c("Use the machine that reads aloud", "machine", "You put on the headphones. Nobody else can hear.", [
          "notready",
          "“It’s not turned on yet,” says Jordan. “Nobody has asked today.”"
        ]),
        c("Have my friend help me", "friend", "“You can pick who helps,” says Jordan. “Just not your boss.”"),
        c("Fill in the paper by myself", "paper", "You find a table with good light.")
      ),
      notready: n(
        "“Can you use the paper?” she asks.",
        c("“Please turn it on. I’ll wait”", "machine", "It takes eight minutes. You wait in a chair."),
        c("Call the election office", "machine", "“It has to work,” they say. They call Jordan. Ten minutes later, it does."),
        c("Use the paper, with my friend", "friend", "You go to the booth together.")
      ),
      machine: n(
        "It asks about the mayor. You don’t know who you want.",
        c("Skip that one", "cast", "It goes to the next question. That’s allowed."),
        c("Listen to the names again", "cast", "You pick one. You check it at the end."),
        c("Pick one, then change my mind", "cast", "You press “Back” and pick another.")
      ),
      friend: n(
        "Your friend reads the names. “I like the first one,” he says.",
        c("“Please just read. I choose”", "cast", "“You’re right,” he says. He reads the rest and says nothing."),
        c("Ask for someone else to help", "cast", "Two poll workers read it to you. They don’t tell you what to pick."),
        c("Tell him who I want to mark", "cast", "He marks it. You look before it goes in.")
      ),
      paper: n(
        "You marked the wrong one.",
        c("Ask for a new ballot", "cast", "“No problem,” says Jordan. “That’s what they’re for.”"),
        c("Leave that question", "cast", "You don’t have to answer them all.")
      ),
      leave: n(
        "Your friend asks, “Do you want to vote? It’s up to you.”",
        c("Go back in", "how", "Jordan is still there. “Welcome back,” he says to you."),
        c("Ask about voting from home next time", "mail", "“I have a paper about that,” says Jordan."),
        c("Not this time", "nope", "“Okay,” he says. “It’s your choice.”")
      ),
      cast: end("Your vote is in, and it’s private. You never have to say who you picked."),
      mail: end("The election office can tell you how voting by mail works where you live. You can still vote here today, too."),
      nope: end("Voting is your choice, too. The next one is another chance.")
    }
  );

  add(
    "joinin",
    "out-crossing",
    "The light is too short",
    "street",
    ["Nia"],
    "Corner of Oak and Main · 12 seconds to cross. You need about 20.",
    {
      start: n(
        "You’re halfway across, and the light turns red. A car honks.",
        c("Keep going to the other side", "side", "A driver holds up her hand. She waits for you."),
        c("Stop at the island in the middle", "side", "You wait there for the next light."),
        c("Look for another place to cross", "blocks", "You go back to the sidewalk first.")
      ),
      blocks: n(
        "Two blocks down, there’s a light with more time.",
        c("Use that one today", "other", "You cross with time to spare."),
        c("Use it, and tell the town about the fast one", "report", "There’s a form on your phone. You add a picture.")
      ),
      side: n(
        "You’re safe on the other side. Nia saw it. “That light is too fast,” she says.",
        c("Report it to the town", "report", "There’s a form on your phone. You add a picture.", [
          "phone",
          "The form doesn’t work. It says “Try again later.”"
        ]),
        c("Ask Nia if it’s hard for her, too", "together", "“With the stroller? Every day,” says Nia."),
        c("Go another way from now on", "other", "It’s two blocks more, and it feels safer.")
      ),
      phone: n(
        "You still want to tell someone.",
        c("Call the town office", "report", "“Which corner?” they ask. They write it down."),
        c("Ask someone to help me with the form", "report", "It works the second time.")
      ),
      together: n(
        "“If two of us write, they may listen,” says Nia.",
        c("Write it together", "report", "You both put your names on it."),
        c("Ask the shop on the corner, too", "report", "“Oh yes,” says the owner. “I see it every day.” Now there are three names.")
      ),
      report: {
        ...n(
          "You haven’t heard anything.",
          c("Ask politely what’s happening", "fixed", "“It’s on the list for May,” they write. “Thank you for asking.”", [
            "no",
            "“We looked at it,” they write. “We won’t change it this year.”"
          ]),
          c("Wait a bit longer", "slow", "You put a date in your phone: ask again in June.")
        ),
        time: "Four weeks later",
        at: "home",
        with: ["Player"]
      },
      no: n(
        "That isn’t the answer you wanted.",
        c("Ask for something smaller: a sign", "sign", "“That we can do,” they write."),
        c("Tell them at the town meeting", "slow", "Nia comes with you. Two people sign up to help."),
        c("Use the other crossing", "other", "You know the way now.")
      ),
      fixed: end("In May, the light has 22 seconds. Nia waves at you from the other side."),
      slow: end("It isn’t fixed yet. Asking again is fine, and so is taking a break from it."),
      sign: end("A yellow sign goes up: “People need time.” Cars slow down a little."),
      other: end("You found a safer way for today. You can still report it, any time.")
    }
  );

  add(
    "trips",
    "out-visit",
    "Getting to my appointment",
    "bus",
    ["Gus"],
    "Clinic, 2:00 · Bus at 1:20. Bring my card. Ask for the quiet room.",
    {
      start: n(
        "It’s 1:15. You’re at the stop. Your clinic card is still on the kitchen table.",
        c("Go back for it", "back", "You get it. The 1:20 bus is gone. The next one is at 1:40."),
        c("Go without it", "ride", "You get on. You have your ID with you."),
        c("Call the clinic and ask", "ride", "“Your ID is enough,” they say. The bus comes.", [
          "back",
          "“We do need the card,” they say. You go back for it."
        ])
      ),
      back: n(
        "You’ll be about ten minutes late.",
        c("Call and tell them", "ride", "“Thanks. We’ll keep your place,” they say."),
        c("Ask for a later time", "later", "“2:45?” they say. No rush now."),
        c("Say nothing and hurry", "rush", "You run for the bus. You’re out of breath.")
      ),
      ride: at(
        "clinic",
        "At the clinic",
        n(
          "The waiting room is full, and a baby is crying. It’s 2:05.",
          c("Ask for the quiet room", "quiet", "“Of course,” says Dana. “It’s in your notes.”", [
            "noroom",
            "“Someone is in it right now,” says Dana."
          ]),
          c("Tell Dana I’m here, then wait outside", "quiet", "“I’ll wave when it’s your turn,” she says."),
          c("Sit down and wait", "long", "Nobody knows you’re here yet.")
        ),
        ["Dana"]
      ),
      noroom: n(
        "It’s still loud.",
        c("Wait in the hall", "quiet", "“I’ll come and get you,” says Dana."),
        c("Put on my headphones", "quiet", "Dana says she’ll tap the chair next to you.")
      ),
      long: n(
        "It’s 2:30. Other people have gone in.",
        c("Go to the desk and say my name", "quiet", "“Oh! I didn’t see you,” says Dana. “You’re next.”"),
        c("Ask to come back another day", "later", "“I’m sorry about the wait,” says Dana. She gives you Monday at ten.")
      ),
      rush: at(
        "clinic",
        "At ten past two",
        n(
          "“You’re late,” says the person at the desk. “I may have to move you.”",
          c("Ask if there’s still a spot today", "quiet", "“3:15,” they say. “Can you wait?”"),
          c("Take a new day", "later", "“Monday at ten,” they say.")
        ),
        ["Dana"]
      ),
      quiet: n(
        "It’s your turn. “Do you want someone with you?” asks Dana.",
        c("Go in by myself", "alone", "You have your list in your hand."),
        c("Call my friend and put her on speaker", "phoned", "“Hi! I’m here,” says your friend.")
      ),
      alone: end("You got there, you asked for what you need, and you do the talking."),
      phoned: end("Your friend listens and writes things down. You still do the talking."),
      later: end("You have a new time, in your phone and on a card. Moving a visit is normal.")
    }
  );

  add(
    "trips",
    "out-storm",
    "Dark clouds",
    "park",
    ["Rosa", "Drew"],
    "Picnic at noon · The sky is dark. Your phone says “Thunderstorm warning until 2.”",
    {
      start: n(
        "“It’s just a cloud,” says Drew. You hear thunder.",
        c("Say “Let’s go inside now”", "inside", "“Good call,” says Rosa. She packs up.", [
          "argue",
          "“Five more minutes,” says Drew. “I just sat down.”"
        ]),
        c("Show them the warning", "inside", "“Until two,” Drew reads. “Okay. Let’s go.”"),
        c("Stay and hope", "rain", "The first drops fall on the sandwiches.")
      ),
      argue: n(
        "It thunders again, closer.",
        c("Go inside with Rosa", "inside", "Drew looks up. Then he runs after you."),
        c("Say “I don’t feel safe out here”", "inside", "“Oh. Sorry,” says Drew. “Let’s go.”")
      ),
      rain: n(
        "It pours. There’s a big tree, and there’s the center, across the grass.",
        c("Go to the center", "inside", "You’re soaked and laughing. It’s dry in there."),
        c("Stand under the tree", "tree", "“Not under a tree!” calls Rosa. “Lightning!”"),
        c("Get in Rosa’s car", "inside", "The windows fog up. You’re safe in here.")
      ),
      tree: n(
        "Rosa holds the door of the center open.",
        c("Run to the door", "inside", "Everybody’s in. Rosa hands you a towel."),
        c("Get in the car", "inside", "It’s closer. Rosa gets in, too.")
      ),
      inside: n(
        "It’s raining hard. You still have the food.",
        c("Have the picnic on the floor", "floor", "Drew puts the blanket down in the hall."),
        c("Go another day", "another", "“Sunday looks sunny,” says Rosa."),
        c("Go home when it’s over", "home", "At two, the warning ends. You wait half an hour after the last thunder.")
      ),
      floor: end("Someone brings a guitar. It’s the best picnic of the year."),
      another: end("On Sunday, there isn’t one cloud. The sandwiches are better, too."),
      home: end("You waited until it was safe. The park will be there tomorrow.")
    }
  );
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesOutings;
