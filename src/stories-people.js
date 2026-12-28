/** stories-people.js — Stories about dating and consent, bullying, police and first responders, family, and choosing a home
 * (roadmap items 154–157 and 159). Same shape as job-community.js. Everyone in the dating stories is an adult. */
const storiesPeople = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, ...choices) => ({ text, choices });
  const end = text => ({ text, end: true });
  const groups = [
    ["dating", "Dating and consent", "For adults. Asking, hearing yes or no, staying safe and breaking up kindly."],
    ["bullying", "Bullying and harassment", "Say stop, get away, and keep telling until someone helps."],
    [
      "helpers",
      "Police and first responders",
      "Stay calm, show your card and ask for a support person.",
      "These stories can feel scary. You can stop at any time. Rules are different in each place, and this is not legal advice."
    ],
    ["family", "Family life", "Saying no, asking for more say, and loving people you don’t agree with."],
    ["myhome", "Choosing where I live", "Meeting a roommate, asking questions and making a home your own."]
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
      ...(group === "helpers" || group === "bullying" ? { quiet: true } : {})
    });

  // ── Dating and consent ──
  add("ask-kiss", "dating", "Asking before a kiss", "park", ["Sofia"], "Second date · You and Sofia had a good time.", {
    start: n(
      "You’re walking with Sofia. You would like to kiss her.",
      c("Ask “May I kiss you?”", "answer", "Sofia stops and thinks."),
      c("Ask if I can hold her hand", "hand", "Sofia smiles and puts her hand in yours. That’s a yes to holding hands.", {
        mood: { Sofia: "happy" }
      }),
      c("Lean in without asking", "lean", "Sofia steps back fast. She looks upset.", { mood: { Sofia: "worried" } })
    ),
    answer: n(
      "Sofia says, “I’m not sure.” Not sure is not a yes.",
      c("Say “That’s okay. We don’t have to”", "kind", "Sofia relaxes. “Thank you for asking.”", { mood: { Sofia: "happy" } }),
      c("Ask again right away", "push", "Sofia looks down. Now she feels pushed.")
    ),
    hand: n(
      "At her door, you think about a kiss.",
      c("Ask “May I kiss you?”", "yes", "Sofia says, “Yes. On the cheek.”"),
      c("Say “Good night. I had fun”", "night", "Sofia says, “Me too. Call me.”")
    ),
    lean: n(
      "Sofia says, “You didn’t ask me.”",
      c("Say “I’m sorry. I should have asked”", "sorry", "Sofia says, “Thank you for saying that.”"),
      c("Step back and give her space", "sorry", "She breathes out. You say you’re sorry.")
    ),
    push: n(
      "You see that she is not happy.",
      c("Stop and say “I hear you. No kiss”", "kind", "Sofia nods. You keep walking."),
      c("Say good night", "night", "You both go home. You think about what she said.")
    ),
    kind: end("You asked, she wasn’t sure, and you stopped. That makes you safe to be with."),
    yes: end("She said yes to a kiss on the cheek. So that’s what you did, and no more."),
    night: end("A good date doesn’t need a kiss."),
    sorry: end("Always ask first. Sorry matters, and so does changing what you do next time.")
  });

  add("change-mind", "dating", "I changed my mind", "home", ["Andre"], "Andre came over to watch a movie.", {
    start: n(
      "Andre asked if he could put his arm around you. You said yes. Now you don’t like it.",
      c("Say “I changed my mind. Please stop”", "stops", "Andre moves his arm away. “Okay. Thanks for telling me.”"),
      c("Move away on the couch", "moves", "Andre notices. “Is something wrong?”"),
      c("Say nothing", "quiet", "You sit very still. You can’t think about the movie.")
    ),
    moves: n(
      "He is looking at you.",
      c("Say “I don’t want to be touched now”", "stops", "Andre says, “Okay.” He stays on his side."),
      c("Shake my head", "stops", "Andre says, “Is that a no? Okay.” He stops.")
    ),
    quiet: n(
      "You said yes before. Can you say no now?",
      c("Yes. I can say no at any time", "stops", "You say, “Please stop.” Andre moves his arm."),
      c("Get up and get a drink", "break", "In the kitchen, you can breathe.")
    ),
    stops: n(
      "Andre asks, “Do you still want to watch the movie?”",
      c("Say “Yes, just like this”", "movie", "You both share the popcorn."),
      c("Say “No, I’d like you to go home”", "home", "Andre gets his coat. “Okay. Good night.”")
    ),
    break: end("A break helps. When you go back, you can say what you want."),
    movie: end("Yes can turn into no at any time. Andre listened, and you had a good night."),
    home: end("It’s your home and your body. You can end a date when you want to.")
  });

  add("hear-no", "dating", "When someone says no to me", "library", ["Lee"], "You like Lee. You want to ask Lee on a date.", {
    start: n(
      "You say, “Would you like to go on a date with me?” Lee says, “No, thank you.”",
      c("Say “Okay. Thanks for telling me”", "okay", "Lee says, “Thanks for being nice about it.”"),
      c("Ask “Why not?” again and again", "why", "Lee picks up a book and looks away."),
      c("Say nothing and walk away", "away", "Your eyes sting. That’s okay.")
    ),
    why: n(
      "Lee says, “I don’t have to say why.”",
      c("Say “You’re right. Sorry”", "okay", "Lee nods."),
      c("Leave Lee alone", "away", "You go outside for some air.")
    ),
    okay: n(
      "You feel sad inside.",
      c("Call a friend", "friend", "Your friend says, “That took guts. Want to get pizza?”"),
      c("Do something I like", "self", "You put on your favorite song and walk home."),
      c("Ask “Can we still be friends?”", "friends", "Lee says, “Yes. I’d like that.”")
    ),
    away: n(
      "You feel sad and a little angry.",
      c("Tell someone I trust", "friend", "They say, “It hurts to hear no. It gets better.”"),
      c("Write Lee many messages", "many", "Stop and think. Lee said no. Many messages would scare Lee.")
    ),
    many: n(
      "You haven’t sent them yet.",
      c("Delete them", "self", "You delete them all. Then you take a walk."),
      c("Give my phone to a friend for an hour", "friend", "You both watch a show.")
    ),
    friends: end("Friends is a real answer, too. If it feels too sad right now, you can take a break."),
    friend: end("A no hurts. It doesn’t mean something is wrong with you."),
    self: end("You were kind to Lee and kind to yourself.")
  });

  add(
    "dating-app",
    "dating",
    "Meeting someone from an app",
    "cafe",
    ["Taylor"],
    "Pretend dating app · You have talked with “Sky” for a week.",
    {
      start: n(
        "Sky writes, “Let’s meet! Come to my house tonight.” You have never met Sky.",
        c("Write “Let’s meet at a café in the day”", "cafe", "Sky writes, “Sure. Saturday at 2?”"),
        c("Show Taylor the messages", "taylor", "Taylor says, “A first meeting should be where other people are.”"),
        c("Go to Sky’s house", "stop", "You put on your shoes. Your stomach feels tight. That’s a sign to stop.")
      ),
      taylor: n(
        "You think about it.",
        c("Write “Let’s meet at a café in the day”", "cafe", "Sky writes, “Sure. Saturday at 2?”"),
        c("Say no to meeting", "no", "Sky writes, “Okay, too bad.” That’s fine.")
      ),
      stop: n(
        "Nobody knows where you’re going.",
        c("Stay home and write “A café, in the day”", "cafe", "Sky writes, “Sure. Saturday at 2?”"),
        c("Call Taylor", "taylor", "Taylor says, “I’m so glad you called me first.”")
      ),
      cafe: n(
        "Before Saturday, Sky asks you for $50 for gas.",
        c("Say “No. I don’t send money”", "money", "Sky stops writing. Now you know what Sky wanted."),
        c("Tell Taylor", "money", "Taylor says, “People who want your money can act sweet.”"),
        c("Say no, and still meet at the café", "meet", "Taylor sits two tables away.")
      ),
      no: end("You can stop at any time, for any reason."),
      money: end("You kept your money. Block Sky, and tell the app."),
      meet: end("It’s a short coffee in a busy place, and a friend is near. You can leave when you want to.")
    }
  );

  add("jealous", "dating", "I feel jealous", "centerhall", ["Nia", "Sam"], "You and Nia are a couple. Nia is laughing with Sam.", {
    start: n(
      "Nia is laughing with Sam. Your chest feels hot. This feeling is called jealous.",
      c("Take a breath and wait to talk alone", "alone", "On the way home you say, “Can I tell you something?”"),
      c("Tell Nia she can’t talk to Sam", "rule", "Nia frowns. “You don’t get to pick my friends.”", { mood: { Nia: "mad" } }),
      c("Go say hi to them both", "join", "Sam says, “Nia told me you make great tacos!”")
    ),
    alone: n(
      "Nia is listening.",
      c("Say “I felt left out today”", "talk", "Nia says, “I didn’t know. I like you. Sam is my friend.”"),
      c("Ask to look through her phone", "rule", "Nia says, “No. My phone is private.”")
    ),
    rule: n(
      "Nia needs friends, just like you do.",
      c("Say “You’re right. I felt left out”", "talk", "Nia’s face gets softer. “Thank you for telling me.”"),
      c("Take some time to calm down", "calm", "You take a walk. Then you feel ready to talk.")
    ),
    join: n(
      "You talk about tacos. The hot feeling gets smaller.",
      c("Stay and talk with them both", "fun", "Sam wants your taco recipe."),
      c("Tell Nia later how I felt", "talk", "Nia says, “I’m glad you told me. Sam is my friend.”")
    ),
    fun: end("You had a good time, all three of you."),
    talk: end("You told her how you feel. You didn’t tell her what to do. That’s fair to both of you."),
    calm: end("Feeling jealous is okay. Telling someone who they can see is not.")
  });

  add("break-up", "dating", "Breaking up kindly", "park", ["Jordan"], "You have dated Jordan for three months.", {
    start: n(
      "You like Jordan, but you don’t want to date anymore.",
      c("Tell Jordan in person, somewhere quiet", "tell", "You say, “I need to tell you something hard.”"),
      c("Practice with someone I trust first", "tell", "You practice twice. Now you know your words."),
      c("Stop answering Jordan’s messages", "ghost", "Jordan writes, “Are you okay? Did I do something?”")
    ),
    ghost: n(
      "Jordan is worried and confused.",
      c("Call and say it clearly", "tell", "You say, “I’m sorry I didn’t answer. I need to tell you something hard.”"),
      c("Write a short, kind message", "message", "“I don’t want to date anymore. You didn’t do anything wrong.”")
    ),
    tell: n(
      "Jordan waits.",
      c("Say “I don’t want to date anymore”", "sad", "Jordan starts to cry.", { mood: { Jordan: "sad" } }),
      c("Say “Maybe we should see each other less?”", "unclear", "Jordan says, “Less? Like once a week?”")
    ),
    unclear: n(
      "Jordan doesn’t understand.",
      c("Say “I want to break up”", "sad", "Now it’s clear. Jordan is quiet.", { mood: { Jordan: "sad" } }),
      c("Say “I mean, I want to stop dating”", "sad", "Jordan nods slowly.", { mood: { Jordan: "sad" } })
    ),
    sad: n(
      "You feel bad, too.",
      c("Say “I’m sorry this hurts” and give Jordan space", "kind", "Jordan says, “I need to go home now.”"),
      c("Say “Okay, we can keep dating”", "back", "Jordan smiles. But you still don’t want to date.")
    ),
    back: n(
      "You said yes because you felt bad.",
      c("Be honest: “I’m sorry. I do want to stop”", "kind", "It’s hard. It’s also true."),
      c("Talk to someone I trust tonight", "trust", "They help you find the words for tomorrow.")
    ),
    message: end("It’s clear and kind. If you can, talk in person next time."),
    kind: end("You were clear and kind. You didn’t do anything wrong by ending it."),
    trust: end("You don’t have to stay with someone because you feel bad. You can say it tomorrow.")
  });

  add("broken-up", "dating", "Someone breaks up with me", "home", ["Morgan"], "Your partner said, “I don’t want to date anymore.”", {
    start: n(
      "You just got home. Your partner broke up with you today. It hurts a lot.",
      c("Call Morgan", "morgan", "Morgan comes over with soup."),
      c("Cry in my room", "cry", "You cry for a long time. Then you’re tired."),
      c("Go to my ex’s house", "ex", "At the bus stop, you think about it.")
    ),
    ex: n(
      "They said they need space.",
      c("Turn around and call Morgan", "morgan", "Morgan says, “I’m on my way.”"),
      c("Go home", "cry", "You get into bed with your music.")
    ),
    morgan: n(
      "Morgan asks, “What do you need?”",
      c("Say “Just sit with me”", "sit", "You watch a long, silly movie."),
      c("Ask Morgan to help me hide the pictures", "hide", "You move them to a folder. You can look later, or never.")
    ),
    cry: n(
      "It’s the next day. You still feel sad.",
      c("Do one small thing: shower and eat", "small", "You feel a little more like you."),
      c("Ask someone to do something with me", "sit", "You go to the park. You don’t talk about it much.")
    ),
    sit: end("You had someone with you. It still hurts, and it will get easier."),
    hide: end("You made it easier to rest. It’s okay to think about them, too."),
    small: end("Small things count on a hard day.")
  });

  add(
    "good-partner",
    "dating",
    "Is this a good relationship?",
    "restaurant",
    ["Robin"],
    "Robin is your friend. You are talking about your partner.",
    {
      start: n(
        "Robin asks, “How are things?” Your partner checks your phone. They get mad when you see friends.",
        c("Tell Robin about it", "tell", "Robin listens. “How does that feel?”"),
        c("Say “It’s fine”", "fine", "Robin says, “Okay. I’m here if it’s not.”")
      ),
      tell: n(
        "You think about how it feels.",
        c("Say “I feel scared sometimes”", "scared", "Robin says, “You should not feel scared. I’ll help you.”"),
        c("Say “I feel small”", "small", "Robin says, “A partner should make you feel big.”")
      ),
      fine: n(
        "Later your partner says, “You can’t see Robin anymore.”",
        c("Call Robin", "scared", "Robin says, “I’m glad you called. I’ll help you.”"),
        c("Tell someone else I trust", "scared", "They say, “That’s not okay. Let’s talk about what you want.”")
      ),
      small: n(
        "Robin asks what you want.",
        c("Say “I want it to change”", "change", "You plan what to say. Robin will be close by."),
        c("Say “I want to leave”", "leave", "Robin says, “Let’s make a safe plan.”")
      ),
      scared: n(
        "Robin tells you about a free phone line for people who feel scared of a partner.",
        c("Call with Robin", "leave", "A kind person listens. They help you make a plan."),
        c("Keep the number in a safe place", "number", "You put it where your partner won’t see it.")
      ),
      change: end("You can ask for change. If it doesn’t get better, you can leave."),
      leave: end("You have a plan and people to help. You can leave, and it’s not your fault."),
      number: end("You can call when you’re ready. You don’t need to be sure first.")
    }
  );

  // ── Bullying and harassment. Telling a second person always works. ──
  add("bully-work", "bullying", "Mean jokes at work", "warehouse", ["Drew"], "Two people at work copy how you talk and laugh.", {
    start: n(
      "Two people copy how you talk. They laugh. It has happened all week.",
      c("Say “Stop. That’s not okay”", "stop", "One of them stops. The other says, “It’s just a joke.”"),
      c("Tell Drew, my supervisor", "drew", "Drew asks what they said and when."),
      c("Write it down: who, what and when", "notes", "You write three lines in your phone.")
    ),
    stop: n(
      "It’s not a joke if it hurts.",
      c("Tell Drew", "drew", "Drew asks what they said and when."),
      c("Walk away and write it down", "notes", "You write three lines in your phone.")
    ),
    notes: n(
      "You have it in writing now.",
      c("Show Drew", "drew", "Drew reads it carefully."),
      c("Show my job coach", "coach", "Your coach goes with you to the office.")
    ),
    drew: n(
      "Drew says, “I’m sorry. This is not okay here.”",
      c("Ask what will happen next", "next", "Drew will talk with them today and check in with you on Friday."),
      c("Ask to work in another spot today", "spot", "Drew moves them, not you.")
    ),
    coach: end("You told someone, and they went with you. The office starts to look into it."),
    next: end("You know the plan. If it happens again, tell Drew or the office right away."),
    spot: end("You should not have to move because of what they did. Drew knows that.")
  });

  add(
    "bully-not-believed",
    "bullying",
    "I told, and they didn’t listen",
    "centerhall",
    ["Pat", "Dana"],
    "Someone at my program takes my things and calls me names.",
    {
      start: n(
        "You tell Pat, “He takes my things and calls me names.” Pat is busy. “Just ignore him.”",
        c("Say “This is important. Please listen”", "listen", "Pat stops and looks at you."),
        c("Tell someone else: Dana", "dana", "Dana sits down. “Tell me all of it.”"),
        c("Give up", "give", "You feel alone. But you didn’t do anything wrong.")
      ),
      listen: n(
        "Pat says, “I’m sorry. I didn’t listen well.”",
        c("Tell Pat all of it", "pat", "Pat writes it down and makes a plan with you."),
        c("Ask Pat to get Dana, too", "both", "Now two people are helping.")
      ),
      give: n(
        "One person didn’t listen. There are more people to tell.",
        c("Tell Dana", "dana", "Dana sits down. “Tell me all of it.”"),
        c("Tell my family", "family", "They call the program that same day.")
      ),
      dana: n(
        "Dana believes you.",
        c("Ask Dana to help me make a report", "both", "You tell it, and Dana writes it down."),
        c("Ask to keep my things somewhere safe", "safe", "You get a locker with a key. Dana also talks with him.")
      ),
      pat: end("You said it again, and it worked. Pat will do better next time."),
      both: end("You kept telling until someone helped. That is just what to do."),
      family: end("More people know now. The program makes a plan with you."),
      safe: end("Your things are safe, and someone is dealing with it.")
    }
  );

  add(
    "bully-online",
    "bullying",
    "Mean messages",
    "home",
    ["Player", "Jordan"],
    "Phone · “nobody likes you” · from someone I know a little.",
    {
      start: n(
        "You get a mean message. Then two more.",
        c("Don’t answer. Save them", "saved", "You take a picture of each message."),
        c("Write something mean back", "back", "Now there are ten more messages."),
        c("Show Jordan", "jordan", "Jordan says, “That’s awful. That’s not true.”")
      ),
      back: n(
        "Answering made it bigger.",
        c("Stop and block them", "blocked", "It’s quiet now."),
        c("Show Jordan", "jordan", "Jordan says, “That’s awful. Let’s fix this.”")
      ),
      saved: n(
        "You have pictures of the messages.",
        c("Block and report the person", "blocked", "The app says thank you for telling them."),
        c("Show someone I trust", "jordan", "They read all of them with you."),
        c("Tell my support person that I feel scared", "person", "Your support person stays with you and helps you report it.")
      ),
      jordan: n(
        "Jordan asks what you want to do.",
        c("Block them together", "blocked", "You press the button. Jordan cheers."),
        c("Tell the program staff", "staff", "The staff know this person. They will talk with them.")
      ),
      blocked: end("They can’t write to you now. If they find another way, tell someone again."),
      person: end("Feeling scared is a good reason to tell. Now someone is watching out for you."),
      staff: end("You told, and people are helping. You don’t have to read those messages again.")
    }
  );

  add("bully-bus", "bullying", "Someone bothers me on the bus", "bus", ["Walt"], "Bus 12 · A man keeps talking about my body.", {
    start: n(
      "A man on the bus says things about your body. You feel scared.",
      c("Say “Leave me alone” in a loud voice", "loud", "People look up. The man looks away."),
      c("Move to a seat near the driver", "driver", "The driver sees you in the mirror."),
      c("Freeze", "freeze", "Your body goes stiff. That happens to many people. It’s not your fault.")
    ),
    freeze: n(
      "Another rider, Walt, looks at you. “Are you okay?”",
      c("Shake my head no", "walt", "Walt sits between you and the man."),
      c("Say “No”", "walt", "Walt sits between you and the man.")
    ),
    loud: n(
      "He might start again.",
      c("Move near the driver", "driver", "The driver sees you in the mirror."),
      c("Sit with Walt", "walt", "Walt moves his bag so you can sit.")
    ),
    driver: n(
      "The driver asks, “Is he bothering you?”",
      c("Say “Yes”", "off", "The driver tells the man to get off the bus."),
      c("Ask to get off where there are people", "people", "You get off by the busy store and call someone."),
      c("Ask to sit up front until my stop", "front", "The driver says, “Of course. Stay right here.”")
    ),
    walt: n(
      "You feel safer with Walt there.",
      c("Tell the driver", "off", "The driver tells the man to get off the bus."),
      c("Call someone I trust", "people", "They meet you at your stop.")
    ),
    off: end("You are safe. You can also tell the bus company what happened."),
    front: end("The driver kept an eye on you all the way. You can ask for the front seat any day."),
    people: end("You went where people are and called for help. That was a safe plan.")
  });

  add("bully-help", "bullying", "I see someone being bullied", "cafe", ["Mei", "Alex"], "Two people are laughing at Mei’s food.", {
    start: n(
      "Two people are laughing at Mei’s lunch. Mei looks down.",
      c("Sit next to Mei", "sit", "Mei looks up. The two people get quiet.", { mood: { Mei: "happy" } }),
      c("Say “That’s not kind. Stop”", "stop", "They roll their eyes and leave."),
      c("Get someone who works here", "get", "The person comes right away.")
    ),
    sit: n(
      "Mei whispers, “They do this each day.”",
      c("Ask if Mei wants help to tell someone", "tell", "Mei says, “Will you come with me?” You do."),
      c("Ask about Mei’s food", "food", "It’s dumplings. Mei gives you one."),
      c("Ask if Mei wants to sit somewhere else", "move", "You both move to the table by the window.")
    ),
    stop: n(
      "Mei’s hands are shaking.",
      c("Ask “Are you okay?”", "tell", "Mei says, “Not really. Will you help me tell someone?”"),
      c("Sit with Mei", "food", "You eat lunch together.")
    ),
    get: n(
      "They tell the two people to stop.",
      c("Go check on Mei", "food", "Mei says, “Thank you.” You eat together."),
      c("Tell them it happens each day", "tell", "They write it down. They will watch for it.")
    ),
    tell: end("Mei didn’t have to tell alone. That makes a big difference."),
    move: end("You helped Mei get away. Ask later if Mei wants to tell someone about it."),
    food: end("Being a friend helps. If it happens again, you can help Mei tell someone.")
  });

  add(
    "staff-mean",
    "bullying",
    "A staff person is mean to me",
    "home",
    ["Rosa"],
    "A person who is paid to help me yells at me and grabs my arm.",
    {
      start: n(
        "Your staff person yelled at you and grabbed your arm. They said, “Don’t tell anyone.”",
        c("Tell Rosa", "rosa", "Rosa’s face is serious. “I believe you. I’m glad you told me.”"),
        c("Call the hotline on the fridge", "hotline", "A person says, “You did the right thing to call.”"),
        c("Keep it a secret", "secret", "Your stomach hurts. This secret is too heavy.")
      ),
      secret: n(
        "“Don’t tell anyone” is a sign that you should tell.",
        c("Tell Rosa now", "rosa", "Rosa says, “I believe you.”"),
        c("Call the hotline", "hotline", "A person says, “You did the right thing to call.”")
      ),
      rosa: n(
        "Rosa says, “I have to report this. It’s to keep you safe.”",
        c("Ask Rosa to stay with me", "stay", "Rosa stays. She makes the call right there."),
        c("Ask who will help me tonight", "tonight", "Someone else will come. That staff person will not be back tonight.")
      ),
      hotline: n(
        "They ask you some questions.",
        c("Answer what I can", "tonight", "They make a plan so you’re safe tonight."),
        c("Ask someone to help me talk", "stay", "Rosa sits with you and helps you say it."),
        c("Ask what happens next", "next", "They tell you who will call you and when.")
      ),
      stay: end("You told, and you were believed. No one who helps you is allowed to hurt you."),
      next: end("You know who will call. If no one does, call again. You can call as many times as you need."),
      tonight: end("You’re safe tonight. People will look into what happened.")
    }
  );

  // ── Police and first responders ──
  add(
    "officer-question",
    "helpers",
    "An officer asks me a question",
    "street",
    ["Kwame"],
    "My card · “I have a disability. I may need more time to answer.”",
    {
      start: n(
        "A police officer stops next to you. “Hi. Can I ask you something?”",
        c("Stand still and keep my hands where they can see", "still", "The officer’s voice is calm."),
        c("Say “I have a disability. I have a card”", "card", "The officer says, “Okay. Take it out slowly.”"),
        c("Walk away fast", "fast", "The officer says, “Please stop.”")
      ),
      fast: n(
        "Your heart is beating fast.",
        c("Stop and show my hands", "still", "The officer says, “Thank you.”"),
        c("Say “I have a disability. I have a card”", "card", "The officer says, “Okay. Take it out slowly.”")
      ),
      still: n(
        "The officer asks, “Did you see a gray car go by?”",
        c("Say yes, no or “I don’t know”", "done", "“Thanks. Have a good day.”"),
        c("Tell them I have a card in my pocket. Then show it", "card", "You say it first. Then you move slowly.")
      ),
      card: n(
        "The officer reads it. “Got it. I’ll go slowly.”",
        c("Ask for my support person", "support", "The officer waits while you call."),
        c("Say “Please ask me again”", "done", "They ask with easier words. You answer."),
        c("Ask “Am I free to go?”", "free", "The officer says, “Yes. Have a good day.”")
      ),
      done: end("You stayed calm and answered. You can say “I don’t know” when you don’t know."),
      free: end("You asked politely. When an officer says you are free to go, you can walk away."),
      support: end("You can ask for someone you trust to be there. Asking is okay.")
    }
  );

  add("lost-officer", "helpers", "Lost, and an officer helps", "park", ["Lena"], "You don’t know this street. It’s getting dark.", {
    start: n(
      "You’re lost. You see a police car and an officer standing next to it.",
      c("Walk up slowly. Say “I’m lost”", "lost", "The officer says, “I can help. What’s your name?”"),
      c("Show my card", "card", "It has your name and who to call."),
      c("Stay back and call someone I trust", "call", "They ask what you can see.")
    ),
    call: n(
      "You don’t know the street’s name.",
      c("Ask the officer the name of the street", "lost", "The officer tells you. “Do you need help?”"),
      c("Read a sign out loud", "sign", "“Maple Park, north gate.” They know where that is.")
    ),
    lost: n(
      "It’s hard to talk right now.",
      c("Show my card", "card", "The officer reads it and nods."),
      c("Say my name slowly", "ride", "The officer waits. You get all the words out."),
      c("Ask to sit down first", "sit", "You sit on the bench. The officer stays close.")
    ),
    card: n(
      "The officer asks, “Should I call this number?”",
      c("Say yes", "ride", "Your support person answers. They’re on the way."),
      c("Ask to call myself", "sign", "You call. The officer tells you the street’s name.")
    ),
    ride: end("You wait together where there is light. Then your ride comes."),
    sit: end("After a few breaths, you can talk again. The officer calls your support person."),
    sign: end("They know where you are now. You wait by the gate until they come.")
  });

  add("saw-crash", "helpers", "I saw a car crash", "street", ["Andre"], "Two cars hit each other. You were at the corner.", {
    start: n(
      "You hear a crash. Two cars hit each other. You’re on the sidewalk.",
      c("Stay back on the sidewalk", "back", "You’re away from the cars. That’s safe."),
      c("Call 911", "call", "“911. What is your emergency?”"),
      c("Run into the street to help", "street", "A car honks. The street isn’t safe.")
    ),
    street: n(
      "Andre calls to you from the sidewalk.",
      c("Go back to the sidewalk", "back", "You’re safe now."),
      c("Point to my phone, so Andre calls 911", "helped", "Andre calls. You tell him the name of the street.")
    ),
    back: n(
      "People are getting out of the cars.",
      c("Call 911", "call", "“911. What is your emergency?”"),
      c("Ask Andre to call", "helped", "Andre calls. You tell him the name of the street.")
    ),
    call: n(
      "Tell them what happened and where.",
      c("Say “A car crash at Main and Elm”", "officer", "“Help is coming. Are you safe?” You say yes."),
      c("Say “I have a disability. Please go slowly”", "officer", "They ask one short question at a time."),
      c("Stay on the phone and answer what I can", "stay", "They tell you help is two minutes away.")
    ),
    officer: n(
      "An officer comes. “Did you see what happened?”",
      c("Show my card and tell what I saw", "told", "The officer writes it down. “You were a big help.”"),
      c("Say “I heard it, but I didn’t see it”", "told", "“Thank you. That helps, too.”")
    ),
    helped: end("You worked together. Help came fast."),
    stay: end("You stayed on the phone until help came. That’s just what they need."),
    told: end("You stayed safe, and you told the truth about what you saw.")
  });

  add("helper-home", "helpers", "First responders at my home", "home", ["Mei"], "Someone called because they were worried about you.", {
    start: n(
      "There’s a loud knock. “It’s Mei, with the fire department. Someone was worried about you.”",
      c("Ask to see a badge through the window", "badge", "Mei holds it up so you can see it."),
      c("Say “I have a disability. I need a minute”", "minute", "Mei says, “Take your time. We’ll wait.”"),
      c("Hide in my room", "hide", "You hear them talking outside.")
    ),
    hide: n(
      "It’s scary when people knock like that.",
      c("Call someone I trust and ask what to do", "call", "They stay on the phone with you."),
      c("Call out “Please wait”", "minute", "Mei says, “Okay. We’ll wait right here.”")
    ),
    badge: n(
      "The badge looks real.",
      c("Open the door and keep my hands in view", "talk", "Mei smiles. “Hi. Are you okay?”"),
      c("Call 911 to check", "call", "They say, “Yes, she’s real. It’s okay to open the door.”")
    ),
    minute: n(
      "You put on your headphones and breathe.",
      c("Hold up my card at the window", "talk", "Mei reads it. She turns off the flashing light."),
      c("Open the door when I’m ready", "talk", "Mei talks quietly."),
      c("Ask them to wait for my support person", "wait", "Mei says, “If you’re safe in there, we can wait.”")
    ),
    call: n(
      "Now you know they’re here to help.",
      c("Open the door and show my card", "talk", "Mei reads it. She talks more slowly."),
      c("Ask my person to stay on the phone", "phone", "Mei talks to both of you.")
    ),
    talk: end("You told her you’re okay. You can ask who called and why."),
    wait: end("Your person comes, and you open the door together."),
    phone: end("You had someone with you, even on the phone. That’s a good way to do it.")
  });

  // ── Family life ──
  add("family-no", "family", "Telling my family no", "home", ["Rosa"], "Aunt Rosa wants you to come to dinner each Sunday.", {
    start: n(
      "Aunt Rosa says, “You’re coming on Sunday, right?” You have plans with friends.",
      c("Say “Not this Sunday. I have plans”", "sad", "Rosa is quiet for a second.", { mood: { Rosa: "sad" } }),
      c("Say yes, but feel upset", "yes", "Now you have two plans at the same time."),
      c("Ask if we can pick another day", "other", "Rosa looks at her calendar.")
    ),
    yes: n(
      "You want to see your friends.",
      c("Call her back and say I made a mistake", "sad", "Rosa says, “Oh. I was going to make rice and beans.”"),
      c("Ask someone to help me decide", "other", "You talk about it. You could see Rosa on Saturday.")
    ),
    sad: n(
      "Rosa says, “I never see you anymore.”",
      c("Say “I love you. How about next week?”", "next", "Rosa smiles. “Next week. Bring your friend!”", { mood: { Rosa: "happy" } }),
      c("Say “I’m still not coming on Sunday”", "firm", "Rosa sighs. “All right.”"),
      c("Say “I have to go now. I’ll call you soon”", "bye", "Rosa says, “Okay. Bye, honey.”")
    ),
    other: n(
      "Rosa says, “Saturday is okay, but it’s not the same.”",
      c("Say “I know. I’ll bring dessert”", "next", "Rosa laughs. “Then it’s a deal.”", { mood: { Rosa: "happy" } }),
      c("Say “It’s what I can do this week”", "firm", "Rosa says, “I understand.”")
    ),
    next: end("You kept your plans, and you made new ones with Rosa."),
    bye: end("You can end a call kindly. Call her when you feel ready."),
    firm: end("Rosa is a little sad, and that’s okay. You can love someone and still say no.")
  });

  add(
    "long-visit",
    "family",
    "A visit that’s too long",
    "home",
    ["Jordan", "Player"],
    "Your brother Jordan came for the weekend. It’s Wednesday.",
    {
      start: n(
        "Jordan was going to stay for two days. It’s been five. You’re tired.",
        c("Say “I need my home back by Friday”", "friday", "Jordan looks surprised. “Oh. Okay.”"),
        c("Go to my room and rest first", "rest", "It’s quiet. You think about what to say."),
        c("Slam the door", "slam", "Jordan says, “What’s wrong with you?”")
      ),
      slam: n(
        "Jordan doesn’t know what is wrong.",
        c("Tell him: “I need some time alone”", "friday", "Jordan says, “Why didn’t you say so?”"),
        c("Write it down and give it to him", "friday", "Jordan reads it. “Oh. I get it.”")
      ),
      rest: n(
        "You feel ready to talk.",
        c("Say what I like and what I need", "like", "You say, “I like having you here. I also need quiet.”"),
        c("Say “Please go home on Friday”", "friday", "Jordan nods slowly.")
      ),
      friday: n(
        "Jordan says, “Can I stay until Sunday?”",
        c("Say “No. Friday”", "done", "Jordan says, “All right. Friday.”"),
        c("Say “Yes, but I need quiet after 8”", "deal", "Jordan says, “Deal.”")
      ),
      like: end("Jordan plans to go home tomorrow. He asks to visit again in the spring."),
      done: end("You were clear. Now Jordan knows what works for you."),
      deal: end("You found something you can both live with.")
    }
  );

  add("aging-parent", "family", "My mother needs help", "kitchen", ["Lena"], "Your mother Lena is getting older. She forgot the stove.", {
    start: n(
      "You visit your mother. The stove is on, and nothing is on it.",
      c("Turn it off and tell her", "tell", "She says, “Oh! I forgot again.”"),
      c("Turn it off and say nothing", "quiet", "You worry about it all day."),
      c("Call my sister", "sister", "She says, “That’s the third time this month.”")
    ),
    quiet: n(
      "What if it happens at night?",
      c("Tell my mother", "tell", "She says, “I didn’t want you to worry.”"),
      c("Tell my sister", "sister", "She says, “I’m glad you told me.”")
    ),
    tell: n(
      "She looks sad. “I’m getting old.”",
      c("Say “I can help you, like you help me”", "help", "She squeezes your hand.", { mood: { Lena: "happy" } }),
      c("Ask her doctor about it together", "doctor", "You help her write down what happened.")
    ),
    sister: n(
      "Your sister asks what you can do.",
      c("Say “I can call her each night at 8”", "help", "You put it on your schedule."),
      c("Say “I want to be part of the plan”", "plan", "You all sit down on Sunday to talk.")
    ),
    help: end("You help her, and she helps you. That’s family."),
    doctor: end("She felt less alone. You did, too."),
    plan: end("You are at the table when your family decides things.")
  });

  add("takes-over", "family", "My sister takes over", "restaurant", ["Priya"], "Your sister Priya answers for you.", {
    start: n(
      "The waiter asks what you want. Priya says, “He’ll have the chicken.” You wanted soup.",
      c("Say “I’d like the soup, please”", "soup", "The waiter writes it down."),
      c("Eat the chicken and say nothing", "chicken", "It’s dry. You wish you had soup."),
      c("Point to the soup on the menu", "soup", "The waiter nods. “Soup. Great choice.”")
    ),
    chicken: n(
      "On the way home, you feel small.",
      c("Tell Priya how I feel", "talk", "Priya says, “I was trying to help.”"),
      c("Plan what to say next time", "plan", "You practice: “I can order for myself.”")
    ),
    soup: n(
      "Priya says, “Oh! I thought you wanted chicken.”",
      c("Say “Please let me answer for myself”", "talk", "Priya puts down her menu. “Do I do that a lot?”"),
      c("Smile and eat my soup", "plan", "It’s good soup.")
    ),
    talk: n(
      "She is listening now.",
      c("Say “Yes. Wait five seconds, then ask me”", "wait", "Priya counts to five. You laugh."),
      c("Say “I like your help when I ask for it”", "ask", "Priya says, “Okay. You tell me when.”")
    ),
    plan: end("You know what you want to say. You can say it any time."),
    wait: end("Priya still forgets sometimes. You hold up five fingers, and she stops."),
    ask: end("You told her what helps and what doesn’t. That’s speaking up.")
  });

  add("holiday", "family", "The holiday is too much", "home", ["Taylor", "Walt"], "Family party · 22 people · Loud music · Many smells.", {
    start: n(
      "The house is full and loud. Someone wants to hug you.",
      c("Hold out my hand for a fist bump", "bump", "Walt bumps your hand. “Good to see you!”"),
      c("Say “No hugs, please”", "bump", "Walt says, “No problem.” He waves."),
      c("Go find the quiet room", "room", "Taylor saved the back room for you.")
    ),
    bump: n(
      "It’s still very loud.",
      c("Take a break in the back room", "room", "It’s dark and quiet there."),
      c("Put on headphones and stay", "stay", "Now it’s better. You can see everyone, and it’s not so loud.")
    ),
    room: n(
      "After a while, you feel better.",
      c("Go back for dessert", "dessert", "You pick a seat near the door."),
      c("Ask Taylor to take me home", "home", "Taylor gets the coats. No one is mad.")
    ),
    stay: end("You found a way to be there that works for you."),
    dessert: end("You came, you took a break, and you had pie."),
    home: end("You stayed for an hour. That was enough, and that’s okay.")
  });

  add("more-say", "family", "I want more say in my life", "centerhall", ["Dana", "Lena"], "Your mother Lena makes most of your choices.", {
    start: n(
      "You want to go to the store by yourself. Your mother says, “It’s not safe.”",
      c("Ask what worries her", "worry", "She says, “What if you get lost?”"),
      c("Say “I’m an adult”", "adult", "She says, “I know. But I worry.”"),
      c("Ask Dana to help us talk", "dana", "Dana says, “Let’s hear from both of you.”")
    ),
    worry: n(
      "She has a real worry. You have a real wish.",
      c("Show her my plan: phone, map and card", "plan", "She reads each part."),
      c("Ask to try it with her behind me", "try", "She says, “I’ll stay ten steps back.”")
    ),
    adult: n(
      "She looks at you for a while.",
      c("Say “Help me be ready, not stay home”", "plan", "She says, “Okay. What’s your plan?”"),
      c("Ask Dana to help us talk", "dana", "Dana says, “Let’s hear from both of you.”")
    ),
    dana: n(
      "Dana asks, “What do you want?”",
      c("Say “To go to the store alone, on Saturdays”", "try", "Your mother says, “Can we practice first?”"),
      c("Say “To be asked first”", "asked", "Your mother says, “I can do that.”")
    ),
    plan: end("She says yes to Saturday. You’ll text when you get there."),
    try: end("The first time, she stays ten steps back. The next time, she waits at home."),
    asked: end("You don’t agree on everything. She asks you first now.")
  });

  // ── Choosing where I live ──
  add(
    "meet-roommate",
    "myhome",
    "Meeting someone who might live with me",
    "leasing",
    ["Omar"],
    "Apartment · Two bedrooms · You and maybe Omar.",
    {
      start: n(
        "You meet Omar. He may be your roommate. What do you ask first?",
        c("Ask “What time do you go to bed?”", "sleep", "Omar says, “About midnight. I’m a night person.”"),
        c("Ask “Do you like pets?”", "pets", "Omar says, “I’m allergic to cats.”"),
        c("Say “You seem nice. Let’s do it!”", "fast", "Omar says, “Wait, don’t you have questions?”")
      ),
      fast: n(
        "You need to know more first.",
        c("Ask about sleep and noise", "sleep", "Omar says, “I go to bed about midnight.”"),
        c("Ask about friends coming over", "sleep", "Omar says, “My friends come on Fridays. They stay late.”")
      ),
      sleep: n(
        "You go to bed at 9.",
        c("Ask if he would use headphones at night", "deal", "Omar says, “Sure. I do that now.”"),
        c("Say “I need a quiet home”", "quiet", "Omar says, “Thanks for being honest.”")
      ),
      pets: n(
        "You want to get a cat one day.",
        c("Tell him about the cat", "quiet", "Omar says, “Then this may not work. Good to know now.”"),
        c("Think about what matters more", "think", "You make a list at home.")
      ),
      deal: end("You can try it for one month and then talk again."),
      quiet: end("It wasn’t the right match. Finding out early is good for both of you."),
      think: end("You don’t have to decide today.")
    }
  );

  add("home-tour", "myhome", "Looking at an apartment", "leasing", ["Drew"], "Apartment 2B · $900 a month · Second floor.", {
    start: n(
      "Drew shows you an apartment. It’s sunny, and you like it.",
      c("Ask what I pay for: heat, lights, water", "pay", "Drew says, “You pay for lights. The rest is included.”"),
      c("Turn on the water and open the windows", "check", "The kitchen water is slow. One window won’t close."),
      c("Sign the paper now", "sign", "Drew hands you a long paper.")
    ),
    sign: n(
      "The paper has eight pages.",
      c("Ask to take it home and read it", "read", "Drew says, “Of course.”"),
      c("Ask someone to read it with me", "read", "You make a plan for tomorrow.")
    ),
    pay: n(
      "You think about your budget.",
      c("Ask about the bus and the stairs", "bus", "The bus stop is right outside. There is no elevator."),
      c("Ask to come back at night", "night", "At night, you can hear the restaurant downstairs.")
    ),
    check: n(
      "You tell Drew what you found.",
      c("Ask Drew to write down that it will be fixed", "read", "Drew adds it to the paper."),
      c("Look at another apartment", "bus", "The next one is smaller, and all of it works.")
    ),
    read: end("You read it before you sign. Now you know what you agree to."),
    bus: end("You know more about what matters to you. You can compare the two."),
    night: end("You learned something you couldn’t see in the day.")
  });

  add(
    "new-rules",
    "myhome",
    "House rules that don’t feel fair",
    "kitchen",
    ["Pat", "Casey"],
    "Shared home · A new sign says, “Kitchen closed at 7.”",
    {
      start: n(
        "You live in a shared home. You get hungry at 8. The sign says the kitchen is closed.",
        c("Ask Pat why", "why", "Pat says, “Someone left the stove on.”"),
        c("Ask Casey what she thinks", "casey", "Casey says, “I don’t like it either. It’s our home.”"),
        c("Take the sign down", "sign", "Pat puts it back up. No one talked about it.")
      ),
      sign: n(
        "The sign is back.",
        c("Ask for a house meeting", "meeting", "Pat says, “Tuesday after dinner.”"),
        c("Ask Pat why it’s there", "why", "Pat says, “Someone left the stove on.”")
      ),
      why: n(
        "That was not safe. But you still get hungry at 8.",
        c("Say “We can eat snacks without the stove”", "snack", "Pat thinks. “That’s a good point.”"),
        c("Ask for a house meeting", "meeting", "Pat says, “Tuesday after dinner.”"),
        c("Say “I can live with that”", "fine", "You keep some snacks in your room.")
      ),
      casey: n(
        "You and Casey agree.",
        c("Ask for a house meeting together", "meeting", "Pat says, “Tuesday after dinner.”"),
        c("Write down our idea and give it to Pat", "snack", "“The stove is off at 7. The kitchen stays open.”")
      ),
      meeting: end("Everyone talks. The new rule is: stove off at 7, kitchen always open."),
      fine: end("You know the reason, and you have snacks. You can still ask for a change later."),
      snack: end("The sign comes down. It’s your home, so you help make the rules.")
    }
  );

  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesPeople;
