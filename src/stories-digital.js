/** stories-digital.js — Phone and online, step by step: a new number, being locked out, subscriptions, shopping, group photos, someone who
 * won't stop, computer answers, a slow phone, a parcel message and a lost phone (roadmap items 397–409). Same shape as job-community.js.
 * Every message, code and company is made up. */
const storiesDigital = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, time, with: who });
  const end = text => ({ text, end: true });
  const groups = [
    [
      "digital",
      "Phone and online, step by step",
      "Check who it is, get back in, stop a payment, and take your time.",
      "If a message scares or rushes you, stop. Show it to someone you trust."
    ]
  ];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "digital", title, setting, cast, card, start: "start", nodes });

  add(
    "dg-newnumber",
    "“This is my new number”",
    "home",
    ["Player"],
    "Text from a number you don’t know · “Hi, it’s Nia! New phone. Save this number 😊”",
    {
      start: n(
        "It could be Nia. It could be anyone.",
        c("Call Nia’s old number", "old", "It rings. Nia picks up.", ["off", "“This number is not in use,” says a voice."]),
        c("Ask something only Nia knows", "ask", "“What did we eat on Sunday?” you write."),
        c("Save it as “Nia”", "saved", "You change the number in your phone.")
      ),
      off: n(
        "So her old number is gone. That doesn’t prove who this is.",
        c("Ask something only Nia knows", "ask", "“What did we eat on Sunday?” you write."),
        c("Ask Omar. He knows her, too", "real", "“Yes, she has a new phone,” says Omar. “Same number as yours.”"),
        c("Wait until I see her", "real", "On Tuesday, you ask her. It was her.")
      ),
      old: n(
        "“I don’t have a new phone,” says Nia. “That’s not me.”",
        c("Block the number", "blocked", "It’s gone from your list."),
        c("Show the text to Nia and tell people", "blocked", "“I’ll warn my mom,” says Nia."),
        c("Don’t answer, and leave it there", "left", "It gets no reply from you.")
      ),
      ask: n(
        "The answer comes: “Haha, I forgot! Can you send me $50? I’ll pay you back tonight.”",
        c("“No,” and call Nia", "old", "The real Nia answers right away."),
        c("Stop writing and show it to someone I trust", "blocked", "“That isn’t Nia,” they say. You block it together."),
        c("Send the $50", "paid", "The number says “Thanks!” and then nothing.")
      ),
      saved: {
        ...n(
          "“Nia” writes: “I’m stuck. Can you send me a gift card?”",
          c("Call Nia and hear her voice", "old", "You find her old number in your calls."),
          c("Ask Nia the next time I see her", "old", "“Gift card? No!” says Nia."),
          c("Send it", "paid", "You read the number on the card into the phone.")
        ),
        time: "Two days later"
      },
      paid: n(
        "You have a bad feeling.",
        c("Tell someone I trust", "help", "“You’re not in trouble,” they say. “Let’s call the bank.”"),
        c("Call my bank or the gift card company", "help", "“We’ll see what we can stop,” they say.")
      ),
      real: end("It was Nia. You checked another way first, and she was glad you did."),
      left: end("Two days later, it stops writing. Not answering works, too. Tell someone you trust that you got it."),
      blocked: end("It wasn’t Nia. You checked with a number you already knew. Tell someone you trust, so they can watch for it, too."),
      help: end(
        "You told someone fast, and that helps. The person who lied did wrong, not you. Next time, call the old number first, and tell someone you trust."
      )
    }
  );

  add("dg-locked", "I’m locked out", "home", ["Player"], "Photo app · “Wrong password. You have 2 tries left.”", {
    start: n(
      "You’re sure it was “cactus-banjo.” Or was it “banjo-cactus”?",
      c("Look in my password notebook", "notebook", "There it is, in your own writing.", [
        "old",
        "There’s one in there, but it’s from last year."
      ]),
      c("Press “Forgot password”", "forgot", "“We’ll send a code to your email,” it says."),
      c("Keep guessing", "locked", "“Too many tries. Come back in one hour.”")
    ),
    notebook: n(
      "“Banjo-cactus-7.” You forgot the 7.",
      c("Type it in", "found", "The app opens."),
      c("Type it in, and turn on my fingerprint", "finger", "The app asks for your thumb three times.")
    ),
    old: n(
      "It doesn’t work anymore.",
      c("Press “Forgot password”", "forgot", "“We’ll send a code to your email,” it says."),
      c("Ask someone I trust to sit with me", "forgot", "They sit next to you. You do the typing.")
    ),
    locked: {
      ...n(
        "One hour is over.",
        c("Press “Forgot password” this time", "forgot", "“We’ll send a code to your email,” it says."),
        c("Look for my notebook first", "found", "It was under your pillow.")
      ),
      time: "An hour later"
    },
    forgot: n(
      "The code doesn’t come. Then your phone rings. “This is Photo Help. Read me your code.”",
      c("Hang up", "code", "You didn’t call them. The code comes a minute later.", [
        "spam",
        "You didn’t call them. The code still isn’t there."
      ]),
      c("“I’ll do it myself, thanks”", "code", "“You’ll lose all your photos!” he says. You hang up."),
      c("Read him the code when it comes", "gave", "“Thank you,” he says.")
    ),
    spam: n(
      "You wait. Nothing.",
      c("Look in the spam folder", "code", "There it is, next to an ad for shoes."),
      c("Ask for a new code", "code", "This one comes right away.")
    ),
    code: n(
      "The code is 482 913. The app asks for a new password.",
      c("Make a new one and write it in my notebook", "found", "“Turtle-lemon-drum.” You like it."),
      c("Use the same one I use everywhere", "same", "It’s easy. It’s also easy for others.")
    ),
    gave: {
      ...n(
        "There’s a message: “Your password was changed.” You didn’t do that.",
        c("Use “This wasn’t me” in the app", "back", "It asks you two questions. Then you’re back in."),
        c("Tell someone I trust right now", "back", "You do it together. It takes 20 minutes.")
      ),
      time: "Ten minutes later"
    },
    found: end("You’re in. All your photos are there. The notebook lives in one place now."),
    finger: end("Now your thumb opens it. The notebook is for days when your thumb is wet."),
    same: end("You’re in. If one app gets broken into, someone could try it on the others. You can change it any day."),
    back: end("You’re back in, with a new password. Codes are only for you. Tell someone you trust when anyone asks for one.")
  });

  add("dg-renew", "$9.99, every month", "home", ["Player"], "Bank page · “FitFun $9.99.” In March, April and May. You used it once.", {
    start: n(
      "You thought it was free.",
      c("Look for the first email from FitFun", "terms", "“Free for 7 days. Then $9.99 a month until you cancel.”"),
      c("Open the app and look for “Cancel”", "cancel", "It’s behind three buttons, in small gray letters.", [
        "hidden",
        "You look for ten minutes. You can’t find it."
      ]),
      c("Leave it", "june", "It’s only ten dollars.")
    ),
    terms: n(
      "So that’s what it was. You can stop it.",
      c("Cancel it now", "cancel", "“Are you sure? Here’s one month for half!” it says."),
      c("Think about it. Do I want to use it?", "think", "You try it again on Monday."),
      c("Ask someone I trust to do it with me", "cancel", "They read it out. You press the button.")
    ),
    hidden: n(
      "They don’t make it easy.",
      c("Search “How to cancel FitFun”", "cancel", "Step four was the one you missed."),
      c("Write to them: “Please cancel”", "wrote", "You keep a copy with the date."),
      c("Ask my bank how to stop it", "wrote", "“Tell them first, in writing,” says the bank. “If they don’t stop, call us.”")
    ),
    cancel: n(
      "“We’re sad to see you go! Stay for half price?”",
      c("“No, cancel”", "done", "“Your plan ends on June 4.” You take a picture of it."),
      c("Take the half price", "half", "$5 a month. You put a date in your phone to look at it again."),
      c("Close the app. It’s too much", "unsure", "You’re not sure if it worked.")
    ),
    unsure: {
      ...n(
        "There’s no email from them.",
        c("Do it again, with someone next to me", "done", "This time you get to the last page."),
        c("Write to them: “Please cancel”", "wrote", "You keep a copy with the date.")
      ),
      time: "The next day"
    },
    think: {
      ...n(
        "You used it twice this week.",
        c("Keep it", "half", "You like the stretching one."),
        c("Cancel it", "done", "Twice isn’t enough for ten dollars, you think.")
      ),
      time: "A week later"
    },
    june: {
      ...n(
        "Another $9.99 is gone.",
        c("Do it today, with someone next to me", "cancel", "It takes four minutes with two people."),
        c("Call the bank", "wrote", "“Let’s write to them together,” says the person at the bank.")
      ),
      time: "In June"
    },
    wrote: end("In July, there’s no charge. You had it in writing."),
    done: end("It’s over. You have a picture that shows it."),
    half: end("You decided to pay for it, and now you know that you do.")
  });

  add("dg-shoes", "The $19 shoes", "home", ["Player"], "Ad · “Famous shoes, only $19! Ends in 9 minutes!” They cost $90 in the store.", {
    start: n(
      "A clock counts down next to the shoes.",
      c("Look at the shop first: who are they?", "shop", "No address. No phone number. The shop is two weeks old."),
      c("Look at the last page before I pay", "total", "$19, and $24 for shipping. It comes in eight weeks."),
      c("Buy them quickly", "bought", "You type in your card before the clock runs out.")
    ),
    shop: n(
      "The clock is at two minutes. Then it starts again at nine.",
      c("Close the page", "closed", "The clock was only there to rush you."),
      c("Ask someone I trust what they think", "asked", "“Too good to be true,” they say."),
      c("Look in the thrift store instead", "thrift", "You go on Saturday.")
    ),
    total: n(
      "$43 now. And you can’t send them back.",
      c("Close the page", "closed", "It isn’t $19 at all."),
      c("Write to them: “Can I return them?”", "asked", "Nobody answers."),
      c("Buy them anyway", "bought", "You want them a lot.")
    ),
    bought: {
      ...n(
        "Nothing has come. The website is gone.",
        c("Call my bank or card company", "bank", "“You did right to call,” they say. “We’ll look into it.”", [
          "came",
          "The next day, a box comes. The shoes are too small, and they’re not the ones in the picture."
        ]),
        c("Tell someone I trust", "bank", "“That happened to me, too,” they say. You call the bank together.")
      ),
      time: "Three weeks later"
    },
    came: n(
      "They’re made of thin plastic.",
      c("Take pictures and call my bank", "bank", "“Send us the pictures,” they say."),
      c("Keep them for the garden", "garden", "They’re good for mud.")
    ),
    asked: end("You don’t buy them. A real shop answers, and a real price doesn’t run away."),
    closed: end("Nothing happened, and that’s the point. You still have your money."),
    thrift: end("You find a pair for $15. You try them on first."),
    bank: end("You get your money back in two weeks. Next time, you look at the shop first, and tell someone you trust."),
    garden: end("They cost more than they were worth. You know what to look at now.")
  });

  add(
    "dg-group",
    "Before I post it",
    "park",
    ["Nia", "Drew"],
    "Picnic photo · Five people. Drew has his eyes closed. Nia’s house number is behind her.",
    {
      start: n(
        "It’s a great picture of you.",
        c("Ask everyone first", "asked", "“Yes!” says Drew. “Not me, please,” says Nia.", ["slow", "Drew says yes. Nia doesn’t answer."]),
        c("Send it only to the five of us", "asksfive", "Everyone can see it. Nobody else can."),
        c("Post it for everyone", "posted", "You get 14 hearts in an hour.")
      ),
      asksfive: n(
        "“So nice!” writes Drew. “Can I post it?”",
        c("“Ask everyone first, please”", "five", "Nia says no. Drew doesn’t post it."),
        c("“No, this one is just for us”", "five", "“Okay,” writes Drew.")
      ),
      slow: n(
        "No answer isn’t a yes.",
        c("Wait for Nia", "asked", "In the evening, she writes: “Please not my house number.”"),
        c("Send it only to the five of us", "five", "“Oh, that’s nice,” writes Nia."),
        c("Cut Nia out of it", "cropped", "Now it’s four people and a bit of an elbow.")
      ),
      asked: n(
        "Nia doesn’t want to be in it.",
        c("Cut her out", "cropped", "“Thanks,” says Nia. “That one is fine.”"),
        c("Put a big yellow flower over her", "cropped", "Nia laughs. “I’m a flower now,” she says."),
        c("Pick another photo", "other", "The one with only the sandwiches.")
      ),
      posted: {
        ...n(
          "Nia calls. “My house number is in it! Someone I don’t like can see where I live.”",
          c("Take it down right now", "down", "“Thank you,” says Nia. Her voice is still shaky."),
          c("“I’m sorry. I didn’t see that”", "down", "You take it down while she’s on the phone."),
          c("“But it has 14 hearts!”", "hearts", "“I don’t care about hearts,” says Nia.")
        ),
        time: "An hour later",
        at: "home",
        with: ["Player"]
      },
      hearts: n(
        "It’s quiet on the phone.",
        c("Take it down", "down", "It’s gone. 14 hearts, too."),
        c("Ask her what would be okay", "cropped", "“Without me and without my door,” says Nia. You cut it.")
      ),
      five: end("Five people, one good memory. It doesn’t have to be for everyone."),
      cropped: end("You post it, and everyone in it said yes."),
      other: end("The sandwiches get 20 hearts."),
      down: end("Next time, you ask first and look at what’s behind people. Nia is still your friend.")
    }
  );

  add(
    "dg-stop",
    "He won’t stop writing",
    "home",
    ["Player"],
    "Messages · A man from the game chat. 30 messages today. The last one is mean.",
    {
      start: n(
        "“Answer me!!! You’re so rude.” You haven’t met him.",
        c("Block him", "blocked", "He can’t write to you here anymore.", [
          "newname",
          "Ten minutes later, there’s a new name: “It’s me again.”"
        ]),
        c("Write “Please stop”", "wrote", "“Or what?” he writes."),
        c("Turn off my phone", "off", "It’s quiet.")
      ),
      newname: n(
        "It’s the same man.",
        c("Take a picture of the messages, then block him again", "report", "Now you have it in writing."),
        c("Ask someone I trust for help", "report", "“Don’t delete it,” they say. “Let’s report him.”"),
        c("Leave the game chat for a while", "break", "Your thumbs need a rest anyway.")
      ),
      wrote: n(
        "He writes more, not less.",
        c("Stop answering, and block him", "blocked", "You don’t owe him one more word."),
        c("Show it to someone I trust", "report", "They read it. “This isn’t okay,” they say.")
      ),
      off: {
        ...n(
          "12 more messages. One says he knows your street.",
          c(
            "Show someone I trust right now",
            "report",
            "They call the police number for things that aren’t an emergency. You sit together."
          ),
          c("Report him in the game and block him", "report", "The game asks for pictures. You send three.")
        ),
        time: "The next morning"
      },
      blocked: n(
        "It’s quiet. You still feel shaky.",
        c("Tell someone about it", "told", "“I’m glad you blocked him,” they say."),
        c("Report him, too", "report", "There’s a button: “Report this person.”"),
        c("Go on playing", "break", "Your real friends are online.")
      ),
      report: end("The game closes his account. You don’t have to handle this alone. If he ever says he’ll hurt you, call 911."),
      told: end("You told someone, and you feel lighter. If it starts again, you know what to do."),
      break: end("You play with people who are kind. Blocking isn’t rude.")
    }
  );

  add("dg-answer", "The computer said so", "bus", ["Gus"], "AI helper · “Bus 6 runs until midnight.” It’s 9:50 at night.", {
    start: n(
      "You want to go to a late movie. The helper sounds very sure.",
      c("Look at the bus company’s own page", "page", "“Bus 6: last bus 10:05.”", ["down", "The page doesn’t load."]),
      c("Ask the helper, “Are you sure?”", "sure", "“You’re right, I’m sorry! It runs until 11.” Now there are two answers."),
      c("Go to the movie", "movie", "It’s a good one. It ends at 11:40.")
    ),
    down: n(
      "You have ten minutes to decide.",
      c("Ask the driver", "page", "“Last one is 10:05,” says Gus. “I drive it.”"),
      c("Look at the sign at the stop", "page", "Bus 6, last one: 10:05."),
      c("Call the number on the sign", "page", "“10:05,” says a recorded voice.")
    ),
    sure: n(
      "Midnight or 11? A helper can be wrong and sound right.",
      c("Look at the sign at the stop", "page", "Neither. It’s 10:05."),
      c("Go to the early movie tomorrow", "early", "Then it doesn’t matter which one is right.")
    ),
    page: n(
      "The last bus is at 10:05. The movie starts at ten.",
      c("Go home on the 10:05", "early", "You pick a movie for tomorrow afternoon."),
      c("Stay home and watch one on the couch", "couch", "You make your own popcorn."),
      c("Go to the movie and plan another ride home", "ride", "Your friend says yes: “I’ll get you at 11:45.”")
    ),
    movie: at(
      "street",
      "At 11:45",
      n(
        "The stop is empty. The sign says the last bus was at 10:05.",
        c("Wait inside and call someone I trust", "ride", "“Stay where it’s bright,” they say. “I’m coming.”"),
        c("Ask the worker at the movies for help", "ride", "She calls a taxi and waits with you.")
      )
    ),
    couch: end("No bus, no line, and you can stop the movie when you like."),
    early: end("You check the times on the real page the next day. The movie is at three, and so is the popcorn."),
    ride: end("You get home safely. Now you check times with the people who run the bus.")
  });

  add("dg-draft", "It wrote it for me", "library", ["Morgan"], "AI helper · “Write a letter to my landlord. My heater is broken.”", {
    start: n(
      "It writes: “I am furious. I will not pay rent until this is fixed!” That isn’t how you feel.",
      c("Read it out loud", "read", "“Furious? Not paying?” That’s not you at all."),
      c("Tell it: “Friendlier. I will pay my rent”", "second", "It writes a new one.", [
        "worse",
        "It writes: “I am so sorry to bother you with my tiny problem.” Now it’s too soft."
      ]),
      c("Send it", "sent", "It’s quick. You press send.")
    ),
    worse: n(
      "First too angry, now too sorry.",
      c("Take the good parts and write the rest myself", "own", "Three sentences. They’re all true."),
      c("Ask Morgan to look at it with me", "own", "“What do you want him to do?” asks Morgan. “Fix it by Friday,” you say.")
    ),
    read: n(
      "What do you want to say?",
      c("Change the parts that aren’t true", "own", "You cross out two lines."),
      c("Write it in my own words", "own", "“My heater is broken. It’s cold. Please come this week.”"),
      c("Call him. I don’t need a letter", "called", "“Your heater? Why didn’t you say so!” he says."),
      c("Start again with the helper", "second", "You tell it what you want this time.")
    ),
    second: n(
      "“Dear Mr. Lee, my heater has been broken since Tuesday, May 6.” It broke on Thursday.",
      c("Fix the day", "own", "It made up the date. You put in the right one."),
      c("Send it. It’s good enough", "sent", "You don’t see the wrong day.")
    ),
    sent: {
      ...n(
        "Your landlord calls. He sounds upset. “What is this letter?”",
        c("“A computer wrote it. I didn’t check it”", "fixed", "“Oh,” he says. “So, what’s wrong?” You tell him."),
        c("“I’m sorry. My heater is broken”", "fixed", "“That I can fix,” he says.")
      ),
      time: "The next day",
      at: "home",
      with: ["Player"]
    },
    called: end("It takes two minutes. He comes on Thursday. Sometimes your own voice is quicker."),
    own: end("It sounds like you, and it’s true. The helper is a tool. You’re the one who sends it."),
    fixed: end("He comes on Friday. Next time, you read it out loud first.")
  });

  add(
    "dg-slow",
    "My phone is so slow",
    "home",
    ["Player"],
    "Phone · “Storage almost full.” Pictures won’t open. A pop-up says “VIRUS! Call now!”",
    {
      start: n(
        "The pop-up blinks and beeps.",
        c("Close it, and turn the phone off and on", "on", "The beeping stops. It’s still slow.", [
          "again",
          "The pop-up comes back when you open the browser."
        ]),
        c("Call the number on it", "call", "“This is Phone Security,” says a man. “I need your password to fix it.”"),
        c("Show it to someone I trust", "on", "“That’s an ad that lies,” they say. “Your phone is just full.”")
      ),
      again: n(
        "It’s a page in your browser, not your phone.",
        c("Close all the pages in the browser", "on", "Now it’s gone for good."),
        c("Ask at the phone shop", "shop", "“We see this every day,” says the woman at the shop.")
      ),
      call: n(
        "He wants you to put in a new app, too.",
        c("Hang up", "on", "He calls back three times. You block the number."),
        c("Give him the password", "gave", "The arrow on your screen starts to move by itself.")
      ),
      gave: n(
        "That isn’t right.",
        c("Turn the phone off and get help from someone I trust", "shop", "You go to the phone shop together."),
        c("Call my bank from another phone", "shop", "“Good thinking,” they say. “We’ll watch your account.” Then you go to the shop.")
      ),
      on: n(
        "“Storage almost full.” You have 6,000 pictures.",
        c("Save my pictures somewhere else first, then delete", "saved", "It takes an hour. Nothing gets lost."),
        c("Delete old videos", "deleted", "You press “Delete all” by mistake."),
        c("Leave it. Slow is okay", "slowok", "It opens the talk board. That’s what you need most."),
        c("Ask at the phone shop", "shop", "They have a machine that does it in ten minutes.")
      ),
      deleted: n(
        "Your cousin’s wedding is gone.",
        c("Look in “Recently deleted”", "saved", "There it is. You have 30 days to bring things back."),
        c("Stop, and ask someone", "saved", "“Don’t panic,” they say. “It’s in the bin.”")
      ),
      slowok: end("You can fix it another day. The pop-up is gone, and that was the part that mattered."),
      saved: end("Your phone is quick again, and your pictures are in two places."),
      shop: end("They clean it up and set a new password with you. If a pop-up tells you to call, don’t. Tell someone you trust.")
    }
  );

  add(
    "dg-parcel",
    "Your parcel is waiting",
    "home",
    ["Player"],
    "Text · “Your parcel can’t be delivered. Pay $1.99 here: parcel-now.example”",
    {
      start: n(
        "You did order a lamp last week.",
        c("Look at my order in the shop’s own app", "checked", "“Your lamp comes on Friday.” Nothing about $1.99.", [
          "today",
          "“Your lamp comes today.” Hmm. That fits."
        ]),
        c("Tap the link", "link", "A page asks for your card number."),
        c("Delete it", "deleted", "If it’s real, they’ll put a note on your door.")
      ),
      checked: n(
        "So the text isn’t from the shop.",
        c("Delete it and block the number", "app", "Gone."),
        c("Show it to someone I trust first", "app", "“I got the same one!” they say.")
      ),
      today: n(
        "It comes today. The text could be real.",
        c("Call the delivery company. I look up the number myself", "app", "“We never ask for money by text,” they say."),
        c("Wait for the doorbell", "bell", "At three, there’s a knock."),
        c("Pay the $1.99, just in case", "paid", "It’s only two dollars.")
      ),
      link: n(
        "Only $1.99. But they want the whole card number, and your birthday.",
        c("Close it", "app", "You open the shop’s app instead."),
        c("Type it in", "paid", "“Thank you!” it says.")
      ),
      paid: {
        ...n(
          "There’s a new charge: $240.",
          c("Call the number on the back of my card", "bank", "“We’ll stop the card and send a new one,” they say."),
          c("Tell someone I trust", "bank", "“Let’s call right now,” they say.")
        ),
        time: "That evening"
      },
      deleted: n(
        "You still wonder about your lamp.",
        c("Look in the shop’s app", "app", "“Friday,” it says. Good."),
        c("Do nothing", "bell", "On Friday, the bell rings.")
      ),
      app: end("The text was a trick. You checked with the shop, not with the text. Tell someone you trust, so they know about it, too."),
      bell: end("There’s your lamp. Nobody asks for $1.99. The text was a trick. Tell someone you trust about it."),
      bank: end(
        "You get your money back, and a new card. It happens to a lot of people, and it isn’t your fault. Next time, look in the shop’s app, and tell someone you trust."
      )
    }
  );

  add("dg-gone", "I left my phone on the bus", "street", ["Player"], "Bus stop · The bus drives away. Your pocket is empty.", {
    start: n(
      "Your phone has your bank app, your photos and your bus pass.",
      c("Ask someone if I can call my phone", "ring", "It rings and rings.", [
        "answer",
        "“Hello?” says a voice. “I found this on the bus.”"
      ]),
      c("Go to the bus office", "office", "“Bus 9? I’ll radio the driver,” says the woman at the window."),
      c("Go home and think", "home", "You know the way without the map.")
    ),
    ring: n(
      "Nobody picks up.",
      c("Use “Find my phone” on another device", "find", "A dot moves along Main Street. It’s still on the bus."),
      c("Call the bus company", "office", "“We’ll look when it gets back,” they say.")
    ),
    answer: n(
      "“Do you want to come and get it?” he asks.",
      c("“Can you give it to the driver?”", "office", "“Sure,” he says."),
      c("“Let’s meet in the café with my friend”", "backnow", "You, your friend, and a kind man with your phone."),
      c("Go to his house alone", "think", "He gives you an address. You stop and think.")
    ),
    think: n(
      "You don’t know him.",
      c("Ask to meet at the bus office", "backnow", "“No problem,” he says. “I’m near there.”"),
      c("Bring someone I trust", "backnow", "You go together, and meet him in front of the bank.")
    ),
    home: at(
      "home",
      "At home",
      n(
        "Your phone is out there. It isn’t locked.",
        c("Lock it from my computer", "find", "“This phone is lost. Please call 555-0148,” it says on the screen now."),
        c("Ask someone I trust to help", "find", "You sit at their computer. You find the page together.")
      )
    ),
    find: n(
      "It’s locked now. The dot has stopped at the bus garage.",
      c("Go there in the morning", "backnow", "It’s in a box with nine umbrellas."),
      c("Erase it from here", "erased", "“Are you sure? This can’t be undone.” You’re sure."),
      c("It’s been two days. Tell my bank and my phone company", "safe", "“We’ll turn off the number,” they say.")
    ),
    office: n(
      "“Come back at five,” says the woman. “If it’s there, we’ll have it.”",
      c("Come back at five", "backnow", "She holds it up before you say a word."),
      c("Lock it in the meantime", "find", "She lets you use her computer.")
    ),
    backnow: end("You have it back. Tonight, you turn on the lock and “Find my phone.”"),
    erased: end("It’s empty now, wherever it is. Your pictures were saved online. You start fresh with your cousin’s old phone."),
    safe: end("You get an old phone from your cousin, with your own number. Your pictures were saved online.")
  });
  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesDigital;
