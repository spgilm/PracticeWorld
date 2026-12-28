/** stories-jobs.js — Five more job tracks, and stories about moving up and moving on (roadmap items 163 and 167). Same shape as job-community.js. */
const storiesJobs = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, ...choices) => ({ text, choices });
  const end = text => ({ text, end: true });
  const groups = [["moving", "Moving up, moving on", "More hours, a raise, giving notice, losing a job and starting over."]];
  /** Job tracks: id, name, goal, routine in My day, setting, people. */
  const tracks = [
    ["libraryjob", "Library helper", "Shelve books, help people find things and keep a calm room.", "library-shift", "library", ["Jordan"]],
    [
      "laundryjob",
      "Laundry attendant",
      "Sort, wash and fold, and keep each person’s things apart.",
      "laundry-shift",
      "laundromat",
      ["Rosa"]
    ],
    ["gardenjob", "Garden center worker", "Water plants, load carts and help shoppers.", "garden-shift", "garden", ["Ray"]],
    [
      "hospitaljob",
      "Hospital food service",
      "Match each tray to the right person and keep food safe.",
      "hospital-shift",
      "kitchen",
      ["Mei"]
    ],
    [
      "recyclejob",
      "Recycling sorter",
      "Sort safely, wear your gear and stop the line when you need to.",
      "recycling-shift",
      "sortline",
      ["Kwame"]
    ]
  ];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, group, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group, title, setting, cast, card, start: "start", nodes });

  // ── Library helper ──
  add("lib-shelve", "libraryjob", "Where does this book go?", "library", ["Jordan"], "Cart · 14 books · Each has a sticker on its side.", {
    start: n(
      "One book’s sticker is torn. You can’t read it.",
      c("Ask Jordan where it goes", "ask", "Jordan looks it up. “It’s a cookbook. Shelf 12.”"),
      c("Put it on a “not sure” shelf and keep going", "later", "You finish the rest of the cart first."),
      c("Put it anywhere", "any", "Now no one can find that book.")
    ),
    any: n(
      "A man asks for that same cookbook.",
      c("Tell Jordan what I did", "ask", "Jordan helps you find it. “Thanks for telling me.”"),
      c("Help him look for it", "found", "It takes ten minutes, but you find it together.")
    ),
    ask: n(
      "Jordan asks if you’d like to learn to look books up.",
      c("Say “Yes, show me”", "learn", "You scan the book. The shelf number comes up."),
      c("Say “Maybe next week”", "fine", "Jordan says, “Any time.”")
    ),
    later: n(
      "Three books are on the “not sure” shelf.",
      c("Take them all to Jordan at once", "fine", "Jordan sorts them with you in two minutes."),
      c("Ask Jordan to show me how to look them up", "learn", "You scan the first one. The shelf number comes up.")
    ),
    learn: end("You have a new skill. Now you can fix a torn sticker yourself."),
    fine: end("Every book is in its place. Asking kept the shelves right."),
    found: end("You fixed it. Next time, a “not sure” shelf will save you the walk.")
  });
  add(
    "lib-loud",
    "libraryjob",
    "Someone is loud in the library",
    "library",
    ["Alex", "Jordan"],
    "Rule · Quiet voices in the reading room.",
    {
      start: n(
        "Alex is talking loudly on the phone in the reading room. People look up.",
        c("Say “There’s a phone room down the hall”", "room", "Alex says, “Oh, sorry!” and gets up."),
        c("Get Jordan", "jordan", "Jordan comes with you."),
        c("Shout “Be quiet!”", "shout", "Now everyone looks at you.")
      ),
      shout: n(
        "Your face feels hot.",
        c("Say sorry, then point to the phone room", "room", "Alex nods and goes."),
        c("Get Jordan", "jordan", "Jordan talks with Alex in a quiet voice.")
      ),
      room: n(
        "Alex asks if the phone room costs money.",
        c("Say “No, it’s free”", "done", "Alex smiles and closes the door."),
        c("Say “I’ll find out”", "check", "You ask at the desk. It’s free.")
      ),
      jordan: n(
        "Jordan says, “Next time you can tell them about the phone room.”",
        c("Practice the words with Jordan", "words", "“There’s a phone room down the hall.” You say it twice."),
        c("Say “I’d like you to do it”", "check", "Jordan says, “That’s okay. Come get me.”")
      ),
      done: end("You told Alex what to do, not just what to stop. That works well."),
      check: end("Finding out or asking for help is part of the job."),
      words: end("Now you have words ready for next time.")
    }
  );
  add("lib-story", "libraryjob", "Helping at story hour", "library", ["Priya"], "Saturday · 10:00 · Story hour for families.", {
    start: n(
      "Twenty children are here. It’s noisy. You’re in charge of the chairs.",
      c("Set the chairs in rows, like the picture", "rows", "Two rows of ten. It looks just right."),
      c("Wear my headphones while I set up", "phones", "It’s easier to think now."),
      c("Leave, because it’s loud", "leave", "Priya looks around for you.")
    ),
    leave: n(
      "You’re in the hall. It’s quiet.",
      c("Tell Priya I need a break", "break", "Priya says, “Take five. I’ll start.”"),
      c("Put on headphones and go back", "phones", "Now it’s not so loud.")
    ),
    rows: n(
      "A child sits on the floor and cries.",
      c("Get the grown-up who came with the child", "grown", "Her dad picks her up."),
      c("Get Priya", "grown", "Priya finds the child’s dad.")
    ),
    phones: n(
      "Priya waves at you. She needs something.",
      c("Lift one side to hear her", "hear", "“Can you hand out the paper stars?” You can."),
      c("Point to my card: “Please write it down”", "card", "Priya writes, “Hand out stars, please.”")
    ),
    break: end("You told Priya, so she knew where you were. Then you came back."),
    grown: end("You got the right person. You don’t have to fix it yourself."),
    hear: end("Every child has a star. You found a way to work in a loud room."),
    card: end("Writing works well in a noisy place.")
  });

  // ── Laundry attendant ──
  add("laun-mix", "laundryjob", "Whose shirt is this?", "laundromat", ["Rosa"], "Two orders · Tag 41 is red. Tag 42 is blue.", {
    start: n(
      "A blue shirt is on the table. It has no tag.",
      c("Check the list for a blue shirt", "list", "Tag 42 has “1 blue shirt.”"),
      c("Ask Rosa", "rosa", "Rosa says, “Let’s look at the list.”"),
      c("Put it with tag 41", "wrong", "Later a customer says, “This isn’t mine.”")
    ),
    wrong: n(
      "The customer is holding the blue shirt.",
      c("Say sorry and find the right order", "fix", "You put it with tag 42. Their order is all right now."),
      c("Get Rosa", "fix", "Rosa helps you fix both orders.")
    ),
    list: n(
      "You found it. Now, what about the tag?",
      c("Pin a new tag 42 on the shirt", "tagged", "Now it can’t get lost again."),
      c("Fold it and put it in bag 42", "bag", "The bag is full and right.")
    ),
    rosa: n(
      "You read the list together.",
      c("Find it: tag 42, one blue shirt", "tagged", "Rosa hands you a new tag."),
      c("Ask Rosa what to do when a tag falls off", "bag", "“Check the list. Then come to me.”")
    ),
    fix: end("You fixed it and said sorry. That’s what customers remember."),
    tagged: end("Each person gets their own things back. That’s the most important part."),
    bag: end("You used the list, not a guess.")
  });
  add("laun-pocket", "laundryjob", "Something in the pocket", "laundromat", ["Rosa", "Omar"], "Rule · Check each pocket before you wash.", {
    start: n(
      "You check a pocket and find a $20 bill.",
      c("Put it in an envelope with the tag number", "envelope", "You write “Tag 18, $20” on it."),
      c("Give it to Rosa", "rosa", "Rosa says, “Thank you. Let’s write it down.”"),
      c("Put it in my own pocket", "keep", "It feels wrong. It’s not your money.")
    ),
    keep: n(
      "You can still make it right.",
      c("Give it to Rosa now", "rosa", "Rosa says, “Thank you for bringing it to me.”"),
      c("Put it in an envelope with the tag number", "envelope", "You write “Tag 18, $20” on it.")
    ),
    envelope: n(
      "Omar comes for his order. It’s tag 18.",
      c("Hand him the envelope", "omar", "Omar laughs. “I looked everywhere for this!”"),
      c("Ask Rosa to hand it to him", "boss", "Rosa tells Omar that you found it.")
    ),
    rosa: n(
      "Rosa asks which order it came from.",
      c("Show her tag 18", "boss", "Rosa calls Omar right away."),
      c("Say “I forgot to look”", "learn", "You and Rosa find it on the list.")
    ),
    omar: end("Omar tells his friends about this place. Honest work is good for everyone."),
    boss: end("Rosa knows she can trust you with people’s things."),
    learn: end("Next time, keep the clothes and the money together until you write it down.")
  });
  add("laun-machine", "laundryjob", "The washer is making a noise", "laundromat", ["Rosa"], "Washer 6 · A loud bang, bang, bang.", {
    start: n(
      "Washer 6 is banging. It’s moving on the floor.",
      c("Press the red stop button", "stop", "It slows down and stops."),
      c("Move away and get Rosa", "rosa", "Rosa presses the red stop button."),
      c("Open the door while it spins", "open", "The door is locked. Good. That could hurt you.")
    ),
    open: n(
      "It’s still banging.",
      c("Press the red stop button", "stop", "It slows down and stops."),
      c("Get Rosa", "rosa", "Rosa presses the red stop button.")
    ),
    stop: n(
      "Now it’s quiet.",
      c("Put a “Do not use” sign on it", "sign", "No one will use it by mistake."),
      c("Tell Rosa which one it is", "told", "Rosa says, “Good. Never fix it by yourself.”")
    ),
    rosa: n(
      "Rosa opens it. A heavy rug is all on one side.",
      c("Ask how to stop that next time", "learn", "“Put rugs in the big washer at the back.”"),
      c("Help her move the rug", "told", "You lift it together, one on each end.")
    ),
    sign: end("You stopped it and kept others safe."),
    told: end("You got help with a machine. That’s the rule, and it’s a good one."),
    learn: end("Now you know which washer to use for rugs.")
  });

  // ── Garden center worker ──
  add("gard-water", "gardenjob", "Too much water?", "garden", ["Ray"], "List · Water the ferns. Do not water the cactuses.", {
    start: n(
      "You’re watering plants. You see the cactuses. The soil looks very dry.",
      c("Check the list", "list", "It says, “Do not water the cactuses.”"),
      c("Feel the soil and ask Ray", "ray", "Ray says, “They like to be dry. You have good eyes.”"),
      c("Water them, too", "wet", "Ray says, “Oh! They don’t like that.”")
    ),
    wet: n(
      "Ray isn’t angry.",
      c("Ask how to help them", "sun", "“Put them in the sun. They’ll dry out.”"),
      c("Say sorry and read the list again", "list", "Ray says, “It happens. The list helps.”")
    ),
    list: n(
      "Next are the ferns. How much water?",
      c("Water until it comes out of the bottom", "ferns", "The ferns look happy."),
      c("Ask Ray to show me one", "ferns", "Ray shows you with the first pot.")
    ),
    ray: n(
      "Ray asks if you’d like a sign for them.",
      c("Make a sign: “No water, please”", "sign", "You draw a drop with a line through it."),
      c("Ask what other plants like to be dry", "sun", "Ray shows you a whole shelf of them.")
    ),
    ferns: end("You followed the list, and the plants got what they need."),
    sign: end("Your sign helps the next person, too."),
    sun: end("You learned something about plants today.")
  });
  add("gard-load", "gardenjob", "Heavy bags of soil", "garden", ["Drew", "Ray"], "Bag of soil · 40 pounds · Two people or a cart.", {
    start: n(
      "A shopper, Drew, has four heavy bags of soil. Drew asks you to load them in the car.",
      c("Get the flat cart", "cart", "The bags roll right to the car."),
      c("Ask Ray to lift with me", "ray", "Ray takes one end. “On three.”"),
      c("Lift one by myself, fast", "fast", "Your back pulls. Stop.")
    ),
    fast: n(
      "You put the bag down.",
      c("Tell Ray my back hurts", "hurt", "Ray says, “Sit down. Let’s write it down, just in case.”"),
      c("Get the cart for the rest", "cart", "The cart does the hard work.")
    ),
    cart: n(
      "At the car, you need to lift them in.",
      c("Bend my knees and ask Drew to help", "safe", "One, two, three, up."),
      c("Ask Ray for help", "safe", "You and Ray lift each bag together.")
    ),
    ray: n(
      "Two bags are in. You feel tired.",
      c("Say “I need a short rest”", "rest", "You both drink some water."),
      c("Get the cart for the last two", "safe", "That was easier.")
    ),
    hurt: end("You told someone right away. That is how you get better."),
    safe: end("Drew’s soil is in the car, and your back is fine."),
    rest: end("Resting is part of lifting safely.")
  });
  add("gard-ask", "gardenjob", "A question I can’t answer", "garden", ["Lena"], "A shopper asks, “Will this grow in the shade?”", {
    start: n(
      "Lena holds up a plant. “Will this grow in the shade?” You don’t know.",
      c("Read the tag on the plant", "tag", "The tag has a picture of half a sun."),
      c("Say “I’m not sure. Let’s ask Ray”", "ray", "You walk over to Ray together."),
      c("Say “Yes” so she’s happy", "yes", "Lena is about to buy six of them.")
    ),
    yes: n(
      "You’re not sure it’s true.",
      c("Say “Wait, let me check for you”", "tag", "You read the tag. It has a picture of half a sun."),
      c("Get Ray before she pays", "ray", "Ray says, “This one needs sun.”")
    ),
    tag: n(
      "Half a sun means some sun and some shade.",
      c("Show Lena the tag", "show", "Lena says, “My yard is all shade.”"),
      c("Ask Ray to tell us more", "ray", "Ray says, “It needs four hours of sun.”")
    ),
    ray: n(
      "Lena’s yard is all shade.",
      c("Ask Ray which plants like shade", "ferns", "Ray points to the ferns. Lena takes three."),
      c("Walk Lena to the shade plants", "ferns", "“These are lovely!” she says."),
      c("Ask Ray to teach me the signs on the tags", "learn", "A sun, half a sun, and a cloud. That’s easy to remember.")
    ),
    show: end("The tag told the truth, so you could, too."),
    ferns: end("“I’m not sure. Let’s find out” is a great answer at work."),
    learn: end("Now you can read the tags for the next shopper.")
  });

  // ── Hospital food service ──
  add(
    "hosp-tray",
    "hospitaljob",
    "The right tray for the right person",
    "clinic",
    ["Mei", "Walt"],
    "Tray card · Room 12 · Walt · No milk.",
    {
      start: n(
        "You bring lunch to room 12. The card says, “No milk.” There’s a cup of milk on the tray.",
        c("Stop and take the tray back", "back", "Mei says, “Thank you. Milk makes him very sick.”"),
        c("Ask Mei before I go in", "back", "Mei looks at the card and takes the milk off."),
        c("Take off the milk and go in", "off", "Wait. Did the milk spill on anything?")
      ),
      off: n(
        "You see a wet spot next to the bread.",
        c("Take it back for a new tray", "back", "Mei makes a new one."),
        c("Show Mei the wet spot", "back", "Mei says, “Good eyes. We’ll start over.”")
      ),
      back: n(
        "The new tray is right. You go to room 12.",
        c("Ask “What’s your name, please?”", "name", "“Walt.” It matches the card."),
        c("Look at the name on his wristband", "name", "It says Walt. It matches the card."),
        c("Put it down and leave", "check", "You didn’t check his name.")
      ),
      check: n(
        "There are two beds in the room.",
        c("Go back and ask his name", "name", "“Walt.” It matches the card."),
        c("Ask the nurse", "nurse", "The nurse says, “Yes, that’s Walt.”"),
        c("Tell Mei I forgot to check", "mei", "Mei walks back with you. It is Walt.")
      ),
      name: end("Right person, right tray. You kept Walt safe."),
      mei: end("You told Mei right away. Next time, ask the name before you put the tray down."),
      nurse: end("You checked before he ate. That’s what matters.")
    }
  );
  add("hosp-sick", "hospitaljob", "I woke up sick", "home", ["Mei"], "6:00 in the morning · My shift starts at 7.", {
    start: n(
      "You have a fever and you feel sick. You serve food to sick people.",
      c("Call Mei and say I’m sick", "call", "Mei says, “Thank you for calling early. Stay home.”"),
      c("Go to work, because they need me", "go", "At the door, Mei looks at you. “Are you sick?”"),
      c("Go back to sleep and tell no one", "sleep", "At 7:15 your phone rings. It’s Mei.")
    ),
    go: n(
      "Your face is hot.",
      c("Say yes and go home", "rest", "Mei says, “Thank you for telling me. Get well.”"),
      c("Say “I didn’t want to let you down”", "rest", "Mei says, “Staying home helps people here.”")
    ),
    sleep: n(
      "Mei was worried about you.",
      c("Say “I’m sick. I should have called”", "rest", "Mei says, “Next time, call before 6:30. Feel better.”"),
      c("Text Mei that I’m sick", "text", "Mei writes back, “Okay. Please call next time.”")
    ),
    call: n(
      "Mei asks if you’ll be in tomorrow.",
      c("Say “I’ll call you tonight”", "plan", "Mei writes it down."),
      c("Ask when it’s safe to come back", "plan", "“When the fever is gone for a whole day.”")
    ),
    rest: end("You go back to bed. Sick people stay safer when you rest at home."),
    text: end("A call is better, but a text is better than nothing."),
    plan: end("You called early and made a plan. That’s a worker people can count on.")
  });
  add("hosp-sad", "hospitaljob", "Someone is sad in room 9", "clinic", ["Rosa", "Mei"], "Room 9 · Rosa hasn’t eaten her lunch.", {
    start: n(
      "You come to pick up Rosa’s tray. She hasn’t eaten. She’s crying.",
      c("Say “I’m sorry you’re having a hard day”", "kind", "Rosa says, “Thank you, dear.”"),
      c("Tell the nurse", "nurse", "The nurse says, “I’m glad you told me.”"),
      c("Take the tray and leave", "leave", "In the hall, you think about her.")
    ),
    leave: n(
      "She didn’t eat. Someone needs to know.",
      c("Tell the nurse", "nurse", "The nurse says, “I’m glad you told me.”"),
      c("Tell Mei", "nurse", "Mei goes with you to the nurse.")
    ),
    kind: n(
      "Rosa says, “I’m not hungry.”",
      c("Ask “May I leave the soup for later?”", "soup", "She nods. “That’s nice of you.”"),
      c("Tell the nurse she didn’t eat", "nurse", "The nurse writes it down and goes in."),
      c("Stay and listen for a minute", "listen", "Rosa tells you about her garden.")
    ),
    nurse: n(
      "The nurse asks you not to talk about Rosa with others.",
      c("Say “Okay. It’s private”", "private", "The nurse smiles. “You’ve got it.”"),
      c("Ask why", "private", "“People here have a right to keep things private.”")
    ),
    soup: end("A few kind words can change someone’s day."),
    private: end("You were kind, you told the nurse, and you kept it private."),
    listen: end("Rosa eats half her soup. Remember to tell the nurse how much she ate.")
  });

  // ── Recycling sorter ──
  add("recy-gear", "recyclejob", "No gloves today?", "sortline", ["Kwame"], "Gear · Gloves, vest, safety glasses, ear covers.", {
    start: n(
      "Your gloves have a hole. The line starts in two minutes.",
      c("Ask Kwame for new gloves", "new", "Kwame hands you a new pair."),
      c("Tell Kwame I can’t start yet", "new", "Kwame says, “Right. Gloves first.”"),
      c("Work without gloves", "none", "Kwame stops you. “There’s broken glass on this line.”")
    ),
    none: n(
      "Kwame isn’t angry. He looks worried.",
      c("Put on new gloves", "new", "These fit well."),
      c("Ask where the spare gloves are", "spare", "Kwame shows you the blue box by the door."),
      c("Ask to do a different job until I have gloves", "swap", "Kwame asks you to stack boxes for now.")
    ),
    new: n(
      "Now you have gloves. What else?",
      c("Check: vest, glasses, ear covers", "ready", "All there. Kwame gives a thumbs up."),
      c("Ask Kwame to check me", "ready", "“Vest, glasses, ears. You’re good.”"),
      c("Ask where the spare gloves are", "spare", "Kwame shows you the blue box by the door.")
    ),
    ready: end("You’re safe and ready. The line can wait two minutes."),
    swap: end("You kept working and stayed safe. After lunch you have new gloves."),
    spare: end("Now you can fix it yourself next time.")
  });
  add("recy-stop", "recyclejob", "The big red button", "sortline", ["Kwame", "Andre"], "Rule · Anyone can stop the line.", {
    start: n(
      "Andre’s sleeve is caught in the moving belt!",
      c("Hit the big red button", "stop", "The belt stops right away."),
      c("Yell “Stop!”", "yell", "Kwame hears you and hits the button."),
      c("Try to pull his arm", "pull", "That could hurt you both. The button is right there.")
    ),
    pull: n(
      "The belt is still moving.",
      c("Hit the big red button", "stop", "The belt stops right away."),
      c("Yell “Stop!”", "yell", "Kwame hears you and hits the button.")
    ),
    stop: n(
      "It’s quiet. Andre is breathing fast.",
      c("Stay with Andre while Kwame comes", "okay", "Andre’s arm is fine. His sleeve is ripped."),
      c("Start the belt again", "wait", "Kwame says, “Not yet! I check it first.”")
    ),
    yell: n(
      "Kwame looks at you both.",
      c("Tell him what I saw", "okay", "Kwame writes it down. “You spoke up fast.”"),
      c("Ask to practice with the red button", "practice", "Kwame turns it on, and you press it. Now you know how it feels.")
    ),
    okay: end("Andre says, “You saved my arm.” No one is ever in trouble for stopping the line."),
    wait: end("Kwame checks everything. Then he starts it. That’s his job, not yours."),
    practice: end("Next time your hand will know what to do.")
  });
  add(
    "recy-needle",
    "recyclejob",
    "Something sharp on the line",
    "sortline",
    ["Kwame"],
    "Rule · Never touch needles. Stop and tell someone.",
    {
      start: n(
        "There’s a needle on the belt. It’s coming toward you.",
        c("Stop the line", "stop", "The belt stops. The needle is right in front of you."),
        c("Step back and call Kwame", "kwame", "Kwame stops the line."),
        c("Pick it up fast", "touch", "Stop! Even with gloves, it can go through.")
      ),
      touch: n(
        "You didn’t touch it yet.",
        c("Stop the line", "stop", "The belt stops."),
        c("Step back and call Kwame", "kwame", "Kwame stops the line.")
      ),
      stop: n(
        "What now?",
        c("Call Kwame and point", "kwame", "Kwame comes with a special box and long tongs."),
        c("Tell the person next to me not to touch it", "warn", "They step back, too. Then Kwame comes.")
      ),
      kwame: n(
        "Kwame puts it in a hard yellow box.",
        c("Ask what to do if one ever pokes me", "poke", "“Wash it, tell me right away, and see a doctor.”"),
        c("Go back to work", "done", "The line starts again.")
      ),
      warn: end("You kept two people safe."),
      poke: end("Good question. Now you know the plan."),
      done: end("You did just what the rule says.")
    }
  );

  // ── Moving up, moving on ──
  add("more-hours", "moving", "Asking for more hours", "store", ["Walt"], "I work 12 hours a week. I’d like 20.", {
    start: n(
      "You want more hours. How will you ask Walt?",
      c("Ask “Can we talk for five minutes today?”", "talk", "Walt says, “Sure. After lunch.”"),
      c("Ask in front of customers", "busy", "Walt says, “Not right now. I’m helping someone.”"),
      c("Check how it changes my benefits first", "benefits", "You call a benefits counselor. They tell you what to watch for.")
    ),
    busy: n(
      "You can try again.",
      c("Ask Walt for a good time", "talk", "“After lunch is good.”"),
      c("Write him a note", "talk", "Walt reads it. “Let’s talk after lunch.”")
    ),
    benefits: n(
      "Now you know how many hours are safe for you.",
      c("Ask Walt for 18 hours", "yes", "Walt says, “I can do that starting next month.”"),
      c("Ask Walt to talk about it", "talk", "“Sure. After lunch.”")
    ),
    talk: n(
      "Walt asks why you want more hours.",
      c("Say “I’m always on time, and I’d like to learn more”", "yes", "Walt says, “That’s true. Let me look.”"),
      c("Say “I need more money”", "maybe", "Walt says, “I get that. We’re full right now.”"),
      c("Offer to cover for people who are out", "cover", "Walt says, “That would really help. I’ll call you first.”")
    ),
    yes: end("You asked at a good time and said why. You start the new hours next month."),
    cover: end("You get two extra shifts this month. That shows Walt you want more hours."),
    maybe: end("Not now doesn’t mean never. Ask Walt when to check again.")
  });
  add("ask-raise", "moving", "Asking for a raise", "office", ["Pat"], "I’ve worked here for two years. My pay is the same.", {
    start: n(
      "You want to be paid more. What do you do first?",
      c("Write down three things I do well", "list", "On time. Trained two people. No mistakes in the mail."),
      c("Practice with my job coach", "list", "You practice two times. It gets easier."),
      c("Tell Pat “Pay me more or I quit”", "quit", "Pat’s face gets stiff. “Do you want to quit?”")
    ),
    quit: n(
      "You don’t want to quit.",
      c("Say “No. May I start again?”", "list", "Pat smiles a little. “Yes. Tell me more.”"),
      c("Ask to talk tomorrow", "list", "You go home and write down what you do well.")
    ),
    list: n(
      "You sit down with Pat. You show your list.",
      c("Say “I’d like to talk about a raise”", "answer", "Pat reads the list. “This is really good.”"),
      c("Ask how raises work here", "review", "Pat says, “We look at pay each March.”")
    ),
    answer: n(
      "Pat says, “I can give you 50 cents more an hour.”",
      c("Say “Thank you”", "yes", "It starts with your next pay."),
      c("Ask “Could it be a dollar?”", "half", "Pat thinks. “I can do 75 cents.”")
    ),
    review: end("You put March on your calendar. Keep your list until then."),
    yes: end("You asked, and you got a raise."),
    half: end("Asking for more was okay. You met in the middle.")
  });
  add("new-task", "moving", "A new task", "kitchen", ["Morgan"], "Morgan wants to teach you the grill.", {
    start: n(
      "Morgan says, “You’re great with dishes. Want to try the grill?”",
      c("Say “Yes, if you show me each step”", "learn", "Morgan gets an apron for you."),
      c("Ask if I can watch first", "watch", "You watch for a day. You make a list of steps."),
      c("Say “No, I like dishes”", "no", "Morgan says, “Okay! You’re the best at it.”")
    ),
    learn: n(
      "It’s hot, and there’s a lot to do at once.",
      c("Say “I need to go slower”", "slow", "Morgan says, “One burger at a time.”"),
      c("Use a picture list of the steps", "slow", "You tape it up where you can see it.")
    ),
    watch: n(
      "You see that the grill is loud and hot.",
      c("Try it on a quiet day", "slow", "On Monday there are only three orders."),
      c("Tell Morgan it’s not for me", "no", "Morgan says, “I’m glad you looked first.”")
    ),
    no: n(
      "Morgan asks if there is something else you want to learn.",
      c("Say “I’d like to make salads”", "salad", "You start on Wednesday."),
      c("Say “Not right now”", "happy", "Morgan says, “Tell me if that changes.”")
    ),
    slow: end("By Friday you can make burgers on your own."),
    salad: end("You said no to one thing and yes to another. Both are fine."),
    happy: end("You like your job as it is. That’s a good thing to know.")
  });
  add("give-notice", "moving", "Leaving a job the right way", "office", ["Pat"], "I got a new job! It starts in three weeks.", {
    start: n(
      "You got a new job. How do you tell Pat?",
      c("Tell Pat in person, two weeks before", "tell", "Pat says, “I’m sad to lose you. When is your last day?”"),
      c("Write a short letter", "letter", "“My last day will be June 14. Thank you for teaching me.”"),
      c("Just stop coming", "stop", "On Monday, Pat calls. “Are you okay?”")
    ),
    stop: n(
      "Pat was worried.",
      c("Tell Pat the truth and say sorry", "tell", "Pat says, “Thank you for telling me. When is your last day?”"),
      c("Ask my job coach to help me call", "tell", "You call together. Pat asks about your last day.")
    ),
    tell: n(
      "You tell Pat the date.",
      c("Ask “May I list you as a reference?”", "reference", "Pat says, “Yes. I’ll say good things.”"),
      c("Offer to teach the new person", "teach", "Pat says, “That would help so much.”")
    ),
    letter: n(
      "Pat reads it and shakes your hand.",
      c("Ask about my last paycheck", "pay", "“It comes on the 21st, like always.”"),
      c("Say thank you to my coworkers", "teach", "They bring a cake on your last day.")
    ),
    reference: end("You left kindly, and now you have a reference."),
    teach: end("People will remember how you left."),
    pay: end("Good question. Write the date down and check that it comes.")
  });
  add(
    "let-go",
    "moving",
    "I lost my job",
    "office",
    ["Pat", "Robin"],
    "Next steps · Ask why · Last paycheck · Tell my coach · Ask about benefits.",
    {
      start: n(
        "Pat says, “I’m sorry. We have to let you go. Friday is your last day.”",
        c("Ask why", "why", "Pat says, “The store is losing money. You did good work.”"),
        c("Say “I need a minute”", "minute", "Pat waits. You breathe."),
        c("Walk out", "out", "You sit at the bus stop. Your hands are shaking.")
      ),
      minute: n(
        "You feel a lot of things at once.",
        c("Ask when I get my last paycheck", "paid", "“Next Friday, by mail.” You write it down."),
        c("Ask why", "why", "Pat says, “The store is losing money. You did good work.”")
      ),
      out: n(
        "You don’t have to go back in today.",
        c("Call Robin, my job coach", "robin", "Robin says, “I’m so sorry. I’ll come meet you.”"),
        c("Go home and rest", "rest", "You eat something and lie down.")
      ),
      why: n(
        "You want to remember this, so you write it down.",
        c("Ask for a letter that says I did good work", "paid", "Pat writes one that day."),
        c("Call Robin, my job coach", "robin", "Robin says, “I’m so sorry. Let’s make a plan.”")
      ),
      paid: end("You asked good questions on a hard day. Next, tell your coach and ask about benefits."),
      robin: end("You and Robin make a list: benefits, resume, and one place to apply."),
      rest: end("Rest first. Tomorrow you can call Robin and ask about your last paycheck.")
    }
  );
  add("start-over", "moving", "Starting over", "home", ["Robin"], "It’s been three weeks since my last job.", {
    start: n(
      "You’ve sent in four forms. No one has called. You feel like giving up.",
      c("Tell Robin how I feel", "feel", "Robin says, “This part is hard for everyone.”"),
      c("Send in one more today", "one", "You send one to the library."),
      c("Stop looking", "stop", "A week goes by. The days feel long.")
    ),
    stop: n(
      "Robin calls to check on you.",
      c("Say “I don’t want to look right now”", "break", "Robin says, “A break is okay. How about Monday?”"),
      c("Say “Help me start again”", "feel", "Robin comes over with coffee.")
    ),
    feel: n(
      "Robin asks what you liked about your last job.",
      c("Say “I liked helping people find things”", "fit", "Robin says, “Have you thought about the library?”"),
      c("Say “I liked that it was quiet”", "fit", "Robin makes a list of quiet jobs.")
    ),
    one: n(
      "Two days later, the library calls.",
      c("Answer and set a time to meet", "call", "“Thursday at 10?” You say yes."),
      c("Let it go to voicemail and call back with Robin", "call", "You call back in an hour. “Thursday at 10?”")
    ),
    break: end("Rest is part of it. You have a day to start again."),
    fit: end("Now you’re looking for a job that fits you, not just any job."),
    call: end("You have an interview. It took five tries, and that’s normal.")
  });

  return { groups, tracks, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesJobs;
