/** stories-town.js — Stories for the bank, the thrift store, the train station and the ride service (roadmap items 127 and 128). Same shape as job-community.js. */
const storiesTown = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, ...choices) => ({ text, choices });
  const end = text => ({ text, end: true });
  const groups = [
    ["bankbranch", "Bank", "Opening an account, putting in cash, asking about a fee and a lost card."],
    ["thrift", "Thrift store", "Finding your size, checking for damage, the changing room and giving things away."],
    ["station", "Train station", "Tickets, platforms, late trains and a quiet corner."],
    ["rides", "Ride service", "Booking a door-to-door ride, waiting, canceling and a ride that doesn’t come."]
  ];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, group, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group, title, setting, cast, card, start: "start", nodes });

  // ── Bank ──
  add("bank-open", "bankbranch", "Opening my own account", "bank", ["Omar"], "Bring · Photo ID · Proof of address · Money to start.", {
    start: n(
      "Omar works at the bank. He asks, “What kind of account do you want?” You’re not sure.",
      c("Say “I don’t know. What are the kinds?”", "kinds", "Omar draws two boxes: one for spending, one for saving."),
      c("Ask for one with no monthly fee", "kinds", "Omar nods. “Good question. I have one like that.”"),
      c("Say “The best one”", "guess", "Omar starts to fill out a form. You don’t know what it’s for.")
    ),
    guess: n(
      "You want to know what you’re signing.",
      c("Say “Wait. Please explain it first”", "kinds", "Omar puts down his pen. “Of course.”"),
      c("Ask if someone can come with me tomorrow", "later", "Omar gives you a paper to take home.")
    ),
    kinds: n(
      "Omar says, “Do you want your own account, or one you share with someone?”",
      c("Say “My own”", "card", "Omar types your name. “It’s your money, and you’re in charge.”"),
      c("Ask what sharing means", "share", "“Both people can take money out,” Omar says."),
      c("Ask for a savings account, too", "two", "Omar opens both. “One to spend, one to save.”"),
      c("Say “I’ll think about it”", "later", "Omar gives you a paper to take home.")
    ),
    share: n(
      "You think about who you trust.",
      c("Get my own account", "card", "Omar says, “You can change it later.”"),
      c("Talk to someone before I decide", "later", "Omar says, “That’s smart.”")
    ),
    card: end("You have an account and a card. Keep your PIN in your head, not in your wallet."),
    two: end("You have two accounts. Money you don’t want to spend goes in the second one."),
    later: end("You took the paper home. There’s no hurry to open an account.")
  });
  add("bank-cash", "bankbranch", "Putting in cash", "bank", ["Lena"], "I have $60 in cash from my birthday.", {
    start: n(
      "There is a line. A man behind you stands very close.",
      c("Say “Please give me some space”", "space", "He steps back. “Sorry.”"),
      c("Hold my money inside my bag", "space", "No one can see how much you have."),
      c("Count my money out loud", "loud", "People look at your money.")
    ),
    loud: n(
      "You feel uneasy now.",
      c("Put it away until it’s my turn", "space", "You close your bag."),
      c("Ask the guard to stand near me", "space", "The guard nods and moves closer.")
    ),
    space: n(
      "It’s your turn. Lena counts the money. “That’s $50.” You thought it was $60.",
      c("Say “Please count it again with me”", "count", "You count together. Two bills were stuck. It’s $60!"),
      c("Say “Okay” and leave", "leave", "On the bus, you still think it was $60.")
    ),
    leave: n(
      "You want to be sure.",
      c("Go back or call with my receipt", "call", "Lena checks her drawer. “You’re right. I’m so sorry.”"),
      c("Ask someone to help me call", "call", "You call together. Lena finds the $10.")
    ),
    count: n(
      "Lena says, “Do you want a receipt?”",
      c("Say yes, and check the number", "done", "It says $60.00."),
      c("Ask her to show me my balance", "balance", "She writes it on a small paper.")
    ),
    done: end("You counted with her and kept the receipt."),
    balance: end("You know what you have. Keep that paper private."),
    call: end("Banks can fix a mistake. The receipt helps.")
  });
  add("bank-fee", "bankbranch", "What is this fee?", "bank", ["Omar"], "My bank paper says: “Fee $35.00.”", {
    start: n(
      "There’s a $35 fee on your paper. You don’t know why.",
      c("Take the paper to the bank and ask", "ask", "Omar looks. “You spent more than you had. The bank charged a fee.”"),
      c("Ask someone I trust to read it with me", "read", "It says you had $12 and spent $20."),
      c("Throw the paper away", "toss", "Next month there is another fee.")
    ),
    toss: n(
      "That’s $70 now.",
      c("Go to the bank and ask", "ask", "Omar looks. “You spent more than you had. The bank charged a fee.”"),
      c("Call the number on the paper", "ask", "A person tells you why. “You spent more than you had.”")
    ),
    read: n(
      "Now you know why.",
      c("Ask the bank to take the fee off", "off", "Omar says, “It’s your first time. I can take it off.”"),
      c("Ask how to stop it from happening again", "alert", "Omar turns on a message for when you have less than $25.")
    ),
    ask: n(
      "You didn’t know that could happen.",
      c("Ask “Can you take it off this time?”", "off", "Omar says, “It’s your first time. Yes.”"),
      c("Ask “Can my card just say no instead?”", "no", "Omar changes it. Now the card stops when the money is gone.")
    ),
    off: end("It never hurts to ask. You got your $35 back."),
    alert: end("Now you’ll get a message before you run low."),
    no: end("Your card will say no before there’s a fee. That works for many people.")
  });
  add("bank-lost", "bankbranch", "I lost my bank card", "street", ["Taylor"], "Bank card · Not in my wallet.", {
    start: n(
      "You look in your wallet. Your bank card is gone.",
      c("Call the bank right away", "call", "“I’ll turn that card off now,” a woman says."),
      c("Turn the card off in my bank app", "app", "You press “Lock my card.” It’s done."),
      c("Look for it for two days", "two", "Someone used it to buy gas.")
    ),
    two: n(
      "It’s not too late.",
      c("Call the bank now", "call", "“I’ll turn it off. You may get that money back,” she says."),
      c("Ask Taylor to help me call", "call", "Taylor dials, and you talk.")
    ),
    app: n(
      "Then you find the card in your coat!",
      c("Unlock it in the app", "found", "It works again right away."),
      c("Ask Taylor to check that I did it right", "found", "Taylor says, “You did it.”")
    ),
    call: n(
      "She asks where to send a new card.",
      c("Give my address", "mail", "“It’ll come in about a week.”"),
      c("Ask if I can pick it up at the bank", "pick", "“Yes. Bring your ID.”")
    ),
    found: end("Locking it first kept your money safe while you looked."),
    mail: end("You may need cash for a few days. Ask the bank how to get some."),
    pick: end("You get a new card and a new PIN. The old card doesn’t work anymore.")
  });

  // ── Thrift store ──
  add("thrift-size", "thrift", "Finding my size", "thriftstore", ["Rosa"], "Coats · $8 each · Sizes are mixed up.", {
    start: n(
      "You find a warm coat. The tag with the size is gone.",
      c("Try it on", "try", "It fits, but it’s hard to close."),
      c("Hold it next to my own coat", "match", "It’s a little smaller than yours."),
      c("Buy it without checking", "buy", "At home, you can’t lift your arms.")
    ),
    buy: n(
      "You still have the receipt.",
      c("Take it back and ask", "rule", "Rosa says, “You can trade it for something else.”"),
      c("Give it to a friend who is smaller", "gift", "Your friend loves it.")
    ),
    try: n(
      "Rosa asks, “How does it feel?”",
      c("Say “Too tight. Do you have a bigger one?”", "bigger", "Rosa finds a green one."),
      c("Look for another one myself", "bigger", "You find a green one at the end of the rack.")
    ),
    match: n(
      "You want a bigger one.",
      c("Ask Rosa for help", "bigger", "Rosa finds a green one."),
      c("Come back on another day", "later", "Rosa says new things come on Tuesdays.")
    ),
    bigger: end("The green one closes, and you can move your arms. $8 well spent."),
    rule: end("You trade it for a warmer one. Next time, try it on first."),
    gift: end("That was kind. Next time, try it on in the store."),
    later: end("Thrift stores change each week. There’s no need to hurry.")
  });
  add("thrift-damage", "thrift", "Is it broken?", "thriftstore", ["Andre"], "Lamp · $5 · “As is” means you can’t bring it back.", {
    start: n(
      "You find a lamp for $5. A sticker says, “As is.”",
      c("Ask Andre what “as is” means", "ask", "“It means you can’t bring it back, even if it’s broken.”"),
      c("Plug it in to see if it works", "plug", "You find the test plug by the desk."),
      c("Pay for it now", "pay", "At home, it doesn’t turn on.")
    ),
    pay: n(
      "The sticker said “As is.”",
      c("Ask Andre if he can help anyway", "kind", "Andre says, “I can’t take it back. But try a new bulb.”"),
      c("Ask someone to look at it with me", "kind", "It just needs a new bulb!")
    ),
    ask: n(
      "Now you know the rule.",
      c("Test it before I pay", "plug", "There’s a plug by the desk."),
      c("Look for cracks and loose wires", "wires", "The cord is cut. You can see the wire.")
    ),
    plug: n(
      "The light comes on!",
      c("Check the cord, too", "wires", "Near the bottom, the cord is cut. You can see the wire."),
      c("Buy it", "good", "Andre wraps it in paper.")
    ),
    wires: n(
      "A cut cord can start a fire.",
      c("Put it back and tell Andre", "tell", "Andre takes it off the shelf. “Thank you.”"),
      c("Pick another lamp", "good", "This one has a good cord, and it works.")
    ),
    kind: end("It was only the bulb. Next time, test it in the store."),
    tell: end("You kept someone else safe, too."),
    good: end("You checked first. Your $5 lamp works.")
  });
  add("thrift-room", "thrift", "The changing room", "thriftstore", ["Mei"], "Changing room · 4 things at a time.", {
    start: n(
      "You want to try on a shirt. There’s a curtain, not a door.",
      c("Ask Mei which room is free", "free", "Mei points to the last one."),
      c("Say “Hello? Is someone in here?” first", "free", "No one answers. It’s empty."),
      c("Open the curtain", "open", "A woman says, “Hey! I’m in here!”")
    ),
    open: n(
      "You didn’t mean to do that.",
      c("Close it and say “I’m so sorry”", "free", "“It’s okay,” she says. Mei shows you a free one."),
      c("Step back and tell Mei", "free", "Mei says, “It happens. This one is free.”")
    ),
    free: n(
      "You try on the shirt. You can’t reach the buttons in the back.",
      c("Ask my support person to help me", "help", "They come in when you say it’s okay."),
      c("Ask Mei for a shirt with a zipper", "zip", "Mei finds one that’s easy."),
      c("Leave it. Pick another shirt", "zip", "You pick one with no buttons."),
      c("Take my time with the buttons", "slow", "It takes five minutes. You get them all.")
    ),
    help: end("You picked who helps you. That’s the right way to do it."),
    zip: end("Clothes should be easy for you. You found one that is."),
    slow: end("No one hurried you. The shirt looks great.")
  });
  add("thrift-give", "thrift", "Giving things away", "thriftstore", ["Omar"], "Donations · Clean · Not broken · Monday to Friday.", {
    start: n(
      "You have a bag of old clothes to give away.",
      c("Check the pockets first", "pockets", "You find $3 and your bus pass!"),
      c("Wash them first", "clean", "They smell nice now."),
      c("Leave the bag outside at night", "night", "It rains on them.")
    ),
    night: n(
      "The clothes are wet.",
      c("Take them home and wash them", "clean", "You try again on Monday."),
      c("Ask Omar what to do", "clean", "Omar says, “Wash them and bring them back when we’re open.”")
    ),
    pockets: n(
      "One shirt has a big hole.",
      c("Ask Omar if they want it", "rag", "“We use those for cleaning,” Omar says."),
      c("Keep it out of the bag", "done", "The rest are in good shape.")
    ),
    clean: n(
      "Omar takes the bag. “Do you want a receipt?”",
      c("Say yes", "receipt", "He writes down what you gave."),
      c("Say no thank you", "done", "Omar says, “Thank you for thinking of others!”")
    ),
    rag: end("Even a shirt with a hole can help."),
    receipt: end("Some people use it for taxes. You can keep it with your papers."),
    done: end("Someone will be warm because of you.")
  });

  // ── Train station ──
  add(
    "train-ticket",
    "station",
    "Buying a train ticket",
    "trainstation",
    ["Kwame"],
    "To Lakeview · $6 one way · $3 with a disability card.",
    {
      start: n(
        "The ticket machine has a lot of buttons. There’s a line behind you.",
        c("Go to the window and ask a person", "window", "Kwame says, “Where are you going?”"),
        c("Let people go first and take my time", "slow", "Now no one is waiting. You can read each button."),
        c("Press buttons fast", "fast", "It says $42. That’s not right.")
      ),
      fast: n(
        "You haven’t paid yet.",
        c("Press “Cancel” and start again", "slow", "The first page comes back."),
        c("Go to the window", "window", "Kwame says, “Let’s do it together.”")
      ),
      slow: n(
        "It asks: “One way or round trip?”",
        c("Pick round trip. I’m coming back today", "round", "It says $12."),
        c("Ask someone who works here what it means", "window", "“One way is just going. Round trip is going and coming back.”")
      ),
      window: n(
        "Kwame says, “Do you have a disability card? It’s half price.”",
        c("Show my card", "half", "Kwame gives you a ticket for $6 round trip."),
        c("Ask how I get one", "card", "Kwame gives you the form.")
      ),
      round: end("You have your ticket. Ask at the window about half price next time."),
      half: end("You saved $6. Always ask about the lower price."),
      card: end("You paid the full price today. With the card, the next trip costs less.")
    }
  );
  add("train-platform", "station", "Which platform?", "trainstation", ["Nia"], "Board · Lakeview · 10:20 · Platform 4.", {
    start: n(
      "The board says your train is on platform 4. You’re at platform 2.",
      c("Follow the signs to platform 4", "four", "There’s an elevator and a long hall."),
      c("Ask someone in a uniform", "ask", "“Take the elevator, then turn left.”"),
      c("Get on the train that’s here", "wrong", "The doors are about to close.")
    ),
    wrong: n(
      "A voice says, “This train goes to Hill City.”",
      c("Get off before the doors close", "ask", "You step off. A woman in a uniform helps you."),
      c("Ask the person by the door", "ask", "“Lakeview? That’s platform 4!” You step off.")
    ),
    four: n(
      "Just then, a voice says something fast. The board changes.",
      c("Look at the board again", "change", "It says platform 5 now."),
      c("Ask someone what the voice said", "change", "“The Lakeview train is on platform 5 now.”")
    ),
    ask: n(
      "At platform 4, a train comes in.",
      c("Check the sign on the train", "right", "It says Lakeview."),
      c("Ask “Is this the train to Lakeview?”", "right", "“Yes, it is!”"),
      c("Ask the woman to wait with me", "together", "She waits until you’re on the train.")
    ),
    change: end("You looked again, and you’re at the right place. Boards can change."),
    right: end("You checked before you got on. You’re on your way."),
    together: end("You had help all the way to your seat. You can ask for that each time.")
  });
  add("train-late", "station", "The train is late", "trainstation", ["Jordan"], "Board · Lakeview · LATE 40 minutes.", {
    start: n(
      "Your train is 40 minutes late. Jordan is waiting for you in Lakeview.",
      c("Text Jordan", "text", "Jordan writes, “No problem! I’ll come later.”"),
      c("Walk back and forth", "walk", "It helps a little. Your chest is still tight."),
      c("Go home", "home", "You start to leave. Then you think about Jordan.")
    ),
    home: n(
      "Jordan doesn’t know.",
      c("Call Jordan and decide together", "text", "Jordan says, “I can wait. Do you want to?”"),
      c("Tell Jordan I’m not coming today", "notoday", "Jordan says, “That’s okay. How about Saturday?”")
    ),
    walk: n(
      "The station is loud.",
      c("Find the quiet corner", "corner", "It’s by the window. You put on your headphones."),
      c("Text Jordan", "text", "Jordan writes, “No problem! I’ll come later.”")
    ),
    text: n(
      "You have 40 minutes.",
      c("Get a snack and listen to music", "corner", "You pick a pretzel."),
      c("Set a timer so I don’t miss it", "timer", "You set it for 30 minutes.")
    ),
    corner: end("The time went by. You hear, “Lakeview, platform 4.”"),
    timer: end("Your phone buzzes, and you walk to the platform with time to spare."),
    notoday: end("It’s okay to change your mind when plans change.")
  });
  add("train-loud", "station", "Too much noise", "trainstation", ["Lena"], "My card · “Loud places are hard for me.”", {
    start: n(
      "A train comes in with a loud screech. You cover your ears. People push past.",
      c("Step back by the wall", "wall", "No one pushes you there."),
      c("Put on my headphones", "phones", "It’s quieter right away."),
      c("Sit down on the floor", "floor", "A woman in a uniform, Lena, comes over.")
    ),
    wall: n(
      "You can breathe now. Your train comes in ten minutes.",
      c("Look for the quiet room", "quiet", "A sign has a picture of an ear with a line through it."),
      c("Ask Lena for help", "floor", "Lena sees your hands on your ears.")
    ),
    phones: n(
      "You still feel shaky.",
      c("Count ten slow breaths", "breathe", "One… two… three…"),
      c("Look for the quiet room", "quiet", "A sign has a picture of an ear with a line through it.")
    ),
    floor: n(
      "Lena asks, “Do you need help?”",
      c("Show my card", "quiet", "Lena reads it. “There’s a quiet room. I’ll show you.”"),
      c("Say “It’s too loud”", "quiet", "Lena says, “There’s a quiet room. I’ll show you.”"),
      c("Say “I just need a minute”", "breathe", "Lena stands close by and says nothing."),
      c("Ask Lena to help me get on first", "first", "Lena takes you to the door before the others.")
    ),
    quiet: end("The room has soft lights and a chair. Lena will tell you when your train comes."),
    breathe: end("It got smaller. You did that yourself."),
    first: end("You get a seat by the window before it gets busy. Ask for this at any station.")
  });

  // ── Ride service ──
  add("ride-book", "rides", "Booking a ride", "home", ["Pat"], "Call by 4:00 the day before · Say where, when and what I need.", {
    start: n(
      "You need a ride to the doctor tomorrow. Your visit is at 10. Pat answers the phone.",
      c("Say where, when, and that I use a ramp", "window", "Pat types it in. “We’ll come between 9:00 and 9:30.”"),
      c("Ask for a ride at 10:00", "ten", "Pat says, “Is that when you leave, or when your visit is?”"),
      c("Wait and call in the morning", "late", "In the morning Pat says, “I’m sorry. It’s too late for today.”")
    ),
    late: n(
      "Your visit is in two hours.",
      c("Call the doctor and pick a new day", "newday", "They find a time on Thursday."),
      c("Ask someone to drive me", "drive", "Your neighbor says yes.")
    ),
    ten: n(
      "You need to be there at 10.",
      c("Say “My visit is at 10”", "window", "Pat says, “Then we’ll come between 9:00 and 9:30.”"),
      c("Ask Pat what time I should pick", "window", "Pat says, “Between 9:00 and 9:30 works well.”")
    ),
    window: n(
      "Pat asks, “Do you need a ride home, too?”",
      c("Say “Yes, at 11:30”", "both", "Pat reads it all back to you."),
      c("Say “Yes, but I don’t know when I’ll be done”", "call", "Pat says, “Call us when you’re ready. We’ll come within an hour.”")
    ),
    both: end("You booked both ways. Write the times on your calendar."),
    call: end("You have a plan for both ways. Keep the phone number with you."),
    newday: end("Now you can call the ride service today for Thursday."),
    drive: end("You got there. Next time, call the day before.")
  });
  add(
    "ride-wait",
    "rides",
    "Waiting for my ride",
    "leasing",
    ["Player", "Morgan"],
    "Pick-up · Between 9:00 and 9:30 · The driver waits 5 minutes.",
    {
      start: n(
        "It’s 8:55. Your ride can come from 9:00 to 9:30.",
        c("Wait by the front door with my things", "door", "You can see the street from here."),
        c("Stay upstairs until 9:30", "up", "At 9:10 your phone rings. “I’m outside!”")
      ),
      up: n(
        "The driver waits five minutes.",
        c("Say “I’m coming down now” and go", "made", "You get there with one minute left."),
        c("Forget to answer the phone", "missed", "When you look outside, the van is gone.")
      ),
      door: n(
        "It’s 9:20. No van yet. Morgan says hi and wants to show you a video upstairs.",
        c("Say “After my trip! I’m waiting for my ride”", "made", "Two minutes later, the van comes."),
        c("Go up for a minute", "missed", "From the window you see the van drive away.")
      ),
      missed: n(
        "The van is gone.",
        c("Call and ask if they can come back", "back", "Pat says, “I’ll ask the driver. Stay by the door.”"),
        c("Call the doctor to say I’ll be late", "tell", "They say, “Thank you for calling. Come when you can.”")
      ),
      made: end("You were ready when the van came."),
      back: end("The driver comes back in 15 minutes. Next time, stay by the door."),
      tell: end("You told them. Then you call for another ride.")
    }
  );
  add(
    "ride-cancel",
    "rides",
    "I don’t need the ride",
    "home",
    ["Pat"],
    "Cancel at least 2 hours before · 3 missed rides means a warning.",
    {
      start: n(
        "You feel sick. Your ride comes in three hours.",
        c("Call now and cancel", "ok", "Pat says, “Thanks for telling us. Feel better.”"),
        c("Go back to sleep", "sleep", "The van comes, and no one is there."),
        c("Ask someone to call for me", "ok", "They call while you rest.")
      ),
      sleep: n(
        "Later you get a letter. “You missed a ride.”",
        c("Call and tell them I was sick", "told", "Pat says, “I’ll write that down.”"),
        c("Ask what happens after three", "rule", "Pat says, “You may not get rides for a while.”")
      ),
      ok: n(
        "Pat asks about your ride home.",
        c("Cancel that one, too", "both", "Pat takes both off the list."),
        c("Book the same ride for next week", "next", "Pat has the same time on Tuesday.")
      ),
      told: end("They took the mark off because you were sick. Calling helped."),
      rule: end("Now you know the rule. A quick call keeps your rides safe."),
      both: end("Another person can use that van now. That was kind."),
      next: end("You canceled and made a new plan in one call.")
    }
  );
  add("ride-noshow", "rides", "My ride didn’t come", "street", ["Player"], "Pick-up · Between 2:00 and 2:30 · Now it’s 2:45.", {
    start: n(
      "It’s 2:45. Your ride home was for 2:00 to 2:30. It’s cold.",
      c("Go back inside and call", "call", "It’s warm in here. Pat answers."),
      c("Start walking home", "walk", "It’s four miles, and there’s no sidewalk."),
      c("Keep waiting outside", "cold", "At 3:00 your hands hurt.")
    ),
    walk: n(
      "This isn’t safe.",
      c("Go back and call", "call", "Pat answers."),
      c("Call someone I trust", "friend", "They say, “Go inside. I’m on my way.”")
    ),
    cold: n(
      "You need to warm up.",
      c("Go inside and call", "call", "Pat answers."),
      c("Ask someone inside for help", "call", "A worker lets you use the phone.")
    ),
    call: n(
      "Pat says, “The van broke down. Another one will come in 30 minutes.”",
      c("Ask Pat to call me when it’s close", "wait", "You sit where you can see the door."),
      c("Ask how I can make a complaint", "complain", "Pat gives you a number and says sorry.")
    ),
    wait: end("The new van comes at 3:20. You get home warm and safe."),
    friend: end("You get a ride home. Tomorrow you can call about the van."),
    complain: end("You have a right to tell them it’s not okay. It can help the next person, too.")
  });
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesTown;
