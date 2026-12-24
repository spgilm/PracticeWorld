/** chapters-more.js — Five more story series: riding the bus alone, a new friend, health, speaking up and a hospital stay
 * (roadmap items 115–118 and 144). Same format as chapters.js, which joins them to its own list. A chapter can have its
 * own room and people, and `more` names tools to try when it ends. */
const moreChapters = (() => {
  "use strict";
  const n = (text, choices, recall) => (recall ? { text, choices, recall } : { text, choices });
  const e = text => ({ text, end: true });
  /** A step in another place than the chapter's own. */
  const at = (place, node) => ({ ...node, at: place });
  const c = (label, next, feedback, ...flags) =>
    flags.length ? { label, next, feedback, sets: Object.fromEntries(flags.map(f => [f, true])) } : { label, next, feedback };
  const ch = (id, title, setting, cast, nodes, more) => ({ id, title, start: "start", setting, cast, nodes, ...(more ? { more } : {}) });

  const around = {
    id: "getting-around",
    title: "Getting around on my own",
    blurb: "Five chapters with Robin, your travel coach. You learn the bus to the library, one step at a time.",
    setting: "bus",
    cast: ["Robin"],
    chapters: [
      ch("ga-1", "A plan with my coach", "street", ["Robin"], {
        start: n("You want to ride to the library by yourself. Robin asks, “What should we do first?”", [
          c("Write the steps on a card", "card", "Robin helps you write: Bus 8, six stops, Pine Street.", "card"),
          c("Look at the map together", "map", "You find the library. The bus goes right by it.")
        ]),
        card: n("The card fits in your pocket. Robin asks, “What if something goes wrong?”", [
          c("Put Robin’s number in my phone", "number", "You save it as “Robin, travel coach.”", "number"),
          c("Write “Ask the driver” on the card", "asks", "Now the card helps with surprises, too.")
        ]),
        map: n("The map has a lot on it. Robin asks, “How can you take this with you?”", [
          c("Take a picture of the part I need", "picture", "The picture shows only your bus line.", "picture"),
          c("Pick a quiet time and learn it by riding", "quiet", "You both choose Tuesday at ten.")
        ]),
        number: e("You have a card and a number to call. Next week, you ride together."),
        asks: e("Your card is ready. Next week, you ride together."),
        picture: e("The map is in your phone. Next week, you ride together."),
        quiet: e("Tuesday at ten it is. The bus is almost empty then.")
      }),
      ch("ga-2", "Riding with Robin", "bus", ["Robin"], {
        start: n(
          "You and Robin wait at the stop. Bus 6 comes first.",
          [
            c("Check the number and wait", "right", "You let it go. Bus 8 comes five minutes later."),
            c("Get on. A bus is a bus", "wrong", "Robin says, “Look at the number.” You step back in time.")
          ],
          { card: "You take out your card. It says Bus 8, six stops.", picture: "You open the map picture on your phone. It says Bus 8." }
        ),
        right: at(
          "busride",
          n("You get on and tap your pass. Where do you sit?", [
            c("Near the driver", "near", "You can hear every stop from here."),
            c("By a window, so I can see the stops", "window", "You watch the street names go by.")
          ])
        ),
        wrong: n("Bus 8 comes. The door opens.", [
          c("Read the number out loud first", "near", "“Eight,” you say. Robin nods."),
          c("Ask the driver, “Does this go to Pine Street?”", "asked", "“It sure does,” the driver says.", "askedDriver")
        ]),
        near: at("busride", e("The driver calls Pine Street. You ring the bell in time.")),
        window: e("You count six stops and ring the bell yourself."),
        asked: at("busride", e("Asking took five seconds. You ring the bell at Pine Street."))
      }),
      ch("ga-3", "My first trip alone", "stop", ["Amina"], {
        start: n(
          "Today you ride by yourself. Your stomach feels funny.",
          [
            c("Take three slow breaths", "calm", "Your shoulders come down a little."),
            c("Text Robin “I’m starting my trip”", "text", "Robin writes, “You know the way. Text me when you’re there.”", "toldRobin"),
            c("Go another day", "another", "That’s okay. You can go when you feel ready.")
          ],
          {
            askedDriver: "You remember that you can ask the driver. You did it last time.",
            number: "Robin’s number is in your phone, in case you need it."
          }
        ),
        calm: at(
          "busride",
          n("You get on Bus 8. Your usual seat is taken.", [
            c("Pick another seat near the front", "seat", "You can still see the street signs."),
            c("Stand and hold the rail", "stand", "You hold on tight when the bus turns.")
          ])
        ),
        text: at(
          "busride",
          n("Amina sits next to you and talks a lot. You want to count the stops.", [
            c("Say “I need to watch for my stop”", "watch", "“Oh, sure!” Amina says. She looks out the window, too."),
            c("Move to another seat", "seat", "It’s quieter here. You start to count.")
          ])
        ),
        another: at(
          "home",
          n("You go home. Later, you still want to try.", [
            c("Pick a new day with Robin", "new", "Thursday looks good for both of you."),
            c("Ride one stop today, just to try", "one", "One stop is short. You did it alone.")
          ])
        ),
        seat: e("You ring the bell at Pine Street. You did the whole trip alone."),
        stand: e("Six stops, and you’re there. You did the whole trip alone."),
        watch: e("Amina says, “Pine Street is next!” You ring the bell. You did it."),
        new: e("You have a new day. Waiting until you’re ready is a good choice."),
        one: at("busride", e("Small steps count. Next time, you can go farther."))
      }),
      ch(
        "ga-4",
        "The bus goes another way",
        "busride",
        ["Kwame"],
        {
          start: n(
            "A street is closed. The bus turns, and you don’t know where you are.",
            [
              c("Ask the driver, “Does this still go to Pine Street?”", "driver", "“One stop past it today,” the driver says."),
              c("Look at my card or my phone", "look", "You find the name of your stop. Now you know what to ask."),
              c("Stay on and wait", "stay", "The bus stops. You don’t see the library.")
            ],
            {
              card: "Your card is in your pocket. It has the name of your stop on it.",
              picture: "The map picture is in your phone.",
              toldRobin: "Robin knows you are on a trip today."
            }
          ),
          driver: at(
            "street",
            n("You get off. The library is two blocks back.", [
              c("Follow what the driver told me", "there", "You walk back the way the bus came."),
              c("Check the map on my phone", "phone", "The blue dot shows where you are.")
            ])
          ),
          look: n("You show the driver the name.", [
            c("Ask where to get off", "there", "“Next stop. Then walk back two blocks.”"),
            c("Ask how long the walk is", "phone", "“About five minutes.” That’s fine with you.")
          ]),
          stay: at(
            "stop",
            n("It’s the last stop. Kwame, who works for the bus line, says, “Can I help you?”", [
              c("Tell Kwame where I want to go", "helped", "Kwame puts you on the right bus. It’s free this time."),
              c("Call someone I trust", "called", "They stay on the phone while you find out what to do.")
            ])
          ),
          there: at("library", e("You get to the library ten minutes late. You handled a change by yourself.")),
          phone: at("library", e("You find the library. A change didn’t stop you.")),
          helped: at("library", e("You got there in the end. Asking for help works anywhere on the trip.")),
          called: e("You weren’t alone with the problem. That was good planning.")
        },
        [["Practice a detour in Travel training", "openTravelTraining"]]
      ),
      ch("ga-5", "Showing a friend", "street", ["Nia"], {
        start: n(
          "Nia wants to ride to the library, too. She asks you to teach her.",
          [
            c("Ask Nia how she likes to learn", "how", "Nia says, “Show me once. Then let me try.”"),
            c("Tell her everything at once", "all", "Nia looks lost. “Can you slow down?”"),
            c("Say “I’d like to, but not this week”", "later", "“That’s fine,” Nia says. “Tell me when.”")
          ],
          {
            card: "You still have the card from your first trip.",
            askedDriver: "You remember how you asked the driver on your second ride."
          }
        ),
        how: n("At the stop, Nia starts to get on the wrong bus.", [
          c("Wait and see if she checks the number", "wait", "She stops, looks up and steps back."),
          c("Say “What number do we need?”", "hint", "“Eight!” says Nia. “This is six.”")
        ]),
        all: n("You try again, slower.", [
          c("Give her one step at a time", "hint", "“First, look at the number.” That works."),
          c("Make her a card like mine", "cards", "You write the steps. She draws a small bus on it.")
        ]),
        later: n("You look at your week.", [
          c("Pick a day that works for both of us", "day", "Next Monday is good."),
          c("Tell her how to find a travel coach", "robin", "Nia writes down Robin’s name.")
        ]),
        wait: e("Nia found her own mistake. That’s how you learned, too."),
        hint: at("library", e("One question was enough. Nia gets to the library with you.")),
        cards: e("Now Nia has a card. You turned what you know into help."),
        day: e("You said what works for you, and you still get to help."),
        robin: e("Good help doesn’t always have to come from you.")
      })
    ]
  };

  const friend = {
    id: "new-friend",
    title: "A new friendship",
    blurb: "Five chapters with Ines from art club. You can say yes, no or not now in every one.",
    setting: "centerhall",
    cast: ["Ines"],
    chapters: [
      ch("nf-1", "Art club", "centerhall", ["Ines"], {
        start: n("It’s your first time at art club. Ines sits by herself and draws a fox.", [
          c("Say “I like your fox”", "fox", "Ines smiles. “I draw animals. What do you draw?”"),
          c("Sit down and draw, too", "draw", "You both draw for a while. It’s a nice kind of quiet."),
          c("Go to the quiet table. I don’t want to talk today", "alone", "Nobody minds. You draw what you like.")
        ]),
        fox: n("Ines waits for your answer.", [
          c("Tell her what I like to draw", "swap", "“Cool!” says Ines. “Can I see?”"),
          c("Say “I don’t know yet”", "unsure", "“Me too, at first,” says Ines.")
        ]),
        draw: n("Ines asks, “Can I use your blue?”", [
          c("Share the pens", "share", "She makes a blue fox. You both laugh.", "shared"),
          c("Say “I’m using it. You can have it next”", "next", "“Okay,” says Ines. She waits.")
        ]),
        alone: n("The club is almost over.", [
          c("Wave goodbye to Ines", "wave", "She waves back."),
          c("Leave when I’m ready", "leave", "You had a good time by yourself.")
        ]),
        swap: e("You swap phone numbers after club. You may have a new friend."),
        unsure: e("Ines gives you her number. “We can find out together.”"),
        share: e("You swap phone numbers after club. You may have a new friend."),
        next: e("You used the blue first, then she did. She gives you her number."),
        wave: e("You said no to talking today. Ines leaves her number with the club leader, in case you want it."),
        leave: e("Being alone is fine, too. Ines leaves her number with the club leader, in case you want it.")
      }),
      ch(
        "nf-2",
        "The first texts",
        "home",
        ["Player"],
        {
          start: n(
            "A text comes: “Hi! It’s Ines from art club. What are you doing?”",
            [
              c("Write “Hi Ines! I’m making soup.”", "chat", "“Yum!” she writes."),
              c("Answer later. I’m busy now", "later", "The phone can wait. You finish your soup."),
              c("Send ten texts in a row", "many", "You wait. Nothing comes back yet.")
            ],
            { shared: "The text has a picture of a blue fox. “Thanks for the pen!”" }
          ),
          chat: n("She writes, “Do you like music?”", [
            c("“Yes! What do you listen to?”", "music", "She sends you a song.", "music"),
            c("“I have to go. Talk tomorrow!”", "bye", "“Okay! Bye!” she writes.")
          ]),
          later: n("Now you have time.", [
            c("“Sorry, I was busy. Hi!”", "fine", "“No problem!” she writes."),
            c("“I don’t text after eight. Talk to you tomorrow?”", "rule", "“Good rule,” she writes. “Tomorrow!”", "noNight")
          ]),
          many: n("An hour goes by.", [
            c("Wait. She may be busy", "fine", "Later she writes, “I was at work! Hi!”"),
            c("Write “Why don’t you answer?!”", "sorry", "She writes, “I was at work. That felt like a lot.”")
          ]),
          sorry: n("You look at what you wrote.", [
            c("“Sorry. I’ll wait next time.”", "fine", "“Thanks,” she writes. “It’s okay.”"),
            c("Put the phone down for today", "bye", "A break can help you both.")
          ]),
          music: e("You both like music. That’s good to know."),
          bye: e("You ended the talk when you wanted to. You can write again tomorrow."),
          fine: e("People answer when they can. You two are good."),
          rule: e("You said what works for you, and she was fine with it.")
        },
        [["Practice texting", "openTexting"]]
      ),
      ch("nf-3", "Making plans", "cafe", ["Ines", "Morgan"], {
        start: n(
          "Ines asks, “Do you want to do something on Saturday?”",
          [
            c("“Yes! How about the park?”", "park", "“I like the park,” says Ines."),
            c("“I’m free at two. Are you?”", "time", "“Two is good,” says Ines."),
            c("“Not this time. Maybe another week.”", "no", "“Okay. Thanks for telling me,” says Ines.")
          ],
          {
            music: "You both like music. There’s a free concert in the park on Saturday.",
            noNight: "Ines says, “Daytime, right? I remember your rule.”"
          }
        ),
        park: n("Ines says, “Loud places are hard for me.”", [
          c("“We can meet by the pond. It’s quiet there.”", "pond", "“Perfect,” says Ines.", "pond"),
          c("“What would help?”", "ask", "“I bring headphones. And I may need a break.”")
        ]),
        time: n("You both want to remember it.", [
          c("Put it in my calendar", "cal", "Saturday, two o’clock, Ines."),
          c("Text her the day before to check", "check", "“Still on for tomorrow?” “Yes!”")
        ]),
        no: n("You feel a little bad for saying no.", [
          c("Offer another day", "other", "“Next Sunday?” you say. “Sure!” says Ines."),
          c("Leave it there. No is okay", "okay", "You finish your drinks and talk about foxes.")
        ]),
        pond: e("You have a day, a time and a quiet place."),
        ask: e("You asked, so now you know how to make it easy for both of you."),
        cal: e("It’s in your calendar. You won’t forget."),
        check: e("Checking the day before saves a lot of mix-ups."),
        other: e("You said no to one day, not to your friend."),
        okay: e("You said no, and you’re still friends. That’s how it should be.")
      }),
      ch("nf-4", "A mix-up", "park", ["Ines"], {
        start: n(
          "It’s 2:20. You are at the park, and Ines isn’t here. You feel hurt.",
          [
            c("Text “I’m here. Are you okay?”", "text", "She writes, “I’m at the front gate! Where are you?”"),
            c("Look for her in the park", "look", "She’s at the other gate. She looks upset, too."),
            c("Go home and stay mad", "mad", "At home, you still feel bad.")
          ],
          { pond: "You wait by the pond, where it’s quiet.", noNight: "You both wanted to meet in the daytime." }
        ),
        text: n("You are at two different gates.", [
          c("“Stay there. I’ll come to you.”", "found", "Two minutes later, you see her wave."),
          c("“I felt worried when you weren’t here.”", "told", "“Me too,” she writes. “I’m glad you wrote.”", "told")
        ]),
        look: n("Ines says, “I waited and waited!”", [
          c("“I think we mixed up the place.”", "found", "“Oh! I said the gate, and you said the pond.”"),
          c("“Can we start over?”", "over", "She takes a breath. “Yes. Hi!”")
        ]),
        mad: n("Later she calls. “I waited at the gate! Where were you?”", [
          c("Tell her how I felt, and listen to her", "told", "You both felt left out. Nobody did it on purpose.", "told"),
          c("“I don’t want to talk yet.”", "space", "“Okay,” she says. “Call me when you do.”")
        ]),
        found: e("It was a mix-up, not a mean thing. You still have an hour of sun."),
        told: e("You said how you felt, and she listened. That made it better."),
        over: e("You start over, and the day turns out fine."),
        space: e("You asked for time, and she gave it to you. You can call when you’re ready.")
      }),
      ch(
        "nf-5",
        "The birthday",
        "home",
        ["Ines"],
        {
          start: n(
            "Ines invites you to her birthday. There will be fifteen people.",
            [
              c("“Yes! Can I come early, when it’s quiet?”", "early", "“That would help me, too,” says Ines."),
              c("“Big parties are hard for me. Can we do something small?”", "small", "“Cake on Sunday? Just us?”"),
              c("“No, thank you. I hope it’s a great day.”", "no", "“I’ll miss you,” says Ines. “Thanks for telling me.”")
            ],
            {
              told: "After the mix-up, you both say the time and the place twice.",
              shared: "You think about the blue fox she drew on the first day."
            }
          ),
          early: n("You are the first one there. Ines is glad.", [
            c("Help put out the chairs", "help", "It’s good to have a job to do."),
            c("Stay for one hour, then go", "hour", "You tell her before the party gets loud.")
          ]),
          small: n("Ines waits for your answer.", [
            c("“I’d love that.”", "sunday", "She picks lemon cake. So do you."),
            c("“Can I think about it?”", "think", "“Sure. Tell me by Friday.”")
          ]),
          no: n("You want her to know you care.", [
            c("Make her a card with a fox on it", "card", "She puts it on her refrigerator."),
            c("Call her on the day", "call", "“You remembered!” she says.")
          ]),
          help: e("You know three new people now, and one good friend."),
          hour: e("One hour was just right. A good friend understands that."),
          sunday: e("Two forks, one cake and a lot of talking. It was a good birthday."),
          think: e("You can take time to decide. A friend can wait for an answer."),
          card: e("You said no to the party, and yes to your friend."),
          call: e("There are many ways to be there for a friend.")
        },
        [["Practice a conversation", "openConversation"]]
      )
    ]
  };

  const health = {
    id: "health-say",
    title: "My health, my say",
    blurb: "Five chapters about a sore knee. Priya is the doctor. Dana is your support person, if you want her there.",
    setting: "clinic",
    cast: ["Priya", "Dana"],
    chapters: [
      ch(
        "hs-1",
        "Something feels wrong",
        "home",
        ["Dana"],
        {
          start: n("Your knee hurts when you walk. It has hurt for three days.", [
            c("Show where it hurts on a body map", "map", "You mark your left knee.", "bodyMap"),
            c("Write down when it hurts", "notes", "You write: stairs, mornings, after work.", "notes"),
            c("Tell Dana, my support person", "tell", "Dana types, “Do you want help with a call?”")
          ]),
          map: n("The map asks how much it hurts.", [
            c("“It’s in the middle. It slows me down.”", "ready", "That’s a clear answer for the doctor."),
            c("“It hurts a lot today.”", "soon", "That means you should call today.")
          ]),
          notes: n("Your notes fit on one small page.", [
            c("Put the page in my bag", "ready", "It’s ready for the visit."),
            c("Show it to Dana", "shared", "“This helps,” she types. “You noticed a lot.”")
          ]),
          tell: n("You think about what you want.", [
            c("“Yes. Sit with me while I call.”", "soon", "Dana pulls up a chair."),
            c("“I’ll call by myself. Thanks.”", "own", "“Okay,” she types. “I’m here if you need me.”")
          ]),
          ready: e("You know what to tell the doctor. Next, you make a visit."),
          soon: e("You get ready to call the clinic today."),
          shared: e("You told someone, and you have it in writing."),
          own: e("It’s your body, and it’s your call to make.")
        },
        [["Show where it hurts", "openBodyMap"]]
      ),
      ch("hs-2", "Making the visit", "home", ["Dana"], {
        start: n(
          "You call the clinic. A voice asks, “What is the visit for?”",
          [
            c("“My knee hurts. It’s been three days.”", "when", "“I’m sorry to hear that. Let’s find a time.”"),
            c("“I’d rather tell the doctor.”", "private", "“That’s fine. Is it an emergency?”"),
            c("Ask Dana to start for me", "dana", "Dana’s device says, “The person who needs the visit is right here.”")
          ],
          { bodyMap: "Your body map is on the table in front of you.", notes: "Your notes are on the table in front of you." }
        ),
        when: n("“We have eight in the morning or three in the afternoon.”", [
          c("Pick three. Mornings are hard for me", "three", "“Three it is.”"),
          c("“Can I have extra time?”", "long", "“Yes. I’ll make it a long visit.”", "longVisit")
        ]),
        private: n("You think about it.", [
          c("“No. It can wait a few days.”", "three", "“Then how about Thursday at three?”"),
          c("“Can I see a doctor I know?”", "known", "“Priya is here on Thursday.”")
        ]),
        dana: n("The voice says, “Great. Can I talk with you, then?”", [
          c("Take the phone", "own", "You say your name. It gets easier after that."),
          c("Nod, and let Dana’s device say the rest", "help", "You pick the time. Dana’s device says it.")
        ]),
        three: e("Thursday at three. You put it in your calendar."),
        long: e("You get a long visit, so nobody has to hurry."),
        known: e("You will see Priya. Knowing the doctor helps."),
        own: e("You made your own visit. Dana gives you a thumbs-up."),
        help: e("You chose the time. Help with talking is still your choice.")
      }),
      ch(
        "hs-3",
        "Telling the doctor",
        "clinic",
        ["Priya", "Dana"],
        {
          start: n(
            "Priya, the doctor, turns to you. “Hi. What brings you in today?”",
            [
              c("Show the place that hurts", "show", "You point to your left knee."),
              c("“My knee hurts on the stairs.”", "say", "Priya writes it down and says a long word."),
              c("Look at Dana", "look", "Dana waits. Priya says to you, “Take your time. I’m asking you.”")
            ],
            {
              visitCard: "Priya reads your visit card first. “Thank you. This tells me what helps you.”",
              bodyMap: "Priya looks at your body map. “This is clear. Thank you.”",
              notes: "Priya reads your notes. “Stairs and mornings. That helps me.”",
              longVisit: "Priya sits down. “We have extra time today.”"
            }
          ),
          show: n("Priya asks you, “Can I touch your knee?”", [
            c("“Yes, but go slowly.”", "check", "She does it slowly and stops when you say so."),
            c("“Tell me before you touch me.”", "tellme", "“I will. First I’ll touch the side.”")
          ]),
          say: n("You don’t know that word.", [
            c("“What does that mean?”", "plain", "“It means the part that bends is sore.”"),
            c("“Can you write it down?”", "written", "She writes it down, with a small drawing.")
          ]),
          look: n("You take a breath.", [
            c("Point to my knee", "check", "“Got it,” Priya says to you."),
            c("“Can Dana’s device say it for me?”", "spoken", "“Of course,” Priya says. She keeps looking at you.")
          ]),
          check: e("Priya knows where it hurts, and you were in charge the whole time."),
          tellme: e("No surprises. That’s a fair thing to ask for."),
          plain: e("Now you understand. A good doctor likes that question."),
          written: e("You can read it again at home."),
          spoken: e("You had help with the words, and the visit was still about you.")
        },
        [["Make my visit card", "openHealthCards"]]
      ),
      ch(
        "hs-4",
        "Two choices",
        "clinic",
        ["Priya", "Dana"],
        {
          start: n(
            "Priya says to you, “You can do exercises, or you can wear a knee wrap. Both are okay.”",
            [
              c("“What’s good and bad about each one?”", "compare", "“Exercises take longer. The wrap helps sooner, but it can itch.”"),
              c("“What if I wait?”", "wait", "“It may get better by itself. It may also hurt longer.”"),
              c("“I want to think about it.”", "think", "“Of course,” says Priya. “It’s your knee.”")
            ],
            { visitCard: "Priya has your visit card on her desk. She goes at your speed.", longVisit: "There is still plenty of time." }
          ),
          compare: n("Now you know more.", [
            c("Pick the exercises", "ex", "Priya shows you two of them.", "exercises"),
            c("Pick the wrap", "wrap", "You try it on. It’s blue.", "wrap")
          ]),
          wait: n("You look at the calendar.", [
            c("Wait one week, then call", "week", "“Good plan,” says Priya. “Call sooner if it gets worse.”"),
            c("Start with the wrap", "wrap", "You try it on. It’s blue.", "wrap")
          ]),
          think: n("Priya gives you a page about both.", [
            c("Take the page home", "home", "You can read it with someone you trust."),
            c("“When do I need to decide?”", "deadline", "“Any time this week is fine.”")
          ]),
          ex: e("You asked, you compared, and you chose the exercises."),
          wrap: e("You chose the wrap. You can change your mind later."),
          week: e("Waiting is a choice, too. You know when to call."),
          home: e("You don’t have to decide in the room."),
          deadline: e("Now you know how much time you have.")
        },
        [["Help me decide", "openDecide"]]
      ),
      ch("hs-5", "How did it go?", "home", ["Dana"], {
        start: n(
          "Two weeks later, the clinic calls. “How is your knee?”",
          [
            c("“Better. The stairs are easier.”", "better", "“That’s good news!”"),
            c("“The same. I’m not happy with it.”", "same", "“Thank you for telling us. Let’s try something else.”"),
            c("“I stopped. I didn’t like it.”", "stopped", "“That’s okay. What didn’t you like?”")
          ],
          { exercises: "You have done your two exercises most days.", wrap: "The blue wrap is on the chair next to you." }
        ),
        better: n("The caller asks, “Any questions?”", [
          c("“Can I stop now?”", "stop", "“Ask Priya before you stop. I’ll put you through.”"),
          c("“What should I watch for?”", "watch", "“Call us if it swells or gets worse.”")
        ]),
        same: n("You think about the next step.", [
          c("Ask for a new visit", "visit", "“Thursday at three again?” “Yes, please.”"),
          c("Ask to see someone else", "other", "“You can do that. I’ll send you two names.”")
        ]),
        stopped: n("They want to hear the real reason.", [
          c("Tell the truth", "truth", "“It itched all day.” “Good to know. There are other kinds.”"),
          c("“I’d rather talk about it in person.”", "visit", "“Sure. Let’s find a time.”")
        ]),
        stop: e("You asked first. When it’s your own body, your own doctor or nurse can answer."),
        watch: e("You know when to call. When it’s your own body, ask your own doctor or nurse."),
        visit: e("You get another try. When something hurts, you can always ask your own doctor or nurse."),
        other: e("A second opinion is your right. Your own clinic can tell you how to get one."),
        truth: e("The truth gets you better help. Your own doctor or nurse needs it, too.")
      })
    ]
  };

  const speak = {
    id: "speaking-up",
    title: "Speaking up",
    blurb: "Five chapters at the community center. Movie night ends after the last ride home. You can do something about it.",
    setting: "centerhall",
    cast: ["Lee", "Robin"],
    chapters: [
      ch("su-1", "It isn’t fair", "centerhall", ["Lee"], {
        start: n("Movie night ends at nine. The last ride home is at 6:30. You can’t go.", [
          c("Say “That isn’t fair”", "say", "Lee hears you. “I can’t go, either!”"),
          c("Ask why the rides stop at 6:30", "why", "Robin says, “It has always been that way.”"),
          c("Go home and try to forget it", "home", "At home, you still think about it.")
        ]),
        say: n("Lee rolls closer.", [
          c("“Will you help me change it?”", "lee", "“Yes,” says Lee. “Let’s do it.”", "lee"),
          c("Write down what’s wrong", "wrote", "You write: no ride after 6:30.", "wrote")
        ]),
        why: n("That isn’t much of a reason.", [
          c("“Who can change it?”", "who", "“I can bring it to the board,” says Robin.", "whoDecides"),
          c("“I’d like to talk about it with you.”", "talk", "Robin opens the calendar. “Next week?”")
        ]),
        home: n("It still doesn’t feel right.", [
          c("Call Lee", "lee", "“It bothers me, too,” says Lee.", "lee"),
          c("Decide to ask about it tomorrow", "tomorrow", "You write “rides” on your hand.")
        ]),
        lee: e("Now there are two of you."),
        wrote: e("You have the problem in one clear line."),
        who: e("You know who decides. That’s a big step."),
        talk: e("You have a day to talk about it."),
        tomorrow: e("You didn’t forget, and that matters.")
      }),
      ch("su-2", "Who else?", "centerhall", ["Nia", "Lee"], {
        start: n(
          "You want to find more people who want later rides.",
          [
            c("Put up a sign: “Want later rides? Talk to me.”", "sign", "By lunch, three people have signed."),
            c("Ask people at lunch", "lunch", "Nia says, “I want that! But I’m scared to speak.”"),
            c("Do it alone", "alone", "You can. It may take longer.")
          ],
          { lee: "Lee already said yes. That makes two of you.", whoDecides: "You know the board decides. More names will help." }
        ),
        sign: n("One person wrote, “I don’t care about movies.”", [
          c("Count the names", "count", "Five people want later rides.", "names"),
          c("Ask that person what they do want", "want", "“A ride home from bowling!” That’s the same problem.", "names")
        ]),
        lunch: n("Nia looks at her tray.", [
          c("“You can come and just sit with us.”", "sit", "“I can do that,” says Nia."),
          c("“You can write it, and I’ll read it.”", "read", "Nia asks you for a pen.", "niaNote")
        ]),
        alone: n("You make a plan for one.", [
          c("Ask Lee to look at it", "look", "Lee has one good idea to add."),
          c("Keep it short and clear", "short", "One page is enough.")
        ]),
        count: e("Five names are harder to ignore than one."),
        want: e("You listened, and your group got bigger."),
        sit: e("Being there is a way to help, too."),
        read: e("Nia’s words will be in the room."),
        look: e("Your plan is yours, and it’s stronger now."),
        short: e("You have a clear plan. One person can start a change.")
      }),
      ch(
        "su-3",
        "What we want to say",
        "library",
        ["Lee", "Jordan"],
        {
          start: n(
            "You get ten minutes with Robin next week. What will you bring?",
            [
              c("A speak-up card with our main point", "card", "You write, “We want a ride home at nine.”", "speakCard"),
              c("A letter", "letter", "Your letter says what’s wrong, why, and what you want.", "letter"),
              c("Only my voice", "voice", "You say it to the mirror. It comes out fast.")
            ],
            { names: "You have a page of names, too.", niaNote: "Nia’s note is folded in your bag." }
          ),
          card: n("The card is short. That’s good.", [
            c("Practice it out loud", "practice", "The third time, it sounds just right."),
            c("Add one reason", "reason", "“Movie night ends at nine.” Now it makes sense to anyone.")
          ]),
          letter: n("The letter fits on one page.", [
            c("Ask Lee to read it", "check", "Lee finds one word to fix."),
            c("Ask everyone to sign it", "signed", "The page fills up with names.")
          ]),
          voice: n("You want to feel ready.", [
            c("Slow down and breathe", "practice", "It sounds clear now."),
            c("Write three words to help me", "words", "Ride. Nine. Movie.")
          ]),
          practice: e("You’ve said it before, so you can say it again."),
          reason: e("You have a main point and a reason."),
          check: e("Two people read it. It’s ready."),
          signed: e("The letter speaks for all of you."),
          words: e("Three words are enough to keep you on track.")
        },
        [
          ["Speak-up cards", "openAdvocacyCards"],
          ["Write a letter", "openLetterBuilder"]
        ]
      ),
      ch(
        "su-4",
        "The meeting",
        "office",
        ["Robin", "Lee"],
        {
          start: n(
            "Robin sits down. “What did you want to talk about?”",
            [
              c("“We want a ride home at nine.”", "ask", "Robin says, “Later rides cost money. I can’t promise.”"),
              c("“Can I read it from my page?”", "page", "“Please do,” says Robin."),
              c("“I need a minute first.”", "minute", "Everyone waits. Nobody minds.")
            ],
            {
              speakCard: "You put your speak-up card on the table, where Robin can read it.",
              letter: "Robin has your letter. “I read it twice,” Robin says.",
              names: "You put the page of names on the table."
            }
          ),
          ask: n("You expected that.", [
            c("“Can we try it one night a month?”", "once", "Robin thinks. “One night. That I can do.”", "oneNight"),
            c("“Who decides about the money?”", "board", "“The board. You can come to the next meeting.”", "board")
          ]),
          page: n("You read it slowly. The room is quiet.", [
            c("Look up and wait", "heard", "“That’s clear,” says Robin. “I’ll ask for it.”"),
            c("“What do you think?”", "once", "“Let’s try one night a month,” says Robin.", "oneNight")
          ]),
          minute: n("You feel ready now.", [
            c("Say the main point", "heard", "“A ride at nine. Got it,” says Robin."),
            c("Ask Lee to start", "lee2", "Lee says the first part. You say the rest.")
          ]),
          once: e("It’s not everything. It’s a start, and you got it."),
          board: e("You got a seat at the next board meeting."),
          heard: e("Robin wrote it down and will ask for it."),
          lee2: e("You did it together, and Robin listened.")
        },
        [["Practice my own meeting", "openMyMeeting"]]
      ),
      ch("su-5", "What changed", "theater", ["Lee", "Nia"], {
        start: n(
          "A month later, there is one late ride: the first Friday.",
          [
            c("Go to movie night", "movie", "The movie is good. The ride is there at nine."),
            c("Ask Robin about the other Fridays", "more", "“Not yet,” says Robin. “Show me that people use it.”"),
            c("Tell the others the news", "tell", "Everyone cheers. One person wanted it every week.")
          ],
          { oneNight: "One night a month was your idea.", board: "You spoke at the board meeting. Your hands shook, and you did it." }
        ),
        movie: n("On the way home, you and Lee talk.", [
          c("“What should we fix next?”", "next", "Lee already has a list."),
          c("Just enjoy it tonight", "enjoy", "The city lights go by.")
        ]),
        more: n("You think about how to show it.", [
          c("Keep a list of who rides", "list", "Nine people the first night!"),
          c("Ask again in two months", "again", "You put it in your calendar.")
        ]),
        tell: n("They look at you.", [
          c("“We got a start. Let’s keep trying.”", "again", "Heads nod around the table."),
          c("“Come to the next meeting with me.”", "join", "Two hands go up.")
        ]),
        next: e("You changed one thing. You can change another."),
        enjoy: e("You worked for this night. Enjoy it."),
        list: e("Now you have numbers to show. That helps next time."),
        again: e("Change can be slow. You got a ride, and you’re not done."),
        join: e("You started alone. Now you’re a group.")
      })
    ]
  };

  const hospital = {
    id: "hospital-stay",
    title: "A night in the hospital",
    blurb: "Three chapters: getting ready, the night, and going home. If you made a hospital card, the nurses have read it.",
    setting: "ward",
    cast: ["Casey", "Dana"],
    chapters: [
      ch(
        "ho-1",
        "Getting ready",
        "home",
        ["Dana"],
        {
          start: n(
            "You will stay in the hospital for one night. Casey, a nurse, calls to tell you the plan.",
            [
              c("“What happens first?”", "plan", "“A bracelet, a gown, a bed, then a test.”"),
              c("“Can someone stay with me?”", "stay", "“Yes. One person can stay until nine.”"),
              c("“I’m scared.”", "scared", "“Lots of people are. What helps you?”")
            ],
            { hospitalCard: "Casey says, “I have your hospital card. Thank you for telling us what helps.”" }
          ),
          plan: n("That’s a lot to remember.", [
            c("Write down the steps", "pack", "You check them off as you pack."),
            c("Ask for pictures of each step", "pics", "Casey sends you four pictures.")
          ]),
          stay: n("Who do you want there?", [
            c("Ask Dana", "dana", "Dana types, “I’ll be there.”", "person"),
            c("Ask someone in my family", "fam", "They say yes right away.", "person")
          ]),
          scared: n("You think about what helps.", [
            c("“My own pillow.”", "pillow", "“Bring it. Put your name on it.”", "pillow"),
            c("“Knowing the plan.”", "pics", "Casey sends you four pictures, one for each step.")
          ]),
          pack: e("Bag packed: charger, headphones, medicine list, slippers. You’re ready."),
          pics: e("You look at the pictures the night before. No surprises."),
          dana: e("Dana will be next to you. You pack your bag together."),
          fam: e("You won’t be alone. You pack your bag together."),
          pillow: e("Your pillow is the first thing in the bag.")
        },
        [["Make my hospital card", "openHealthCards"]]
      ),
      ch("ho-2", "The night", "ward", ["Casey"], {
        start: n(
          "It’s dark. A machine beeps. People you don’t know walk by.",
          [
            c("Press the call button", "press", "Casey comes. “What do you need?”"),
            c("Put on my headphones", "phones", "It’s quieter. Then someone touches your arm."),
            c("Lie still and hope it stops", "still", "It doesn’t stop. The call button is next to your hand.")
          ],
          {
            hospitalCard: "Your hospital card is on the door. Each nurse knocks and says their name.",
            pillow: "Your own pillow smells like home.",
            person: "Your support person just went home. They come back at eight."
          }
        ),
        press: n("Casey waits for your answer.", [
          c("“The beeping is too loud.”", "low", "Casey turns it down and closes the door halfway."),
          c("“Who are all these people?”", "who", "Casey tells you who is working tonight.")
        ]),
        phones: n("It’s a man in blue. He didn’t say anything first.", [
          c("“Stop. Tell me first.”", "told", "“You’re right. I’m sorry. I need to check your arm.”"),
          c("“Who are you?”", "who", "“I’m Omar. I check everyone at ten.”")
        ]),
        still: n("You can’t sleep.", [
          c("Press it. It’s okay to ask", "low", "“I’m glad you called,” says Casey."),
          c("Turn on the small light", "light", "You can see the room. That’s better.")
        ]),
        low: e("It’s quiet enough to sleep. You can press the button again any time."),
        who: e("Now they aren’t strangers. You close your eyes."),
        told: e("He tells you each step now. You have the right to know."),
        light: e("The light helps. If you need more help, the button is right there.")
      }),
      ch(
        "ho-3",
        "Going home",
        "ward",
        ["Casey", "Dana"],
        {
          start: n(
            "You can go home today. Casey gives you four pages to read.",
            [
              c("“Can you tell me in plain words?”", "plain", "“One pill with breakfast. No heavy lifting. Come back Tuesday.”"),
              c("“Can Dana hear this, too?”", "dana", "“If you want her to,” says Casey. Dana comes in."),
              c("Put the pages in my bag", "bag", "Casey asks, “Do you have any questions?”")
            ],
            {
              hospitalCard: "Casey has your hospital card in her hand. She goes at your speed.",
              person: "Your support person is back, with your coat."
            }
          ),
          plain: n("Three things. You can do three things.", [
            c("Say them back to Casey", "back", "You get all three right."),
            c("Put them in My day", "cal", "Pill, rest, Tuesday visit.")
          ]),
          dana: n("Dana gets ready to take notes.", [
            c("“Write down who to call if it gets worse.”", "call", "Casey circles the number on the page."),
            c("“Show me which pill it is.”", "pill", "It’s the small white one.")
          ]),
          bag: n("You do have one.", [
            c("“When do I take the pill?”", "back", "“With breakfast.” You say it back."),
            c("“Can I call if I forget?”", "call", "“Any time. The number is on page one.”")
          ]),
          back: e("You know the plan by heart. Time to go home."),
          cal: e("The plan is on your day, so you don’t have to hold it in your head."),
          call: e("You know who to call. Your own bed feels great tonight."),
          pill: e("You’ve seen it, so there’s no mix-up tomorrow.")
        },
        [["Pill organizer practice", "openMedRoutine"]]
      )
    ]
  };
  return [around, friend, health, speak, hospital];
})();
if (typeof module === "object" && module.exports) module.exports = moreChapters;
