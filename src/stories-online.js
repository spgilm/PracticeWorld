/** stories-online.js — Stories about phones, passwords, money online, sharing and AI (roadmap items 132, 136, 139 and 140). Same shape as job-community.js. */
const storiesOnline = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, ...choices) => ({ text, choices });
  const end = text => ({ text, end: true });
  const groups = [["online", "Phones and online", "Passwords, sharing, buying things and knowing what is real."]];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "online", title, setting, cast, card, start: "start", nodes });

  add("password-friend", "A friend wants my password", "cafe", ["Jordan"], "My phone · My password is just for me.", {
    start: n(
      "Jordan wants to play a game on your account. Jordan says, “Just tell me your password.”",
      c("Say “I don’t share my password”", "again", "Jordan looks surprised."),
      c("Tell Jordan the password", "shared", "Jordan types it in and signs in.")
    ),
    again: n(
      "Jordan says, “Friends share everything.”",
      c("Say “Friends can still have private things”", "offer", "Jordan thinks about it. “Yeah, okay.”", { mood: { Jordan: "happy" } }),
      c("Say “No” and change the subject", "kept", "You talk about the weekend instead.")
    ),
    offer: n(
      "You both still want to play.",
      c("Play together on my phone", "together", "You take turns. It’s fun."),
      c("Help Jordan make an account", "own", "Now Jordan has an account and a private password.")
    ),
    shared: n(
      "Now Jordan can get into your account at any time. What do you do?",
      c("Change my password today", "changed", "It takes two minutes. Your account is yours again."),
      c("Ask someone I trust to help me change it", "helped", "You change it together. They don’t look while you pick it.")
    ),
    kept: end("You said no and stayed friends. You never have to explain a private password."),
    together: end("You found a way to have fun and keep your password private."),
    own: end("Everyone has their own account and their own password. That works best."),
    changed: end("You fixed it. If a password gets out, a new one solves it."),
    helped: end("Asking for help was smart. Someone can help you without knowing the password.")
  });

  add("code-call", "Someone asks for my code", "home", ["Player"], "Text · “Your sign-in code is 402 118. Don’t share it with anyone.”", {
    start: n(
      "A text with a code comes. Then your phone rings. A man says, “I’m from your bank. Read me the code.”",
      c("Hang up", "think", "The phone is quiet. You did not tell him anything."),
      c("Ask why he needs it", "push", "He talks faster. “Hurry, or you will lose your money!”"),
      c("Read him the code", "gave", "He hangs up right away. That feels wrong.")
    ),
    push: n(
      "He sounds angry now. Your heart beats fast.",
      c("Hang up. I don’t have to be polite", "think", "The phone is quiet. You are safe."),
      c("Say “I’ll call my bank myself” and hang up", "think", "He had no answer to that.")
    ),
    gave: n(
      "The man may be able to get into your account now. What do you do first?",
      c("Call the bank with the number on my card", "bank", "The bank locks your account. “You called fast. Thank you.”"),
      c("Tell someone I trust right away", "trust", "They stay with you while you call the bank.")
    ),
    think: n(
      "You want to be sure your account is okay.",
      c("Call the number on the back of my card", "check", "The bank says they did not call you. Your account is safe."),
      c("Tell someone I trust what happened", "told", "They say, “You did the right thing.”")
    ),
    check: end("A real bank never asks for your code. You checked in the safest way."),
    told: end("Telling someone helps. They might get the same call."),
    bank: end("Mistakes like this happen to many people. Calling the bank fast is what helps."),
    trust: end("You did not have to fix it alone. Telling someone fast protected your money.")
  });

  add("ai-voice", "Is that really my cousin?", "home", ["Player"], "Call · The voice sounds just like your cousin Ty.", {
    start: n(
      "Your phone rings. It sounds like your cousin Ty. “I’m in trouble! Send me $200 in gift cards. Don’t tell anyone.”",
      c("Hang up and call Ty’s real number", "real", "Ty picks up. “Me? I’m at work. I’m fine!”"),
      c("Ask something only Ty knows", "ask", "You ask what Ty calls your dog. The voice says, “There’s no time for that!”"),
      c("Go to buy the gift cards", "store", "At the store, the cashier asks if someone called you for these.")
    ),
    ask: n(
      "The voice did not answer your question.",
      c("Hang up", "real", "You call Ty’s real number. Ty is at work and fine."),
      c("Say “I need to check first” and hang up", "real", "You call Ty’s real number. Ty is at work and fine.")
    ),
    store: n(
      "The cashier says, “Gift cards are how people get tricked.”",
      c("Stop and call Ty", "real", "Ty is at work and fine. You still have your money."),
      c("Ask the cashier to help me call Ty", "cashier", "The cashier waits while you call.")
    ),
    real: n(
      "It was a fake voice. A computer can copy how someone sounds.",
      c("Pick a family code word with Ty", "word", "You both pick “purple waffle.” Nobody else knows it."),
      c("Tell my family about the call", "family", "Your aunt got a call like that, too.")
    ),
    word: end("Now you can ask for the code word. A fake voice will not know it."),
    family: end("Telling people helps them watch out. That was a kind thing to do."),
    cashier: end("Ty is safe, and so is your money. Asking for help in a store is always okay.")
  });

  add("free-trial", "The free week", "home", ["Player"], "Ad · “FREE for 7 days!* *Then $12.99 each month.”", {
    start: n(
      "You find a music app. It says it is free for 7 days. There is tiny writing under it.",
      c("Read the tiny writing", "small", "It says $12.99 each month after 7 days."),
      c("Tap “Start” right away", "started", "The music is great. You forget about the tiny writing.")
    ),
    small: n(
      "Now you know what it costs after the week.",
      c("Try it and set a reminder for day 6", "remind", "Your phone will tell you before you have to pay."),
      c("Say no thanks", "skip", "You keep using the radio app you have.")
    ),
    started: n(
      "Next week, $12.99 is gone from your account.",
      c("Cancel it now", "cancel", "You find “Cancel” under your account. It stops next month."),
      c("Ask someone to help me find “Cancel”", "helped", "It was hidden under three menus. You find it together.")
    ),
    remind: n(
      "It is day 6. Your phone says, “Free week ends tomorrow.”",
      c("Cancel it", "done", "It was fun, and it cost nothing."),
      c("Keep it, because I use it each day", "keep", "You put $12.99 in your monthly budget.")
    ),
    skip: end("No is a good answer. Free things are not always free."),
    done: end("You enjoyed the free week and stopped in time."),
    keep: end("You chose it on purpose, and you know what it costs."),
    cancel: end("Now you know where “Cancel” is. Next time, set a reminder on the first day."),
    helped: end("Some apps make it hard to stop. Asking for help was the right idea.")
  });

  add("in-game", "Buying gems in a game", "home", ["Sam"], "Game · “100 gems for $4.99.” My card is saved on my phone.", {
    start: n(
      "You are playing a game with Sam. It says, “Get 100 gems!” There is a big shiny button.",
      c("Look at the price first", "price", "It costs $4.99 of real money."),
      c("Tap the shiny button", "bought", "You get gems. Then an email says you paid $4.99.")
    ),
    price: n(
      "Sam says, “I buy gems all the time.”",
      c("Say “I’ll wait and earn them”", "earn", "You play three more games and earn 40 gems."),
      c("Buy one pack, because it fits my fun money", "fun", "You had $10 for fun this week. Now you have $5.01.")
    ),
    bought: n(
      "You didn’t know it was real money. What now?",
      c("Ask for my money back", "refund", "You find “Report a problem.” You write, “I bought this by mistake.”"),
      c("Turn on “Ask before buying”", "lock", "Now your phone asks for a password before it buys anything.")
    ),
    refund: n(
      "The store writes back: “We will send your $4.99 back.”",
      c("Turn on “Ask before buying”", "safe", "Now it can’t happen by mistake."),
      c("Tell Sam to look at prices, too", "tell", "Sam checks. Sam spent $30 last month!")
    ),
    earn: end("You had fun and kept your money."),
    fun: end("You looked at the price and your budget first. That is a real choice."),
    lock: end("The $4.99 is gone, and it won’t happen by mistake again."),
    safe: end("You got your money back and fixed the setting. Well handled."),
    tell: end("You got your money back and helped a friend.")
  });

  add("wrong-charge", "A charge I don’t know", "home", ["Dana"], "Bank app · “StreamFun $15.99.” I don’t remember this.", {
    start: n(
      "You look at what you spent. There is a charge for $15.99. You don’t know what it is.",
      c("Look at my emails for that name", "email", "You find it. It is a movie app you tried in the summer."),
      c("Ask Dana to look with me", "dana", "Dana says, “Did you sign up for a movie app?” You did, in the summer."),
      c("Leave it", "leave", "Next month, another $15.99 is gone.")
    ),
    email: n(
      "You have not used the movie app in months.",
      c("Cancel it", "stop", "The app says it will stop on the 1st."),
      c("Write and ask for this month back", "ask", "You write two polite sentences.")
    ),
    dana: n(
      "Dana asks what you want to do.",
      c("Cancel it", "stop", "Dana shows you where. You press the button."),
      c("Keep it and watch a movie tonight", "watch", "You pick a comedy.")
    ),
    leave: n(
      "That is $31.98 for something you don’t use.",
      c("Look into it now", "email", "You search your email. It is a movie app you tried in the summer."),
      c("Call the bank and ask", "bank", "The bank tells you who took the money and what you can do.")
    ),
    stop: end("You saved $15.99 each month. Check your list of payments every few months."),
    ask: end("They gave one month back. It never hurts to ask."),
    watch: end("You decided it is worth it. Now you know what the charge is."),
    bank: end("Calling the bank is always okay when you see a charge you don’t know.")
  });

  add("photo-ask", "May I post this picture?", "park", ["Nia"], "Picnic · You took a funny picture of Nia.", {
    start: n(
      "You took a picture of Nia laughing with cake on her nose. You want to post it.",
      c("Ask Nia first", "asks", "You show her the picture. Nia looks at it."),
      c("Post it right away", "posted", "Three people like it. Then Nia sees it.")
    ),
    asks: n(
      "Nia says, “Hmm. I look silly. Please don’t post that one.”",
      c("Say “Okay” and keep it to myself", "private", "Nia relaxes. “Thanks for asking me.”", { mood: { Nia: "happy" } }),
      c("Ask if another picture is okay", "other", "Nia picks one of you both. “This one is great!”", { mood: { Nia: "excited" } })
    ),
    posted: n(
      "Nia says, “I didn’t want people to see that.”",
      c("Take it down and say sorry", "down", "It is gone in a minute. Nia says thank you."),
      c("Say “But it’s funny!”", "argue", "Nia looks away. She does not think it’s funny.", { mood: { Nia: "sad" } })
    ),
    argue: n(
      "Nia is still upset.",
      c("Take it down and say sorry", "down", "It is gone in a minute. Nia says thank you."),
      c("Ask her what would help", "down", "She says, “Take it down, please.” You do.")
    ),
    private: end("You asked, she said no, and you listened. That is what a good friend does."),
    other: end("Asking first got you a picture you both like."),
    down: end("You fixed it. Next time, ask before you post.")
  });

  add(
    "photo-of-me",
    "A picture of me is online",
    "library",
    ["Alex"],
    "TownSquare (pretend) · Alex posted a picture of you asleep on the bus.",
    {
      start: n(
        "Your friend Alex posted a picture of you asleep. People are laughing at it. You feel bad.",
        c("Tell Alex to take it down", "tell", "You write, “I don’t like that picture. Please take it down.”"),
        c("Write something mean back", "mean", "Now people are watching you two fight."),
        c("Show someone I trust", "trust", "They say, “You can ask for it to come down.”")
      ),
      mean: n(
        "Fighting made you feel worse.",
        c("Stop and send Alex a private message", "tell", "You write, “Please take the picture down.”"),
        c("Turn off my phone for a while", "rest", "You take a walk. Your chest feels less tight.")
      ),
      trust: n(
        "You think about what to do.",
        c("Ask Alex to take it down", "tell", "You write it together: “Please take the picture down.”"),
        c("Use “Report this picture”", "report", "The app says it will look at it today.")
      ),
      tell: n(
        "Alex writes, “It’s just a joke.”",
        c("Say “It’s my picture, and I said no”", "gone", "Alex takes it down and says sorry."),
        c("Report the picture and block Alex for now", "block", "The picture is gone the next day.")
      ),
      rest: end("A break is a good start. You can ask for it to come down when you are ready."),
      report: end("You used the tools in the app. You have a right to say no to a picture of you."),
      gone: end("You said it clearly, and it worked. Pictures of you are your business."),
      block: end("You can block anyone, even a friend. You can undo it later if you want to.")
    }
  );

  add("location", "Who can see where I am", "street", ["Taylor"], "Phone · Location sharing is on for 6 people.", {
    start: n(
      "Your phone shows that six people can see where you are. You only know four of them well.",
      c("Turn it off for the two I don’t know well", "trim", "Now only four people can see you."),
      c("Ask Taylor what this means", "taylor", "Taylor says, “They can see a dot on a map. The dot is you.”"),
      c("Leave it on", "leave", "Later someone writes, “I see you’re at the gym.” It feels strange.")
    ),
    taylor: n(
      "You think about who should see your dot.",
      c("Keep Taylor and my sister. Turn off the rest", "trim", "Your phone says two people can see you."),
      c("Turn it off for everyone", "off", "No one can see your dot now.")
    ),
    leave: n(
      "You don’t like that this person knows where you are.",
      c("Turn it off for them now", "trim", "The dot is gone from their map."),
      c("Block them and tell someone I trust", "told", "You don’t owe them a reason.")
    ),
    trim: n(
      "You meet a new friend tonight for the first time.",
      c("Share my location with Taylor for one hour", "hour", "Taylor writes, “Got it. Have fun!”"),
      c("Tell Taylor where I’ll be and when I’ll be back", "plan", "Taylor will call you at 9.")
    ),
    off: end("That is your choice. You can turn it on for one person when it helps."),
    told: end("It is okay to stop sharing at any time. Telling someone keeps you safer."),
    hour: end("You shared with one person you trust, for a short time. That is a good way to use it."),
    plan: end("You don’t need a map to stay safe. A plan and a person work well.")
  });

  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesOnline;
