/**
 * phone-sims.js — Pretend phone calls, video calls, text threads and a pretend social app
 * ("TownSquare", fictional, no real platform). All scripts are in the story engine's format.
 * Every scam has a safe ending that says to hang up or not tap links, and to tell someone you trust.
 */
const phoneSims = (() => {
  /** One line of a phone call: who speaks, what they say, my choices and the cue to answer. */
  const line = (speaker, text, choices, cue = "Your turn") => ({
    speaker,
    text,
    cue,
    // A fourth part lists other answers the same choice can get: [[next, feedback], …].
    choices: choices.map(([label, next, feedback, or]) => ({
      label,
      next,
      feedback,
      ...(or ? { or: or.map(([next, feedback]) => ({ next, feedback })) } : {})
    }))
  });
  const end = text => ({ speaker: "Narrator", text, cue: "Call over", end: true });
  const calls = Object.freeze(
    [
      {
        id: "call-reminder",
        title: "Appointment reminder",
        caller: "Dr. Lee's office",
        cast: ["Priya"],
        incoming: true,
        voicemail: "Hi, this is Dr. Lee's office reminding you of your appointment Thursday at 2. Call us back to confirm.",
        start: "a",
        nodes: {
          a: line("Priya", "Hi, this is Dr. Lee's office. You have an appointment Thursday at 2. Can you still come?", [
            ["Yes, I can come", "yes", "“Great, see you Thursday!”"],
            ["I can't. Can I change it?", "change", "“Sure. How about Friday at 10?”"]
          ]),
          change: line("Priya", "Does Friday at 10 work?", [
            ["Yes, Friday at 10", "friday", "“You're all set.”"],
            ["Let me check and call back", "later", "“Okay, call us anytime before Thursday.”"]
          ]),
          yes: end("You confirmed your appointment. Write it on your calendar."),
          friday: end("Your appointment moved to Friday at 10."),
          later: end("Remember to call back before Thursday.")
        }
      },
      {
        id: "call-interview",
        title: "A call about a job",
        caller: "Greenway Market",
        cast: ["Pat"],
        incoming: true,
        voicemail: "Hi, this is Pat from Greenway Market about your job application. Please call me back at the store.",
        start: "a",
        nodes: {
          a: line("Pat", "Hi, this is Pat from Greenway Market. Is this a good time to talk about your application?", [
            ["Yes, this is a good time", "good", "“Great! Can you come in for an interview Monday?”"],
            ["Can I call you back in ten minutes?", "back", "“Sure, I'll be here.”"]
          ]),
          good: line("Pat", "Can you come in Monday at 11?", [
            ["Yes, Monday at 11 works", "monday", "“See you then. Ask for Pat at the front.”"],
            ["Ask what to bring", "bring", "“Just yourself and your ID.”"]
          ]),
          bring: line("Pat", "Does Monday at 11 work?", [
            ["Yes, thank you", "monday2", "“See you Monday!”"],
            ["Ask for a different day", "other", "“How about Tuesday at 11?”"]
          ]),
          monday: end("You have an interview Monday at 11. Write it down."),
          monday2: end("Interview Monday. You know to bring your ID."),
          other: end("Your interview is Tuesday at 11."),
          back: end("Call Pat back in ten minutes when you're ready.")
        }
      },
      {
        id: "call-wrong",
        title: "A wrong number",
        caller: "Unknown number",
        cast: ["Omar"],
        incoming: true,
        voicemail: "Hey Marcus, it's Omar, call me back about Saturday!",
        start: "a",
        nodes: {
          a: line("Omar", "Hey Marcus! Are we still on for Saturday?", [
            ["Sorry, I think you have the wrong number", "wrong", "“Oh! Sorry about that.”"],
            ["Pretend to be Marcus", "pretend", "Omar starts making plans with you."]
          ]),
          pretend: line("Omar", "Great, I'll pick you up at your place at 6!", [
            ["Say “Sorry, I'm not Marcus. Wrong number.”", "fix", "“Oh no, sorry!” Omar laughs."],
            ["Hang up", "hang", "Omar is confused."]
          ]),
          wrong: end("Polite and quick. Wrong numbers happen."),
          fix: end("Telling the truth fixed it."),
          hang: end("Next time, say “Wrong number” so they can find the right person.")
        }
      },
      {
        id: "call-scam",
        title: "A call asking for my bank card",
        caller: "“Your Bank”",
        cast: ["Ray"],
        incoming: true,
        scam: true,
        voicemail: "This is your bank. Your account is locked. Call back with your card number right away.",
        start: "a",
        nodes: {
          a: line("Ray", "This is your bank. Your account is locked. Tell me your card number to unlock it.", [
            ["Hang up", "hang", "The call ends."],
            ["Ask, “What's your name and department?”", "ask", "“There's no time! Give me the number now!”"]
          ]),
          ask: line("Ray", "Hurry, or you'll lose your money!", [
            ["Hang up and tell someone I trust", "tell", "You hang up and call your support person."],
            ["Give the card number", "give", "Never give your card number to a caller."]
          ]),
          give: line(
            "Narrator",
            "You realize it might be a scam.",
            [
              ["Call my bank using the number on my card", "bank", "Your bank cancels the card."],
              ["Tell my support person", "support", "They help you call your bank."]
            ],
            "What now?"
          ),
          hang: end("Real banks don't ask for your card number on the phone. Hang up and tell someone you trust."),
          tell: end("Hanging up and telling someone you trust was the right choice."),
          bank: end("Calling the number on your card is safe. Tell someone you trust, too."),
          support: end("Getting help fast protects your money. Hang up on these calls next time.")
        }
      },
      {
        id: "call-make",
        title: "Call to make an appointment",
        caller: "You're calling the dentist",
        cast: ["Mei"],
        incoming: false,
        voicemail: "",
        start: "a",
        nodes: {
          a: line("Mei", "Bright Smiles Dental, this is Mei. How can I help?", [
            ["Hi, I'd like to make a cleaning appointment", "make", "“Sure. What day is good?”"],
            ["Say “Um…” and wait", "um", "“Are you calling to make an appointment?”"]
          ]),
          um: line("Mei", "Take your time.", [
            ["Yes, a cleaning, please", "make", "“Sure. What day is good?”"],
            ["Hang up", "hang", "The call ends."]
          ]),
          make: line("Mei", "We have Tuesday at 9 or Thursday at 3.", [
            ["Thursday at 3", "thu", "“Can I have your name?”"],
            ["Ask for a later time", "later", "“How about Friday at 4?”"]
          ]),
          thu: end("Appointment Thursday at 3. Write it down."),
          later: end("Friday at 4 works. Asking for a different time is fine."),
          hang: end("Try writing what you want to say before you call. It helps.")
        }
      },
      {
        id: "call-voicemail",
        title: "Leave a voicemail",
        caller: "You're calling your supervisor",
        cast: ["Pat"],
        incoming: false,
        voicemail: "",
        start: "a",
        nodes: {
          a: line(
            "Pat",
            "Hi, you've reached Pat. Leave a message after the beep.",
            [
              ["Say my name, why I'm calling and my number", "good", "Beep. Your message is clear."],
              ["Hang up at the beep", "hang", "Pat sees a missed call but no message."]
            ],
            "Beep"
          ),
          good: line(
            "Narrator",
            "Anything else to say?",
            [
              ["Say “Thanks, bye”", "bye", "Message saved."],
              ["Repeat my number slowly", "repeat", "Pat will be able to write it down."]
            ],
            "Your turn"
          ),
          bye: end("A clear voicemail: name, reason, number."),
          repeat: end("Saying your number twice, slowly, helps."),
          hang: end("Next time, leave a short message: your name, why you called and your number.")
        }
      },
      {
        id: "call-listen",
        title: "Listen to a voicemail",
        caller: "Voicemail",
        cast: ["Nia"],
        incoming: false,
        voicemail: "",
        start: "a",
        nodes: {
          a: line(
            "Nia",
            "Hi! It's Nia from 4A. Want to come to the building cookout Saturday at noon? Text me back!",
            [
              ["Write down Saturday at noon", "note", "You add it to your calendar."],
              ["Delete it without thinking", "delete", "Oops, what time was it?"]
            ],
            "Listen"
          ),
          note: line("Narrator", "How do you answer Nia?", [
            ["Text her “Yes, see you Saturday!”", "text", "Nia replies with a smiley."],
            ["Call her back", "call", "Nia says, “Great!”"]
          ]),
          delete: line("Narrator", "You forgot the time.", [
            ["Text Nia to ask the time", "ask", "“Noon!” she replies."],
            ["Skip it", "skip", "You miss the cookout."]
          ]),
          text: end("You listened, wrote it down and answered."),
          call: end("Calling back works too."),
          ask: end("Asking again is fine. Next time, write it down first."),
          skip: end("Listen to the whole voicemail and write down the time.")
        }
      }
    ].map(Object.freeze)
  );

  const videos = Object.freeze(
    [
      {
        id: "video-team",
        title: "Team meeting",
        cast: ["Pat", "Alex", "Lena"],
        start: "a",
        nodes: {
          a: line(
            "Pat",
            "Good morning, everyone! Let's go around and share one thing from this week.",
            [
              ["Raise my hand", "hand", "Pat says, “Go ahead!”"],
              ["Start talking while Alex is talking", "over", "Alex stops. Pat says, “One at a time, please.”"]
            ],
            "Listen"
          ),
          hand: line("Pat", "What's one thing from your week?", [
            ["Share one short thing", "share", "“Thanks!” Pat says."],
            ["Forget to unmute", "muted", "Pat says, “You're on mute!”"]
          ]),
          over: line(
            "Pat",
            "Let's let Alex finish, then you can go.",
            [
              ["Say sorry and wait", "wait", "Alex finishes. Pat says, “Your turn!”"],
              ["Keep talking", "talk", "Pat mutes everyone for a moment."]
            ],
            "Wait your turn"
          ),
          muted: line("Pat", "Try again!", [
            ["Unmute and share", "share2", "“There you are!”"],
            ["Type it in the chat", "chat", "Pat reads it out loud."]
          ]),
          wait: line("Pat", "Your turn!", [
            ["Share one short thing", "share", "“Thanks!”"],
            ["Say I'll pass", "pass", "“No problem.”"]
          ]),
          share: end("You took your turn. Meeting skills: raise your hand, unmute, share, mute again."),
          share2: end("Unmuting first means people can hear you."),
          chat: end("Typing in the chat works too."),
          talk: end("Wait your turn on video calls, just like in person."),
          pass: end("Passing is okay. You can share next time.")
        }
      },
      {
        id: "video-telehealth",
        title: "A video visit with my doctor",
        cast: ["Priya"],
        start: "a",
        nodes: {
          a: line(
            "Priya",
            "Hi! Can you hear me okay?",
            [
              ["Yes, I can hear you", "hear", "“Great. What's going on today?”"],
              ["Not really", "sound", "“Try turning your volume up.”"]
            ],
            "Listen"
          ),
          sound: line("Priya", "Can you hear me now?", [
            ["Yes, better", "hear", "“Good! What's going on?”"],
            ["Still no", "call", "Priya says she'll call your phone instead."]
          ]),
          hear: line("Priya", "Can you show me where it hurts?", [
            ["Turn my camera on and point", "show", "“I see. Thank you.”"],
            ["Say “My knee” with camera off", "say", "“Thanks. Can you turn the camera on so I can see?”"]
          ]),
          say: line("Priya", "Could you turn your camera on?", [
            ["Turn the camera on", "show2", "“Thanks, now I can see.”"],
            ["Say I'd rather not", "rather", "“Okay, describe it for me.”"]
          ]),
          show: end("Showing on camera helps the doctor understand."),
          show2: end("Camera on, visit done."),
          rather: end("Describing it in words works too."),
          call: end("A phone call is a good backup when video doesn't work.")
        }
      },
      {
        id: "video-family",
        title: "A family video call",
        cast: ["Rosa", "Gus"],
        start: "a",
        nodes: {
          a: line("Rosa", "There you are! Gus, say hi!", [
            ["Wave and say hi", "wave", "Gus waves back."],
            ["Keep my camera off", "off", "Rosa says, “I can't see you!”"]
          ]),
          off: line("Rosa", "Can you turn your camera on?", [
            ["Turn it on and wave", "wave", "“There you are!”"],
            ["Say I'll keep it off today", "okoff", "“That's okay. We can still talk.”"]
          ]),
          wave: line("Gus", "How's the new apartment?", [
            ["Show them around with my phone", "tour", "“Oh, it's lovely!”"],
            ["Tell them about it", "tell", "“Sounds great!”"]
          ]),
          tour: end("A fun call. Remember to say goodbye before you hang up."),
          tell: end("Telling works just as well. Nice call."),
          okoff: end("Camera off is okay. It's your choice.")
        }
      }
    ].map(Object.freeze)
  );

  const texts = Object.freeze(
    [
      {
        id: "text-friend",
        title: "Nia",
        cast: ["Nia"],
        start: "a",
        nodes: {
          a: line("Nia", "Want to get pizza tonight? 🍕", [
            ["Yes! What time? 😊", "time", "“7? 👍”", [["busy", "“Oh wait. I have to work until 9 😩”"]]],
            ["Can’t tonight, maybe Friday?", "fri", "“Friday works! 🙌”"],
            ["How much will it cost?", "cost", "“About $12 each. Is that okay?”"]
          ]),
          time: line("Nia", "See you at 7 at Tony’s!", [
            ["Send 👍", "late", "Nia sends a pizza back 🍕"],
            [
              "Can we meet at 6? My bus stops at 8",
              "late",
              "“6 is fine! Good that you said it.”",
              [["ride", "“I can’t do 6. But I can drive you home!”"]]
            ]
          ]),
          busy: line("Nia", "I’m so sorry! 😢", [
            ["No problem! Tomorrow?", "fri", "“Yes!! Tomorrow. You’re the best.”"],
            ["Okay.", "short", "“Are you mad at me?”"]
          ]),
          short: line("Nia", "??", [
            ["No, just a bit sad. I wanted pizza 😄", "fri", "“Haha, me too! Friday?”"],
            ["Don’t reply", "left", "Nia’s message sits there all night."]
          ]),
          cost: line("Nia", "We can also do something free 🌳", [
            ["$12 is okay. Let’s go!", "late", "“Yay! 7 at Tony’s.”"],
            ["Something free sounds good", "walk", "“Walk in the park? I’ll bring snacks!”"]
          ]),
          late: line("Narrator", "It’s 6:50. You’re still on the bus, and it’s slow.", [
            ["Text “My bus is slow. 10 minutes late, sorry!”", "yes", "“No rush! I got us a table 😊”"],
            ["Say nothing and hurry", "worry", "At 7:10, Nia writes, “Are you okay??”"]
          ]),
          yes: end("You had pizza with a friend. A short text kept her from waiting and wondering."),
          worry: end("You had a nice time. Nia was worried, so next time send a quick text when you’re late."),
          ride: end("You told her about the last bus, and you got a ride home. Say what you need when you make plans."),
          fri: end("Plans change all the time. Picking another day is a kind way to answer."),
          walk: end("You had a good night and spent nothing. It’s fine to ask about money first."),
          left: end("“Okay.” can sound mad in a text, because nobody can hear your voice. You can still write to her today.")
        }
      },
      {
        id: "text-coworker",
        title: "Alex (work)",
        cast: ["Alex"],
        start: "a",
        nodes: {
          a: line("Alex", "Can you cover my Saturday shift? 🙏", [
            ["Sorry, I can't this Saturday", "no", "“No worries!”"],
            ["Let me check my schedule first", "check", "“Thanks! Let me know by tomorrow.”"]
          ]),
          check: line("Narrator", "You checked. You're free.", [
            ["Text “Yes, I can cover it”", "yes", "“You're the best! 🙌”"],
            ["Text “I'd rather not, sorry”", "no2", "“That's okay!”"]
          ]),
          no: end("It's okay to say no. 🙏 means please or thank you."),
          yes: end("You helped a coworker. Tell your supervisor about the swap."),
          no2: end("Saying no kindly is fine.")
        }
      },
      {
        id: "text-supervisor",
        title: "Pat (supervisor)",
        cast: ["Pat"],
        start: "a",
        nodes: {
          a: line("Pat", "Reminder: store meeting tomorrow at 8:30.", [
            ["Text “Got it, thanks!”", "early", "Pat replies 👍."],
            ["Text “My bus gets in at 8:45. Is that okay?”", "bus", "“Thanks for telling me early,” Pat writes."],
            ["Don’t reply", "none", "Pat isn’t sure you saw it."]
          ]),
          none: line("Pat", "Did you see my message about tomorrow?", [
            ["Yes, sorry! I’ll be there", "early", "“Great, thanks.”"],
            ["Don’t reply", "ask", "The next day, Pat comes to find you."]
          ]),
          bus: line("Pat", "You can come at 8:45, or I can ask Alex to give you a ride.", [
            ["I’ll come at 8:45", "notes", "“Okay. I’ll save you a seat.”"],
            ["A ride would be great", "early", "“Alex will be there at 8.”", [["notes", "“Alex can’t tomorrow. Come at 8:45, it’s fine.”"]]]
          ]),
          early: line("Narrator", "The next morning you wake up sick.", [
            [
              "Text Pat before 8:00",
              "sick",
              "“Feel better! Thanks for telling me.”",
              [["call", "“Please call the store when you’re sick. That’s our rule.”"]]
            ],
            ["Go in anyway", "sent", "Pat looks at you. “Go home and rest!”"],
            ["Stay home and text later", "missed", "At 9:00 Pat writes, “Where are you?”"]
          ]),
          call: line("Narrator", "Your store wants a call, not a text.", [
            ["Call the store now", "sick", "“Thanks for calling. Get some rest,” says Pat."],
            ["Ask someone to call with me", "sick", "You both talk to Pat. It takes one minute."]
          ]),
          notes: end("Pat tells you what you missed. You told the truth early, so it was easy to fix."),
          sick: end("Pat knew before the meeting. Telling work early is all you have to do."),
          sent: end("You tried hard, but nobody wants to get sick. Next time, stay home and tell Pat."),
          missed: end("You tell Pat you were sick. “I wish I’d known,” Pat writes. Next time, tell work before you’re due in."),
          ask: end("“Please answer work messages,” says Pat. “Even 👍 is fine.” Now you know.")
        }
      },
      {
        id: "text-group",
        title: "Game night group (5 people)",
        cast: ["Andre", "Mei", "Lena"],
        start: "a",
        nodes: {
          a: line("Andre", "Game night Thursday? Who's in? 🎲", [
            ["Reply “I'm in! 🙋”", "in", "Mei: “Me too!” Lena: “Yes!”"],
            ["Reply to every message one by one", "many", "The chat fills up fast."]
          ]),
          many: line("Mei", "Haha we got it 😂", [
            ["Send one message that sums it up", "sum", "“Perfect.”"],
            ["Mute the chat for an hour", "mute", "You check back later."]
          ]),
          in: end("In a group chat, one clear reply is enough. 😂 means something is funny."),
          sum: end("One message is easier for everyone to read."),
          mute: end("Muting a busy group chat is okay. Check back when you're ready.")
        }
      },
      {
        id: "text-scam-prize",
        title: "Unknown number",
        cast: ["Ray"],
        scam: true,
        start: "a",
        nodes: {
          a: line("Ray", "Congrats!!! You won a $500 gift card! Tap here to claim: bit-ly-prize", [
            ["Don't tap the link. Delete and report it.", "safe", "The message is gone."],
            ["Tap the link", "tap", "A page asks for your bank card."]
          ]),
          tap: line(
            "Narrator",
            "The page wants your card number.",
            [
              ["Close it and tell someone I trust", "tell", "You close the page and tell your support person."],
              ["Type my card number", "type", "Never type your card number on a page from a text."]
            ],
            "What now?"
          ),
          safe: end("Safe! Don't tap links from unknown numbers. Delete, report and tell someone you trust."),
          tell: end("Close the page and tell someone you trust. That keeps you safe. Don't tap links next time."),
          type: end("Call your bank right away and tell someone you trust. Next time, don't tap links in texts.")
        }
      },
      {
        id: "text-scam-package",
        title: "Unknown number",
        cast: ["Omar"],
        scam: true,
        start: "a",
        nodes: {
          a: line("Omar", "Your package can't be delivered. Pay $1.99 here to fix it: pkg-fix-now", [
            ["Check if I'm expecting a package", "check", "You aren't expecting anything."],
            ["Pay the $1.99", "pay", "They ask for your card."]
          ]),
          check: line("Narrator", "You're not expecting a package.", [
            ["Delete and report it", "safe", "Gone."],
            ["Ask someone I trust", "tell", "They say it's a scam."]
          ]),
          pay: line(
            "Narrator",
            "They want your card number.",
            [
              ["Stop and tell someone I trust", "stop", "They help you stay safe."],
              ["Keep going", "keep", "This is a scam."]
            ],
            "What now?"
          ),
          safe: end("Don't tap links from unknown numbers. Delete, report and tell someone you trust."),
          tell: end("Asking was smart. Whenever a text seems odd, tell someone you trust. Don't tap links."),
          stop: end("Stopping in time kept you safe. Tell someone you trust, and don't tap links."),
          keep: end("Call your bank and tell someone you trust. Next time, don't tap links in texts.")
        }
      }
    ].map(Object.freeze)
  );
  const emojiCards = Object.freeze([
    ["😊", "Happy, friendly"],
    ["😂", "Something is very funny"],
    ["👍", "Okay, got it, sounds good"],
    ["🙏", "Please, or thank you"],
    ["❤️", "Love or care. Usually for close friends and family"],
    ["😢", "Sad"],
    ["😠", "Angry"],
    ["🙌", "Yay, great news"],
    ["🍕", "Pizza"],
    ["🎲", "Games"],
    ["🙋", "Me! I'm in"],
    ["😉", "Joking or a wink"]
  ]);

  const social = Object.freeze(
    [
      {
        id: "social-post",
        title: "Posting a photo",
        cast: ["Mei"],
        start: "a",
        nodes: {
          a: line(
            "Narrator",
            "You want to post a photo of your new haircut on TownSquare. Who can see it?",
            [
              ["Friends only", "friends", "Only people you know will see it."],
              ["Everyone", "everyone", "Anyone, even strangers, can see it."]
            ],
            "Your choice"
          ),
          everyone: line("Narrator", "Your photo shows your street sign in the back.", [
            ["Change it to friends only", "friends2", "Good thinking."],
            ["Crop out the street sign", "crop", "Now your street is private."]
          ]),
          friends: end("Friends only keeps your post among people you know."),
          friends2: end("Changing who can see it keeps you safer."),
          crop: end("Hiding where you live is smart.")
        }
      },
      {
        id: "social-mean",
        title: "A mean comment",
        cast: ["Ray"],
        start: "a",
        nodes: {
          a: line(
            "Ray",
            "Your haircut looks dumb lol",
            [
              ["Block and report", "block", "They can't comment anymore."],
              ["Write something mean back", "mean", "Now they write more mean things."]
            ],
            "How do you feel?"
          ),
          block: line("Narrator", "You feel upset.", [
            ["Tell someone I trust", "tell", "They help you feel better."],
            ["Log off for a while", "off", "A break helps."]
          ]),
          mean: line("Narrator", "It's getting worse.", [
            ["Stop, block and report", "block2", "It stops."],
            ["Keep arguing", "argue", "It keeps going."]
          ]),
          tell: end("You stayed safe: block, report and tell someone."),
          off: end("You stayed safe. A break is good. Tell someone if it keeps bothering you."),
          block2: end("You stayed safe. Blocking works better than arguing."),
          argue: end("Mean people want a reaction. Block, report and tell someone next time.")
        }
      },
      {
        id: "social-stranger",
        title: "A friend request from a stranger",
        cast: ["Omar"],
        start: "a",
        nodes: {
          a: line(
            "Omar",
            "Omar wants to be your friend. You don't know him. He has no photo and two friends.",
            [
              ["Decline", "decline", "Request removed."],
              ["Accept", "accept", "Omar messages you right away."]
            ],
            "Your choice"
          ),
          accept: line("Omar", "Hi beautiful, where do you live?", [
            ["Block him and tell someone", "block", "He can't contact you."],
            ["Tell him my address", "addr", "Never tell strangers where you live."]
          ]),
          decline: end("You stayed safe. Only accept people you know in real life."),
          block: end("You stayed safe. Block and tell someone you trust."),
          addr: end("Tell someone you trust right away, and block him. Keep your address private.")
        }
      },
      {
        id: "social-photo-others",
        title: "Sharing a photo of friends",
        cast: ["Andre", "Lena"],
        start: "a",
        nodes: {
          a: line(
            "Narrator",
            "You took a funny photo of Andre and Lena at game night.",
            [
              ["Ask them before posting", "ask", "Andre says yes. Lena says no."],
              ["Post it right away", "post", "Lena texts, “Please take that down.”"]
            ],
            "Your choice"
          ),
          ask: line("Narrator", "Lena said no.", [
            ["Post a photo with just Andre", "andre", "Andre loves it."],
            ["Don't post it", "none", "You keep it on your phone."]
          ]),
          post: line("Lena", "Please take that down.", [
            ["Take it down and say sorry", "sorry", "“Thanks for understanding.”"],
            ["Leave it up", "leave", "Lena is upset with you."]
          ]),
          andre: end("Asking first respects your friends."),
          none: end("Keeping it private is respectful."),
          sorry: end("Taking it down fixed it. Ask first next time."),
          leave: end("Always take it down when someone asks. Ask first next time.")
        }
      },
      {
        id: "social-scroll",
        title: "Scrolling a long time",
        cast: ["Gus"],
        start: "a",
        nodes: {
          a: line(
            "Narrator",
            "You've been scrolling TownSquare for an hour. It's late.",
            [
              ["Put the phone down", "down", "You get ready for bed."],
              ["Keep scrolling", "keep", "Another hour goes by."]
            ],
            "Notice the time"
          ),
          keep: line("Narrator", "You feel tired and a little grumpy.", [
            ["Set a 30-minute timer next time", "timer", "Good plan."],
            ["Turn on bedtime mode", "bed", "The phone goes quiet at 10."]
          ]),
          down: end("Noticing the time and stopping is a great skill."),
          timer: end("A timer helps you take breaks."),
          bed: end("Bedtime mode helps you sleep.")
        }
      }
    ].map(Object.freeze)
  );
  // More ways each one can go (story-paths-phone.js).
  const node = typeof module === "object" && module.exports,
    paths = node ? require("./story-paths.js") : storyPaths,
    more = node ? require("./story-paths-phone.js") : storyPathsPhone;
  const [grownCalls, grownVideos, grownTexts, grownSocial] = [calls, videos, texts, social].map(list => paths.grow(list, more.sims));
  const all = () => [...grownCalls, ...grownVideos, ...grownTexts, ...grownSocial];
  return {
    calls: grownCalls,
    videos: grownVideos,
    texts: grownTexts,
    social: grownSocial,
    emojiCards,
    all,
    find: id => all().find(x => x.id === id) || null
  };
})();
if (typeof module === "object" && module.exports) module.exports = phoneSims;
else globalThis.phoneSims = phoneSims;
