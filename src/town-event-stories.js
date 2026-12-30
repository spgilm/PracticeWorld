/**
 * town-event-stories.js — Two or three stories for each town event, in the engine's format. town-events.js reads them by event id.
 * Every story branches for real (roadmap items 216–230): the same choice can go another way (`or`), an early choice comes
 * back later (`sets`, `when`, `needs`), and a later part can be another day, place or person (`time`, `at`, `with`).
 */
const townEventStories = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  /** Another way the same choice can go. */
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const has = (fact, text) => ({ has: fact, text });
  /** `hour` is for a story whose words don't say that it is morning or night (acting.js). */
  const story = (id, title, setting, cast, nodes, hour) => ({
    id,
    title,
    group: "town",
    setting,
    cast,
    card: "",
    start: "start",
    nodes,
    ...(hour ? { hour } : {})
  });
  return Object.freeze({
    market: [
      story("ev-market-pay", "Paying at a stall", "marketbusy", ["Mei"], {
        start: n("Apples are $2 a bag. You have a $5 bill.", [
          c("Hand over the $5 and wait for change", "change", "Mei gives you your change and a smile.", {
            or: [or("change", "Mei is busy. She gives you some change and turns to the next person.", { sets: "short" })]
          }),
          c("Ask “How much for two bags?”", "two", "“Four dollars,” Mei says. “They’re sweet today.”")
        ]),
        two: n("Two bags would leave you with $1. You planned to buy bread, too. Bread is $3.", [
          c("Buy two bags", "home", "Mei gives you two bags and $1 back.", { sets: "lots" }),
          c("Buy one bag, and bread with the rest", "bread", "You have $3 left. That is just enough for bread.")
        ]),
        change: n("The change is in your hand. The next person is waiting.", [
          c("Step to the side and count it", "count", "You take your time. Nobody minds."),
          c("Put it in my pocket and go", "home", "You take your apples and walk on.")
        ]),
        count: n(
          "You should get $3 back. You have $3.",
          [
            c("Say “Thank you” and look around", "bread", "Mei waves. You have $3 to spend."),
            c("Ask Mei to count it with me", "helped", "Mei counts out loud with you."),
            c("Say “I think I’m missing a dollar”", "fixed", "Mei looks. “Oh! You’re right. Here you go.”", { needs: "short" })
          ],
          { when: [has("short", "You should get $3 back. You only have $2.")] }
        ),
        bread: end("You have apples and bread, and you knew what each thing cost."),
        helped: end("Counting together is quick, and now you’re both sure."),
        fixed: end("Mei made a mistake, and you spotted it. Most people are glad when you tell them kindly."),
        home: end("You empty your pocket on the table. Three dollars, just right.", {
          time: "Later, at home",
          at: "home",
          with: ["Player"],
          when: [
            has("short", "You empty your pocket. There is a dollar missing. Next week you’ll count it at the stall."),
            has("lots", "You have a lot of apples and no bread. You bake some, and share a bag with a neighbor.")
          ]
        })
      }),
      story("ev-market-sample", "Trying a sample", "marketbusy", ["Kwame"], {
        start: n("Kwame holds out some honey on a little stick. “Want to try it?”", [
          c("Say “Yes, please” and try it", "liked", "It’s sweet. Kwame says it comes from a farm nearby.", {
            or: [or("disliked", "It’s sticky and very sweet. You don’t like it much.")]
          }),
          c("Say “No, thank you”", "no", "Kwame says, “No problem! Have a good day.”"),
          c("Ask “Does it cost anything?”", "liked", "“It’s free,” says Kwame. You try some. It’s good!")
        ]),
        liked: n("Kwame says, “It’s $9 a jar.” You have $10 for the rest of the week.", [
          c("Ask if there is a smaller jar", "small", "Kwame finds one for $4.", {
            or: [or("nosmall", "“Sorry, just the big ones today,” says Kwame.")]
          }),
          c("Say “Not today, thank you”", "no", "“Sure thing,” says Kwame."),
          c("Buy the big jar", "broke", "You have $1 left. The jar is heavy and golden.")
        ]),
        disliked: n("Kwame asks, “Good, right?”", [
          c("Say “It’s not for me, but thanks”", "honest", "Kwame laughs. “More for the bears!”"),
          c("Say “Yes” to be nice", "pushed", "Kwame smiles and picks up a jar for you.")
        ]),
        pushed: n("Now he is holding out a jar. “Nine dollars.”", [
          c("Say “No, thank you. I’m just looking”", "honest", "He puts it back. “No problem at all.”"),
          c("Buy it, because he’s waiting", "broke", "You pay. You don’t really want it.", { sets: "unwanted" })
        ]),
        nosmall: n("The big jar would take almost all your money.", [
          c("Ask when he’ll be back", "later", "“Every Saturday,” says Kwame. “I’ll save you a small one.”"),
          c("Buy it with a friend and share", "share", "You call Nia. She says she’ll pay half.")
        ]),
        no: end("You can look, taste or walk by. A sample doesn’t mean you have to buy."),
        small: end("You got the honey you liked, and you still have $6 for the week."),
        honest: end("You told the truth in a kind way. Nobody was upset."),
        later: end("The next Saturday, Kwame hands you a small jar. You had time to plan for it.", { time: "A week later" }),
        share: end("You and Nia each have half a jar. That’s plenty.", { time: "That afternoon", at: "home", with: ["Nia"] }),
        broke: end("There is honey on your toast, but no money for the bus. You ask for help to plan next week.", {
          time: "Two days later",
          at: "home",
          with: ["Player"],
          when: [has("unwanted", "The jar sits on the shelf. Next time you can say no, even when someone is waiting.")]
        })
      })
    ],
    talent: [
      story("ev-talent-sign", "Signing up", "street", ["Nia"], {
        start: n("Nia is taking names for the talent show. You could sing, or just watch.", [
          c("Sign up to sing one song", "signed", "Nia writes your name down. You’re fourth.", {
            or: [or("full", "Nia looks at her list. “Oh no. It’s full tonight.”")]
          }),
          c("Say you’ll watch this time", "watch", "“Great, save a seat in front,” Nia says."),
          c("Ask “Can I help some other way?”", "helper", "“Yes! I need someone to hold the lights,” says Nia.")
        ]),
        full: n("You wanted to sing.", [
          c("Ask to go first next month", "next", "Nia writes your name at the top of the new list."),
          c("Ask if I can sing with someone", "duet", "Nia asks Andre. “Sure, come and sing with me!” he says."),
          c("Tell Nia I’m disappointed", "next", "“I’m sorry,” says Nia. “You’ll be first next month.”")
        ]),
        signed: n(
          "Three people have gone. You’re next, and your hands are shaking.",
          [
            c("Take three slow breaths and go", "sing", "Your shoulders drop. You walk to the front."),
            c("Ask Nia to stand near me", "sing", "Nia stands by the stage where you can see her.", { sets: "nia" }),
            c("Say “I changed my mind”", "changed", "“That’s fine,” says Nia. She calls the next name.")
          ],
          { time: "That night" }
        ),
        sing: n(
          "In the middle of the song, you forget the words.",
          [
            c("Hum until I remember", "clap", "You hum. Then the words come back."),
            c("Stop and say “Let me start again”", "clap", "People clap to cheer you on. You start again."),
            c("Leave the stage", "left", "You walk off. Your face feels hot.")
          ],
          { when: [has("nia", "In the middle of the song, you forget the words. You see Nia. She smiles and claps along.")] }
        ),
        duet: end("You and Andre sing together. It’s easier with a friend next to you.", { with: ["Andre"] }),
        next: end("You practice all month. When Nia calls your name first, you’re ready.", { time: "A month later" }),
        helper: end("You held the lights for the whole show. Everyone thanked the helpers, too."),
        watch: end("You had a front seat and a good night. Watching is taking part, too."),
        clap: end("Everyone claps. Nobody minded that you forgot. They saw you keep going."),
        changed: end("You watched the rest with Nia. You can say yes and then change your mind."),
        left: end("Nia finds you. “That was brave,” she says. You can try again, or not. It’s up to you.")
      }),
      story(
        "ev-talent-cheer",
        "Cheering for a friend",
        "street",
        ["Andre"],
        {
          start: n("Andre is about to juggle for the crowd. He looks nervous.", [
            c("Say “You’ve got this!”", "show", "Andre takes a deep breath and smiles.", {
              or: [or("quiet", "Andre shakes his head. “Please don’t talk to me right now.”")]
            }),
            c("Ask “What would help?”", "show", "“Just stand where I can see you,” says Andre.", { sets: "asked" }),
            c("Give him a thumbs-up", "show", "Andre gives you a thumbs-up back.")
          ]),
          quiet: n("He isn’t mad at you. He needs quiet.", [
            c("Nod and give him space", "show", "Andre closes his eyes. He looks calmer.", { sets: "asked" }),
            c("Say “I was only trying to help!”", "show", "Andre looks at the ground. Now he has two things to worry about.", {
              mood: { Andre: "sad" }
            })
          ]),
          show: n(
            "In the middle of his act, Andre drops a ball. A few people laugh.",
            [
              c("Clap and cheer", "after", "Andre hears you. He picks up the ball and starts again."),
              c("Stay quiet and watch", "after", "Andre picks up the ball and starts again."),
              c("Laugh, too", "hurt", "Andre sees you laughing.", { mood: { Andre: "sad" } })
            ],
            {
              when: [has("asked", "Andre drops a ball. A few people laugh. He looks for you in the crowd.")]
            }
          ),
          hurt: n("After the show, Andre walks past you.", [
            c("Say “I’m sorry I laughed”", "mended", "Andre stops. “It hurt when you did that. Thanks for saying it.”"),
            c("Say “It was only a joke”", "apart", "“It wasn’t funny to me,” says Andre. He goes home."),
            c("Send a sorry message tonight", "mended", "He answers in the morning: “Okay. Thank you.”")
          ]),
          after: n("After the show, Andre asks, “How was it? Tell me the truth.”", [
            c("Say “You dropped one, and you kept going”", "true", "Andre laughs. “I did keep going!”"),
            c("Say “It was perfect!”", "perfect", "Andre says, “I dropped a ball. You saw it.”"),
            c("Ask how he feels about it", "true", "“Better than I thought,” says Andre.")
          ]),
          true: end("You were honest and kind at the same time. Andre asks you to come to the next one."),
          perfect: end("Andre knows you meant well. Next time you can say one true thing you liked."),
          mended: end("Saying sorry didn’t undo it, but it helped. You and Andre are okay."),
          apart: end("Andre doesn’t call for a few days. You can still say sorry. It’s not too late.", { time: "Later that week" })
        },
        "evening"
      ),
      story(
        "ev-talent-late",
        "Coming in late",
        "street",
        ["Nia", "Walt"],
        {
          start: n("The talent show has already started. Two acts are over. People are clapping.", [
            c("Ask Nia “What comes next?”", "plan", "“Andre juggles. After that, two more acts,” whispers Nia."),
            c("Stand at the back and look around", "plan", "Nia sees you. She holds up three fingers: three more acts."),
            c("Go home, because I missed it", "door", "You turn around. Nia waves at you.")
          ]),
          door: n("“You’re not too late!” says Nia. “There are still three acts.”", [
            c("Stay for one act", "seat", "“One is great,” says Nia."),
            c("Say “Not tonight, thanks”", "home", "“Okay. See you around!” says Nia.")
          ]),
          plan: n("There’s a seat at the side and one in the middle of a row.", [
            c("Sit at the side", "seat", "You sit down without anyone standing up."),
            c("Wait for the clapping, then go to the middle", "seat", "Andre bows. People let you through.", {
              or: [or("taken", "Someone else sits down just before you.")]
            }),
            c("Stay at the back", "seat", "You can see everything, and you can leave when you want.")
          ]),
          taken: n("The seat in the middle is taken. The next act gets ready.", [
            c("Ask Walt if the chair beside him is free", "seat", "Walt moves his coat. “It is now!”"),
            c("Stand at the back", "seat", "You can see everything from here.")
          ]),
          seat: n("After Andre’s act, Walt leans over. “Did you like the first singer?”", [
            c("Say “I came in late. How was it?”", "told", "“She sang about her cat,” says Walt. He laughs."),
            c("Say “I missed that one. I liked Andre!”", "told", "“Me too! He never dropped a ball,” says Walt."),
            c("Say “Yes, very much”", "asked", "“Which song did you like best?” asks Walt."),
            c("Wave goodbye after Andre’s act", "oneAct", "Walt waves back.")
          ]),
          asked: n("You didn’t hear any song.", [
            c("Say “I wasn’t here yet. I just said yes”", "told", "Walt smiles. “I do that too. Let me tell you about it.”"),
            c("Say “I don’t know”", "told", "“They were all good,” says Walt. He looks back at the stage.")
          ]),
          told: n("“Two more acts,” whispers Nia.", [
            c("Stay to the end", "stayed", "Everyone claps, and so do you."),
            c("Stay for one more act, then leave", "left", "You watch the next act and leave during the applause."),
            c("Leave now, between two acts", "oneAct", "Walt makes room for you.")
          ]),
          oneAct: end("You watched one act. You leave after Andre, with two acts still to go."),
          stayed: end(
            "You saw the last three acts together. Nobody minds that you came late, and you enjoyed the part you were there for."
          ),
          left: end("You saw two acts, and that was enough for tonight. Nia waves. Leaving early is fine, too."),
          home: end("You had a quiet evening. Next month you can come at the start, or in the middle again.", {
            time: "Later that evening",
            at: "home",
            with: ["Player"]
          })
        },
        "evening"
      )
    ],
    bowling: [
      story("ev-bowling-shoes", "Renting shoes", "bowling", ["Ray"], {
        start: n("You need bowling shoes. Ray is at the counter.", [
          c("Tell Ray my shoe size", "try", "Ray hands you a pair. “These should fit.”", {
            or: [or("out", "“We’re all out of that size,” says Ray. “It’s busy tonight.”")]
          }),
          c("Say I don’t know my size", "try", "Ray says, “Look inside your shoe. The number is there.”"),
          c("Ask for shoes that are easy to close", "easy", "Ray finds a pair with straps. “Good idea.”")
        ]),
        out: n("Ray has one size bigger and one size smaller.", [
          c("Try the bigger ones", "try", "They’re a bit loose, but nothing hurts."),
          c("Try the smaller ones", "tight", "You squeeze your feet in."),
          c("Wait for my size", "easy", "Ten minutes later, someone gives back your size.")
        ]),
        try: n("You walk to your lane. The left shoe rubs your heel.", [
          c("Go back and ask for another pair", "easy", "Ray swaps them. “Happens all the time.”"),
          c("Bowl anyway", "tight", "You don’t want to miss your turn.")
        ]),
        tight: n("Your foot hurts more after every turn.", [
          c("Stop and change the shoes now", "late", "Your friends wait two minutes. It’s no big deal."),
          c("Sit out the rest of the game", "sit", "You keep score for everyone."),
          c("Don’t say anything", "blister", "You finish the game. Every step hurts.")
        ]),
        easy: end("Your feet feel good all night. Asking again took one minute."),
        late: end("You wish you’d changed them sooner. But you did fix it, and you had fun."),
        sit: end("You still had a good time. Next time, ask for a new pair early."),
        blister: end("There is a big blister on your heel. You clean it and cover it. Next time, you’ll speak up.", {
          time: "The next morning",
          at: "home",
          with: ["Player"]
        })
      }),
      story("ev-bowling-turn", "Taking turns", "bowling", ["Lena"], {
        start: n("Lena knocked down every pin and is cheering. It’s your turn now.", [
          c("Say “Nice one!” and take my turn", "gutter", "Lena says, “Your turn. Go for it!”"),
          c("Wait for Lena to finish cheering", "gutter", "After a moment Lena says, “Oh, your turn!”", {
            or: [or("skipped", "Lena is so excited that she picks up the ball and bowls again.")]
          })
        ]),
        skipped: n("Lena just took your turn. She didn’t notice.", [
          c("Say “That was my turn”", "gutter", "“Oh! Sorry! You go twice, then,” says Lena.", { sets: "twice" }),
          c("Let it go this time", "gutter", "You wait. Then it’s your turn."),
          c("Get mad and sit down", "upset", "Lena looks confused. “What’s wrong?”", { mood: { Lena: "confused" } })
        ]),
        upset: n("She doesn’t know what happened.", [
          c("Tell her “You took my turn”", "gutter", "“I did? I’m sorry! Take two turns,” says Lena.", { sets: "twice" }),
          c("Say “Nothing”", "home", "Lena shrugs and keeps playing. You still feel mad.")
        ]),
        gutter: n(
          "Your ball rolls into the side. No pins fall.",
          [
            c("Ask for the bumpers", "bumpers", "Ray puts up the bumpers. The ball can’t roll off now."),
            c("Use the ramp", "bumpers", "You line it up and let go. The ball rolls straight."),
            c("Laugh and try again", "again", "You try again and hit two pins."),
            c("Take my second turn", "again", "This time four pins fall!", { needs: "twice" })
          ],
          { time: "Your turn" }
        ),
        bumpers: end("You hit seven pins. Bumpers and ramps are for anyone who wants them."),
        again: end("Lena cheers for you as loudly as she did for herself."),
        home: end("You go home mad about something Lena doesn’t know about. You can tell her tomorrow.", {
          time: "That night",
          at: "home",
          with: ["Player"]
        })
      }),
      story(
        "ev-bowling-watch",
        "Just watching",
        "bowling",
        ["Lena", "Ray"],
        {
          start: n("Your friend Lena is going to bowl. You came to watch, not to play.", [
            c("Tell Ray “I’m here to watch”", "seat", "“Watching is free,” says Ray. “You don’t need shoes.”", {
              or: [or("asked", "“Are you sure?” asks Ray. “It’s half price tonight.”")]
            }),
            c("Sit down behind Lena’s lane", "seat", "The chairs are soft. You can see all the pins."),
            c("Ask Lena where I can sit", "seat", "Lena points on her board: “Here, next to my bag.”")
          ]),
          asked: n("Ray holds up a pair of shoes.", [
            c("Say “Yes, I’m sure. Just watching”", "seat", "“Got it,” says Ray. He puts the shoes away."),
            c("Shake my head and point to the chairs", "seat", "“Okay! Have a good time,” says Ray.")
          ]),
          seat: n("Lena knocks down nine pins. One is left.", [
            c("Cheer", "turn", "Lena laughs and gives you a high five."),
            c("Give her a thumbs-up", "turn", "Lena sees it and smiles."),
            c("Hold her drink while she throws again", "turn", "Lena needs both hands. The last pin falls!")
          ]),
          turn: n("There’s an empty line on the screen. Lena’s board says, “Want a turn?”", [
            c("Say “No, thanks. I like watching”", "end", "Lena nods and throws the next ball."),
            c("Say “You take my turn”", "end", "Lena grins. She gets two turns in a row."),
            c("Ask her to stop asking", "quiet", "Lena puts a hand on her heart. “Sorry,” says her board."),
            c("Say “I’m going home now”", "early", "Lena waves with her free hand.")
          ]),
          early: end("You saw half of the game. Lena texts you: she won by four pins. You can leave when you want.", {
            time: "Later",
            at: "home",
            with: ["Player"]
          }),
          quiet: end("Lena doesn’t ask again. You watch the rest of the game together, and it’s a good night."),
          end: end("Lena wins by four pins. You never threw a ball, and you had a good time. Both are true.")
        },
        "evening"
      )
    ],
    books: [
      story("ev-books-find", "Finding a book", "library", ["Priya"], {
        start: n("You want a cookbook, but there are hundreds of books.", [
          c("Ask Priya where the cookbooks are", "table", "Priya points to a table. “Cooking is over there.”", {
            or: [or("busy", "Priya is helping someone. She doesn’t see you.")]
          }),
          c("Look through every table", "tired", "You look and look. There are so many books."),
          c("Read the signs on the tables", "table", "You find one that says “Food.”")
        ]),
        busy: n("There are two people in front of you.", [
          c("Wait for my turn", "table", "Priya turns to you. “Thanks for waiting! Cooking is by the window.”"),
          c("Ask someone else with a name tag", "table", "Omar walks you to the right table."),
          c("Say “Excuse me!” while she’s talking", "table", "Priya holds up one finger. A minute later she helps you.")
        ]),
        tired: n("It’s noisy and your legs are tired. You still don’t have a cookbook.", [
          c("Ask for help now", "table", "“I should have asked you first!” says Priya. She shows you the table."),
          c("Sit in the reading corner first", "table", "You rest. From your chair, you see the food table."),
          c("Go home without one", "none", "You leave. You’re not sorry to be out of the noise.")
        ]),
        table: n("You find two cookbooks. One has a picture for each step. One was made by a famous chef. You have $1.", [
          c("Buy the one with pictures", "cook", "Priya puts it in a bag for you."),
          c("Buy the chef’s book", "hard", "It’s big and shiny."),
          c("Ask if the library has one to borrow", "borrow", "“Yes, for free,” says Priya. “You can keep it for three weeks.”")
        ]),
        cook: end("You follow the pictures and make soup. It’s good. You mark the page.", {
          time: "On Sunday",
          at: "kitchen",
          with: ["Player"]
        }),
        hard: end("The words are small and there are no pictures. You ask your roommate to cook from it with you.", {
          time: "On Sunday",
          at: "kitchen",
          with: ["Sam"]
        }),
        borrow: end("You try the book before you spend any money. Smart."),
        none: end("Too much noise is a good reason to leave. You can ask what time is quiet and go back then.")
      }),
      story("ev-books-card", "Getting a library card", "library", ["Omar"], {
        start: n("Omar says you can get a free library card today.", [
          c("Ask what I need to bring", "papers", "“An ID, and something with your address,” Omar says."),
          c("Say I’ll come back another day", "later", "Omar gives you a page with the opening hours."),
          c("Ask what a card is for", "papers", "“Books, movies, and the computers,” says Omar. “You just need an ID and your address.”")
        ]),
        papers: n("You have your ID. You don’t have anything with your address on it.", [
          c("Ask what else would work", "email", "“An email from your bank is fine,” says Omar.", {
            or: [or("letter", "“Sorry, it has to be on paper,” says Omar. “A letter or a bill.”")]
          }),
          c("Go home and look for a letter", "letter", "You remember a letter from the electric company."),
          c("Say “Never mind” and leave", "later", "Omar says, “We’re here every day but Sunday.”")
        ]),
        email: n("You find the email on your phone. Omar needs to see your address.", [
          c("Hold the phone and show him that part", "card", "He reads it and types it in. The phone stays with you."),
          c("Hand him my phone", "card", "He reads it and gives it back. You can also hold it yourself.")
        ]),
        letter: n(
          "You find two letters. One is from the electric company. One has your doctor’s notes in it.",
          [
            c("Take the electric one", "card", "Omar looks at it and gives it back."),
            c("Take the doctor’s one", "card", "Omar only looks at the address. Next time, take one that isn’t private."),
            c("Ask my roommate which one is best", "card", "“The electric one. The other one is private,” says Sam. Omar takes it.")
          ],
          { time: "The next day", at: "home", with: ["Player"] }
        ),
        card: n(
          "You have a card! You borrow a movie. It was due back yesterday, and you forgot.",
          [
            c("Take it back today and say sorry", "back", "“No problem,” says Omar. “There’s no fee here.”", {
              or: [or("fee", "“It’s fifty cents,” says Omar. “You can pay when you like.”")]
            }),
            c("Call and ask for more time", "more", "“Sure. You can keep it one more week,” says Omar."),
            c("Hide it and never go back", "hidden", "You put the movie under the bed.")
          ],
          { time: "Three weeks later", at: "library", with: ["Omar"] }
        ),
        back: end("Everyone forgets sometimes. You put the next date in your calendar."),
        fee: end("You paid fifty cents and picked a new movie. A late movie is a small problem."),
        more: end("One phone call gave you a whole week. You can ask for more time before the day comes, too."),
        hidden: end("You miss the library. A month later you take it back. Omar just says, “Good to see you!”", {
          time: "A month later"
        }),
        later: end("The card is free any day. You can go back when you have what you need.")
      }),
      story("ev-books-swap", "A swap", "library", ["Ines"], {
        start: n("Ines has a book about trains. It’s her own, not from the sale. You have a book about birds.", [
          c("Ask “Do you want to swap?”", "look", "“Maybe,” says Ines. “Can I look at yours first?”", {
            or: [or("no", "Ines holds her book tight. “No. I want to keep this one.”")]
          }),
          c("Ask “Can I look at your book?”", "look", "Ines hands it to you. She looks at your bird book."),
          c("Offer her $1 for it", "no", "“It’s not for sale,” says Ines. “It’s mine.”")
        ]),
        look: n("You each look at the other one’s book. Nobody has said yes yet.", [
          c("Ask “Is it a deal?”", "deal", "“Deal!” says Ines.", {
            or: [or("no", "“No, I like mine better,” says Ines. She gives your book back.")]
          }),
          c("Give hers back. I want to keep mine", "kept", "“Okay,” says Ines. She gives you your bird book, too."),
          c("Ask to swap for one week", "week", "“Good idea,” says Ines. You both write down the day.")
        ]),
        no: n("Ines said no. The train book is still hers, and the bird book is still yours.", [
          c("Say “That’s okay”", "kept", "“Thanks for asking me,” says Ines."),
          c("Ask Omar for a train book", "table", "Omar finds one on the sale table for $1."),
          c("Ask her again and again", "tired", "Ines turns away. “I already said no.”")
        ]),
        table: n("This train book costs $1. Ines is keeping hers. What would you like to do?", [
          c("Put it back", "kept", "You leave the sale book on the table."),
          c("Buy it for $1", "found", "You pay Omar $1 for the book on the table.")
        ]),
        deal: end("You both said yes, so now the books change owners. The train book is yours."),
        week: end("You each lend a book. Next week they go back home.", { time: "A week later" }),
        kept: end("Everyone keeps their own book. You can ask for a swap, and either of you can say no."),
        found: end("Now you have a train book, and Ines has hers. You read them side by side."),
        tired: end("Ines goes to another table. A no doesn’t need a reason. You can say sorry later.")
      })
    ],
    garden: [
      story("ev-garden-job", "Picking a job", "garden", ["Sofia"], {
        start: n("Sofia asks if you’d like to plant seeds or water the beds.", [
          c("Plant seeds", "plant", "Sofia shows you how deep to plant them."),
          c("Water the beds", "water", "You fill the watering can. It’s heavy."),
          c("Ask for a job I can do sitting down", "sit", "“You can plant in the tall beds,” says Sofia. “They have a bench.”")
        ]),
        plant: n("After a while, your knees hurt from kneeling.", [
          c("Ask for something to kneel on", "grow", "Sofia brings a soft pad. Much better."),
          c("Move to the tall beds with the bench", "sit", "You sit down and keep planting."),
          c("Keep going until it’s done", "sore", "You finish the row. It’s hard to stand up.")
        ]),
        water: n("You aren’t sure how much water is enough. The ground looks wet.", [
          c("Ask Sofia how much to use", "grow", "“Count to five for each plant,” she says."),
          c("Keep pouring to be safe", "grow", "Soon there are puddles around the little plants.", { sets: "wet" }),
          c("Swap jobs with someone", "sit", "Gus takes the can. You take his place on the bench.")
        ]),
        sore: end("Your knees are sore for two days. The row looks great, but next time you’ll use a pad.", {
          time: "The next day",
          at: "home",
          with: ["Player"]
        }),
        sit: end("You planted twenty seeds without standing up once. There is more than one way to garden."),
        grow: n(
          "You go back to see how things are growing.",
          [
            c("Look for the little green plants", "sprouts", "There they are! Tiny green leaves in a row.", {
              or: [or("nothing", "You look and look. Nothing has come up.")]
            }),
            c("Ask Sofia how they did", "sprouts", "“Come and see!” says Sofia. Most of them came up.", {
              or: [or("nothing", "“Not this time,” says Sofia. “The birds ate the seeds.”")]
            })
          ],
          { time: "Two weeks later", when: [has("wet", "You go back to see how things are growing. One corner is still very wet.")] }
        ),
        nothing: n("You did the work, and it didn’t grow. That happens in gardens.", [
          c("Ask to plant again", "again", "Sofia finds more seeds and a net to keep the birds out."),
          c("Say “That’s sad. I worked hard”", "again", "“You did,” says Sofia. “I feel the same.” She gets out more seeds."),
          c("Do another job today", "sprouts", "You help pick the beans. Those grew well.")
        ]),
        sprouts: end("Something you helped with is growing. You take a picture of it."),
        again: end("The second row comes up. It took two tries.", { time: "Two weeks after that" })
      }),
      story("ev-garden-gloves", "Borrowing gloves", "garden", ["Gus"], {
        start: n("The soil is muddy. Gus has extra gloves.", [
          c("Ask Gus “May I borrow a pair?”", "wear", "“Sure, here you go,” Gus says.", {
            or: [or("one", "“I only have one pair left,” says Gus. “Rosa asked, too.”")]
          }),
          c("Get my hands dirty", "mud", "The mud is cold and soft."),
          c("Take a pair from his bag", "asked", "Gus looks up. “Hey, those are mine.”", { mood: { Gus: "confused" } })
        ]),
        asked: n("You didn’t ask first.", [
          c("Say “Sorry. May I use them?”", "wear", "“Yes. Thanks for asking,” says Gus."),
          c("Put them back", "mud", "Gus nods. You start digging with your hands.")
        ]),
        one: n("There is one pair for two people.", [
          c("Take turns with Rosa", "wear", "You wear them for half an hour, and then she does."),
          c("Let Rosa have them", "mud", "“Thank you!” says Rosa. You don’t mind the mud."),
          c("Take one glove each", "wear", "You each keep one hand clean. You both laugh.")
        ]),
        mud: n("There is something sharp in the soil. It scratches your finger.", [
          c("Stop, wash it and tell Gus", "wash", "Gus gets a bandage. “Glad you told me.”"),
          c("Keep digging", "sorefinger", "Mud gets into the scratch.")
        ]),
        wear: n(
          "You take off your coat. Gus’s gloves are in the pocket. You forgot to give them back.",
          [
            c("Send Gus a message now", "return", "Gus writes, “No rush! Bring them Saturday.”"),
            c("Take them back next Saturday", "return", "You put them by the door so you remember."),
            c("Keep them and say nothing", "kept", "They stay in your drawer.")
          ],
          { time: "That evening", at: "home", with: ["Player"] }
        ),
        return: end("You give the gloves back, clean. Gus says you can borrow them any time.", { time: "On Saturday" }),
        kept: end("Gus asks everyone, “Has anyone seen my gloves?” You can still give them back and say sorry.", {
          time: "On Saturday"
        }),
        wash: end("A small cut needs soap, water and a bandage. Then you can go on, or stop for the day."),
        sorefinger: end("Your finger is red and sore. You show it to your support person, and a nurse looks at it.", {
          time: "Two days later",
          at: "home",
          with: ["Player"]
        })
      })
    ],
    fair: [
      story("ev-fair-line", "Waiting in line", "park", ["Andre"], {
        start: n("The line for the big wheel is long. Andre is behind you.", [
          c("Chat with Andre while we wait", "cut", "Andre tells you about his dog. The time goes faster."),
          c("Pick a shorter line instead", "rings", "You go to the ring toss. No waiting!"),
          c("Ask if there’s a place to sit and wait", "cut", "The worker brings you a chair. “I’ll save your spot.”", {
            sets: "seat",
            or: [or("cut", "“Sorry, no chairs,” says the worker. “But I can save your spot.”", { sets: "seat" })]
          })
        ]),
        cut: n(
          "A man steps into the line in front of you.",
          [
            c("Say “The line starts back there”", "board", "“Oh! I didn’t see. Sorry,” he says. He goes to the back.", {
              or: [or("rude", "“So what?” he says. He doesn’t move.")]
            }),
            c("Tell the worker", "board", "The worker asks the man to go to the back."),
            c("Let it go", "board", "It’s one person. You decide not to mind.")
          ],
          { when: [has("seat", "A man steps into the line, right where your spot is saved.")] }
        ),
        rude: n("He is being rude. You don’t have to fix it alone.", [
          c("Tell the worker", "board", "“Back of the line, please,” says the worker. The man goes."),
          c("Say nothing more to him", "board", "You turn to Andre. He rolls his eyes, and you both laugh."),
          c("Push him", "sentaway", "The worker sees you. “No pushing. Please step out of the line.”")
        ]),
        board: n("It’s your turn. The wheel looks much higher from here.", [
          c("Get on with Andre", "top", "The bar comes down. Up you go."),
          c("Say “I changed my mind”", "ground", "“No problem,” says the worker. You step out."),
          c("Ask how long the ride is", "top", "“Four minutes,” says the worker. You can do four minutes.")
        ]),
        rings: end("You toss ten rings and win a paper hat. The big wheel can wait."),
        top: end("From the top you can see your own street. Your heart beats fast, and it’s a good kind of fast."),
        ground: end("You wave at Andre when he goes by. Waiting in a line doesn’t mean you have to go."),
        sentaway: end("You lost your turn. Being angry was okay. Pushing wasn’t. Next time, get the worker.")
      }),
      story("ev-fair-hot", "A hot day", "park", ["Mei"], {
        start: n("It’s very hot, and you feel thirsty and tired.", [
          c("Get water and sit in the shade", "shade", "Mei says there’s a bench under the trees.", {
            or: [or("price", "The first stand sells water for $5 a bottle.")]
          }),
          c("Keep going", "dizzy", "You start to feel dizzy."),
          c("Tell Mei I don’t feel good", "shade", "“Let’s sit,” says Mei. “I’ll get you some water.”", { sets: "told" })
        ]),
        price: n("Five dollars is a lot for water.", [
          c("Ask where the free water is", "shade", "“By the restrooms,” says the seller."),
          c("Pay the $5", "shade", "It’s cold, and you feel better already."),
          c("Do without", "dizzy", "You walk on in the sun. Everything looks a bit wavy.")
        ]),
        dizzy: n("Your head hurts and you feel sick. This can be dangerous.", [
          c("Sit down and call out for help", "tent", "Mei runs over. She calls the first-aid helpers."),
          c("Go to the first-aid tent", "tent", "A helper gives you water and a cold cloth."),
          c("Hide how I feel", "tent", "You have to sit on the ground. Mei sees you and gets help.", { sets: "hid" })
        ]),
        shade: n(
          "After ten minutes, you feel better. Mei asks, “What do you want to do?”",
          [
            c("Go on one more ride, then go home", "ride", "You pick the slow boat ride. It’s in the shade."),
            c("Go home now", "homenow", "“Good idea,” says Mei. “It’s too hot for me, too.”"),
            c("Go inside to see the animals", "ride", "The barn has big fans. Ahh.")
          ],
          { when: [has("told", "After ten minutes, you feel better. Mei says, “I’m glad you told me. What do you want to do?”")] }
        ),
        ride: end("You had fun, and you took care of your body at the same time."),
        homenow: end("You left while it was still a good day. You can come back when it’s cooler."),
        tent: end("You rest there for an hour. The helper says, “You came at the right time.”", {
          time: "An hour later",
          when: [has("hid", "You rest for an hour. The helper says, “Next time, tell someone right away. It’s safer.”")]
        })
      })
    ],
    snow: [
      story(
        "ev-snow-bus",
        "The bus is late",
        "street",
        ["Kwame"],
        {
          start: n("The bus app says the bus is 25 minutes late because of snow. You start work at 9.", [
            c("Text my supervisor that I’ll be late", "sent", "Pat replies, “Thanks for letting me know. Be safe.”", {
              sets: "told",
              or: [or("noreply", "Ten minutes go by. Pat doesn’t answer.")]
            }),
            c("Walk instead", "ice", "The sidewalk is icy. Your feet slide."),
            c("Just wait and see", "sent", "You stamp your feet to keep warm.")
          ]),
          noreply: n("You don’t know if Pat saw your message.", [
            c("Call the store", "sent", "Alex answers. “I’ll tell Pat right now.”", { sets: "told" }),
            c("Send it again", "sent", "This time Pat writes back: “Got it!”", { sets: "told" }),
            c("Hope for the best", "sent", "You put your phone away.")
          ]),
          ice: n("You nearly fall. It’s still a mile to work.", [
            c("Go back to the bus stop", "sent", "You walk back slowly. Kwame waves you over."),
            c("Walk slowly on the snowy grass", "worklate", "It’s less slippery there. It takes a long time."),
            c("Call my support person", "ride", "“Stay there,” she says. “I can pick you up.”")
          ]),
          sent: n("The bus comes, but it’s full. The driver says, “Next one is in 15 minutes.”", [
            c("Wait inside the café", "worklate", "You wait where it’s warm and watch for the bus."),
            c("Ask Kwame to share a ride", "ride", "Kwame has a ride coming. “Sure, hop in.”"),
            c("Go home", "gohome", "You turn around. Work won’t know where you are.")
          ]),
          ride: end("You get to work, warm and safe. You say thank you and offer to pay for gas.", {
            time: "Half an hour later",
            at: "store",
            with: ["Pat"]
          }),
          worklate: end("You get in 50 minutes late. Pat asks, “What happened? I was worried.” You explain about the snow.", {
            time: "Almost an hour later",
            at: "store",
            with: ["Pat"],
            when: [has("told", "You get in 50 minutes late. Pat says, “Thanks for telling me. Get warm first.”")]
          }),
          gohome: end("Pat calls. “Where are you?” Snow is a good reason to stay home, but you have to tell work.", {
            time: "At 10 o’clock",
            at: "home",
            with: ["Player"],
            when: [has("told", "You call Pat and say you can’t get there. “I understand,” says Pat. “See you tomorrow.”")]
          })
        },
        "morning"
      ),
      story("ev-snow-shovel", "Shoveling the steps", "street", ["Lena"], {
        start: n("Your neighbor Lena is shoveling snow off the steps.", [
          c("Offer to help", "dig", "“Thanks! Grab the other shovel,” Lena says.", {
            or: [or("nextdoor", "“I’m almost done,” says Lena. “But Bea next door could use help.”")]
          }),
          c("Wave and stay inside", "inside", "Lena waves back."),
          c("Bring her a hot drink", "dig", "“You’re so kind!” says Lena. She hands you a shovel.")
        ]),
        nextdoor: n("You don’t know Bea very well.", [
          c("Knock and ask if she wants help", "dig", "“Oh, yes please!” says Bea.", {
            or: [or("nothanks", "“No, thank you,” says Bea. “I like to do it myself.”")]
          }),
          c("Ask Lena to come with me", "dig", "Lena walks over with you. Bea is happy to see you both."),
          c("Go back inside", "inside", "You asked. That was kind.")
        ]),
        dig: n("The snow is heavy. After ten minutes, your back hurts.", [
          c("Take a break", "pay", "You lean on the shovel and catch your breath."),
          c("Take smaller scoops", "pay", "Small scoops are much easier."),
          c("Go faster to get it done", "backache", "You finish fast. Ow.")
        ]),
        pay: n("The steps are clear. Lena holds out $10. “For your help.”", [
          c("Say “Thank you” and take it", "paid", "Lena smiles. “You earned it.”"),
          c("Say “No need. We’re neighbors”", "free", "“Then dinner is on me,” says Lena."),
          c("Say “I can do it every time it snows!”", "deal", "“Really? Let’s make a plan,” says Lena.")
        ]),
        inside: end("There is ice on the steps this morning. You hold the rail and put down some salt.", {
          time: "The next morning",
          with: ["Player"]
        }),
        nothanks: end("Bea said no, and that’s fine. She waves at you every day after that."),
        backache: end("Your back is sore all day. You rest, and next time you’ll go slowly.", {
          time: "The next day",
          at: "home",
          with: ["Player"]
        }),
        paid: end("Taking pay for work is fine. You put the $10 in your savings jar."),
        free: end("On Friday you eat stew at Lena’s table. Good neighbors help in many ways.", {
          time: "On Friday",
          at: "home",
          with: ["Lena"]
        }),
        deal: end("You and Lena write it down: $10 each time, and you can say no. That’s a small job of your own.")
      })
    ],
    lights: [
      story("ev-lights-walk", "The lights walk", "street", ["Nia"], {
        start: n("Nia invites you to walk and look at the lights tonight.", [
          c("Say yes and plan a time", "wait", "“Meet at the square at 6,” Nia says."),
          c("Say I’d rather stay in", "in", "“No problem. Maybe next year,” Nia says.", {
            or: [or("asks", "Nia looks sad. “Oh. Are you sure? I really wanted to go with you.”")]
          }),
          c("Ask if it will be loud and crowded", "wait", "“A bit, by the stage,” says Nia. “We can take the quiet street.”", {
            sets: "quiet"
          })
        ]),
        asks: n("You’re tired. Nia is a good friend.", [
          c("Say “I’m sure. I’m too tired tonight”", "in", "Nia nods. “Okay. Rest well.”"),
          c("Offer another night", "tomorrow", "“Tomorrow? Yes!” says Nia."),
          c("Say yes, but only for half an hour", "wait", "“Half an hour is perfect,” says Nia. “At 6?”", { sets: "short" })
        ]),
        wait: n(
          "It’s 6:15. Nia isn’t at the square yet.",
          [
            c("Send her a message", "come", "“So sorry! Two minutes!” she writes.", {
              or: [or("sick", "“I have a fever,” she writes. “I can’t come. I’m sorry!”")]
            }),
            c("Wait ten more minutes", "come", "Nia runs up. “The bus was slow. Sorry!”"),
            c("Go home mad", "missed", "You walk home. Your phone buzzes in your pocket.")
          ],
          { time: "That evening" }
        ),
        sick: n("You’re already here, and the lights are on.", [
          c("Walk around by myself", "alone", "You take the main street, where there are lots of people."),
          c("Call another friend", "come", "Andre says, “I’m close by! Wait for me.”"),
          c("Go home and send Nia a kind message", "tomorrow", "“You’re the best,” writes Nia. “Next week?”")
        ]),
        come: end("You walk under blue and gold lights with a friend. Your cheeks are cold and you’re happy.", {
          when: [
            has("quiet", "You take the quiet street. You can hear the snow under your feet. You both like it better."),
            has("short", "After half an hour you say good night. You had fun, and you’ll sleep well.")
          ]
        }),
        alone: end("You took your time and stopped where you liked. Then you sent Nia a picture."),
        in: end("You drink something hot and go to bed early. Nia sends you a picture of the lights.", {
          time: "Later that night",
          at: "home",
          with: ["Player"]
        }),
        tomorrow: end("You go another night. You’re both rested, and there are fewer people.", { time: "A few days later" }),
        missed: end("The message says, “I’m here! Where are you?” She was only late. You can call her now.", {
          time: "At home",
          at: "home",
          with: ["Player"]
        })
      }),
      story("ev-lights-gift", "A small gift", "street", ["Gus"], {
        start: n("Gus gives you a card that says “Happy holidays.” You don’t have one for him.", [
          c("Say “Thank you. That’s kind”", "idea", "Gus smiles.", {
            or: [or("more", "“There’s something inside, too,” says Gus. It’s a $20 gift card.")]
          }),
          c("Say “I don’t have anything for you!”", "idea", "“That’s okay,” says Gus. “I just wanted to give you one.”"),
          c("Say “I don’t celebrate this, but thank you”", "learn", "“Oh! What do you celebrate?” asks Gus.")
        ]),
        more: n("Twenty dollars feels like a lot from someone you don’t know well.", [
          c("Say thank you and keep it", "idea", "“You helped me all year,” says Gus."),
          c("Ask “Why are you giving me this?”", "idea", "“You carried my bags every week,” he says. “It’s a thank-you.”"),
          c("Give the gift card back kindly", "backgift", "“I love the card,” you say. “I can’t take the money.” Gus understands.")
        ]),
        learn: n("Gus really wants to know.", [
          c("Tell him about my favorite day", "shared", "You tell him about the food and the music. Gus listens."),
          c("Say “I’d rather not say”", "private", "“Of course,” says Gus. “Have a good week!”")
        ]),
        idea: n(
          "At home, you think about Gus’s card. You’d like to do something nice.",
          [
            c("Make him a card", "gavecard", "You draw his dog on the front."),
            c("Help him carry his bags again", "helped", "You see him on the steps with two big bags."),
            c("Buy him a $50 present", "toomuch", "That’s most of your money for the month."),
            c("Do nothing. “Thank you” was enough", "enough", "You put the card on your shelf.")
          ],
          { time: "That evening", at: "home", with: ["Player"] }
        ),
        gavecard: end("Gus puts it in his window. A gift from your own hands is a big gift.", { time: "The next day" }),
        helped: end("“You’re a good neighbor,” says Gus. Help is a gift, too.", { time: "The next day" }),
        toomuch: end("Gus looks worried. “This is too much! Please take it back.” You get your money back.", {
          time: "The next day"
        }),
        enough: end("A gift doesn’t need a gift back. Gus is happy when he sees his card on your shelf."),
        backgift: end("You kept the card and gave back the money. Both of you feel good about it."),
        shared: end("Gus says, “Next year, I’ll make you a card for that day.”"),
        private: end("You don’t have to explain what you believe. You were kind, and so was Gus.")
      })
    ],
    repair: [
      story("ev-repair-lamp", "A broken lamp", "library", ["Kofi"], {
        start: n("Your lamp doesn’t turn on. Kofi asks, “What happened to it?”", [
          c("Say “It stopped last week”", "look", "Kofi checks the plug first."),
          c("Say “I dropped it”", "look", "“Thanks for telling me,” says Kofi. “That helps.”", { sets: "dropped" }),
          c("Say “I don’t know”", "look", "“No problem. Let’s find out,” says Kofi.")
        ]),
        look: n("“Do you want to fix it yourself, or shall I?” asks Kofi.", [
          c("Fix it myself, with help", "tool", "“First, we pull out the plug,” says Kofi. “Always.”"),
          c("Watch him do it", "found", "Kofi opens the bottom of the lamp.", {
            or: [or("dead", "Kofi opens it and shakes his head. “This part is burned.”")]
          }),
          c("Leave it with him and come back", "found", "You look at some books. Kofi waves you over.")
        ]),
        tool: n("Kofi hands you a small screwdriver. The screw is tiny, and your hand slips.", [
          c("Ask Kofi to hold the lamp still", "found", "Now it’s easy. The screw comes out."),
          c("Take a break and try again", "found", "You shake out your hand. The second try works."),
          c("Say “You do it, please”", "found", "Kofi takes over. You hold the light for him.")
        ]),
        found: n(
          "A wire is loose. It needs a new part for $3.",
          [
            c("Pay the $3", "works", "Kofi puts it in. Click! The lamp is on."),
            c("Ask if there’s a free way", "works", "Kofi looks in a box of old parts. “This one will fit.”", {
              or: [or("wait", "Kofi looks in a box of old parts. “Not today. Try next month.”")]
            }),
            c("Say “It’s not worth it”", "newlamp", "“That’s okay,” says Kofi. “I can take it for parts.”")
          ],
          { when: [has("dropped", "The wire came loose when it fell. It needs a new part for $3.")] }
        ),
        dead: n("“I’m sorry. It isn’t safe to use anymore,” says Kofi.", [
          c("Leave it here for parts", "newlamp", "“This will help fix two other lamps,” says Kofi."),
          c("Take it home and use it anyway", "smell", "You plug it in. After a minute, you smell smoke.")
        ]),
        smell: n(
          "The lamp is hot, and something smells burned.",
          [
            c("Pull the plug and don’t use it again", "newlamp", "The smell goes away. That was close."),
            c("Turn it off and tell my roommate", "newlamp", "Sam pulls out the plug. “This one is done,” says Sam.")
          ],
          { time: "That night", at: "home", with: ["Sam"] }
        ),
        works: end("The lamp shines on your table. You fixed something, or helped someone fix it.", {
          time: "That night",
          at: "home",
          with: ["Player"]
        }),
        wait: end("You take the lamp home, unplugged, and mark the next repair fair on your calendar."),
        newlamp: end("You find another lamp at the thrift store for $4. Not everything can be fixed, and that’s okay.", {
          time: "A few days later",
          at: "thriftstore",
          with: ["Robin"]
        })
      }),
      story("ev-repair-wait", "A long line", "library", ["Robin"], {
        start: n("There are six people ahead of you. Your radio is broken.", [
          c("Take a number and sit down", "sitting", "Robin says, “It’s about twenty minutes.”", {
            or: [or("sitting", "Robin says, “It could be an hour. Sorry!”", { sets: "long" })]
          }),
          c("Ask if I can come back later", "three", "“Sure. Come back at three,” Robin says."),
          c("Ask to go first", "sitting", "“Everyone here is waiting,” says Robin kindly. She gives you a number.")
        ]),
        sitting: n(
          "It’s noisy, and you need the restroom. Your number could come up any minute.",
          [
            c("Tell Robin I’ll be right back", "turn", "“Go ahead. I’ll hold your place,” says Robin."),
            c("Ask the person next to me to listen for it", "turn", "“Number 14? Got it,” she says."),
            c("Just go", "passed", "When you come back, they’re on number 16. You were 14.")
          ],
          { when: [has("long", "Half an hour has gone by. It’s noisy, and you need the restroom.")] }
        ),
        passed: n("Your number was called while you were away.", [
          c("Tell Robin what happened", "turn", "“No problem. You’re next,” says Robin."),
          c("Get a new number", "turn", "You wait again. It’s a long afternoon."),
          c("Go home upset", "leave", "You take your broken radio home.")
        ]),
        three: n(
          "You come back at three. Two people are packing up the tools.",
          [
            c("Say “Robin told me to come at three”", "turn", "“That’s right. We saved you a spot,” they say.", {
              or: [or("missed3", "“Robin left early. We’re out of parts,” they say. “We’re sorry.”")]
            }),
            c("Leave without asking", "leave", "You think you’re too late. You go home.")
          ],
          { time: "At three o’clock" }
        ),
        missed3: n("You did what Robin told you, and it still didn’t work out.", [
          c("Ask what I can do now", "note", "They write down your name and put you first for next month."),
          c("Say “That’s not fair”", "note", "“You’re right,” one says. “You’ll be first next month. I’ll write it down.”")
        ]),
        turn: end("Robin turns a small screw, and music comes out! You carry the radio home, playing your song."),
        note: end("Next month they call you first. It takes five minutes.", { time: "A month later" }),
        leave: end("The radio is still broken, but the fair comes back every month. You can try again.", {
          time: "At home",
          at: "home",
          with: ["Player"]
        })
      })
    ],
    movie: [
      story(
        "ev-movie-spot",
        "Finding a spot",
        "park",
        ["Amina"],
        {
          start: n("People are sitting on blankets. You want to see the screen.", [
            c("Ask Amina “Is this spot free?”", "sit", "“It’s yours!” says Amina.", {
              or: [or("saved", "“Sorry, I’m saving it for my sister,” says Amina.")]
            }),
            c("Pick a place at the side", "side", "It’s quieter here, and easy to leave."),
            c("Sit down next to her without asking", "saved", "Amina looks up. “Um, my sister is sitting there.”")
          ]),
          saved: n("That spot is taken.", [
            c("Say “No problem” and look for another", "side", "You find a place near a tree."),
            c("Ask if she knows another good spot", "sit", "“You can squeeze in on this side!” says Amina. She moves over."),
            c("Say “You can’t save spots!”", "side", "Amina looks away. You find another place, and it feels a bit awkward.")
          ]),
          sit: n("The movie starts. A tall man sits down right in front of you.", [
            c("Ask “Could you move over a little?”", "see", "“Oh, sorry!” he says. He slides over.", {
              or: [or("wontmove", "“There’s no room,” he says.")]
            }),
            c("Move my blanket", "see", "You move two steps. Now you can see everything."),
            c("Try to look around him", "neck", "You lean left. You lean right.")
          ]),
          wontmove: n("He won’t move, and you can’t see.", [
            c("Ask Amina to trade places", "see", "“Sure, I’m taller than you,” she says."),
            c("Go to the side", "side", "It’s easy to see from there."),
            c("Say it again, louder", "see", "People say “Shh!” Amina tells you there is room next to her.")
          ]),
          side: end("Nobody is in your way, and you can stretch your legs. A side spot is a good spot."),
          see: end("You can see the whole screen. Amina shares her popcorn with you."),
          neck: end("The movie was good, and your neck hurts. It’s okay to ask, or to move.", { time: "Two hours later" })
        },
        "night"
      ),
      story(
        "ev-movie-loud",
        "It’s too loud",
        "park",
        ["Lee"],
        {
          start: n("The movie is louder than you thought. You came with Lee.", [
            c("Put on my headphones", "better", "The sound is softer now.", {
              or: [or("still", "It’s a bit softer, but it still hurts your ears.")]
            }),
            c("Tell Lee “It’s too loud for me”", "still", "“Thanks for telling me,” Lee whispers. “What do you want to do?”"),
            c("Try not to think about it", "toomuch", "Your body gets tight. You can’t follow the movie.")
          ]),
          still: n("Lee really likes the movie.", [
            c("Move farther back together", "better", "Lee moves back with you. You can still see."),
            c("Go to the edge, and meet Lee at the end", "apart", "You pick a bench. “I’ll come and find you there,” says Lee."),
            c("Ask to go home", "ask", "Lee looks at the screen, then at you.")
          ]),
          ask: n("Lee drove you here.", [
            c("Offer to wait on a bench until the end", "apart", "“Are you sure? Thank you,” says Lee."),
            c("Say “I really need to go now”", "gohome", "Lee gets the keys. “Okay. Your ears matter more.”"),
            c("Call my own ride", "gohome", "Your support person can come. Lee stays for the end.")
          ]),
          toomuch: n("Everything is too much now. You want to cry or yell.", [
            c("Walk away to a quiet place", "apart", "You find a tree far from the speakers. You breathe."),
            c("Squeeze Lee’s arm", "gohome", "Lee sees your face. “Come on, let’s go,” says Lee."),
            c("Yell “Turn it down!”", "gohome", "People look at you. Lee walks you to the car. “It’s okay,” says Lee.")
          ]),
          better: end("You watch the whole movie. Headphones and space made it work."),
          apart: end("Lee finds you after the movie and tells you how it ended. You both had a good night.", {
            time: "After the movie"
          }),
          gohome: end("It’s quiet in the car. You and Lee pick a movie to watch at home next time.", { time: "On the way home" })
        },
        "night"
      ),
      story(
        "ev-movie-rain",
        "The movie moved inside",
        "centerhall",
        ["Amina", "Lee"],
        {
          start: n(
            "It’s raining, so the movie is at the community center. The hall is full of wet coats.",
            [
              c("Ask Amina where to sit", "chairs", "“There are chairs in rows, and a rug in front,” says Amina."),
              c("Ask where my wet coat goes", "chairs", "Lee shows you a rack by the door."),
              c("Stop at the door for a moment", "door", "The lights are bright. It isn’t what you had in mind.")
            ],
            { season: "rain" }
          ),
          door: n("You planned a movie under the sky. This is different.", [
            c("Give it ten minutes", "chairs", "Amina shows you a chair close to the door."),
            c("Say “I’d rather go home”", "home", "“I get it,” says Amina. “It’s not the same.”"),
            c("Tell Lee “I was looking forward to the park”", "chairs", "“Me too,” says Lee. “Let’s make the best of it.”")
          ]),
          chairs: n("The movie starts. It sounds much louder in here than outside.", [
            c("Move to the back row", "stay", "It’s softer there, and nobody sits behind you."),
            c("Ask Lee if they can turn it down", "stay", "Lee talks to the man with the remote. It gets a bit softer.", {
              or: [or("loud", "“This is as low as it goes,” says the man.")]
            }),
            c("Leave after the first part", "home", "Lee walks you to the door. “Thanks for coming!”")
          ]),
          loud: n("It’s still too loud for you.", [
            c("Put on my headphones and stay", "stay", "Now it’s fine."),
            c("Ask if I can watch from the hallway", "hall", "Lee opens the door wide and puts a chair there."),
            c("Say good night and go", "home", "“Good night! See you at the next one,” says Amina.")
          ]),
          hall: end("From the hallway you can still see the screen, and it’s quiet enough. You found your own spot."),
          stay: end("The rain drums on the roof while you watch. It’s another kind of movie night, and it was a good one."),
          home: end("You’re dry and warm at home. When a plan changes, you can pick again.", {
            time: "Later",
            at: "home",
            with: ["Player"]
          })
        },
        "evening"
      )
    ],
    chili: [
      story("ev-chili-taste", "Is it spicy?", "centerhall", ["Harjit"], {
        start: n("Harjit’s chili smells good. You don’t like very spicy food.", [
          c("Ask “How spicy is it?”", "told", "“Very! Rosa’s is mild,” says Harjit.", {
            or: [or("mild", "“Not spicy at all!” says Harjit.")]
          }),
          c("Try a very small taste", "hot", "It’s hot! Your mouth burns."),
          c("Ask what’s in it", "told", "“Beans, beef and a lot of hot peppers,” says Harjit.")
        ]),
        mild: n("You take a big spoonful. It’s very hot! What isn’t spicy to Harjit is spicy to you.", [
          c("Eat some bread", "cool", "The bread helps. Harjit says, “Oh no, I’m so used to it!”"),
          c("Drink water, fast", "cool", "Water doesn’t help much. Milk or bread works better."),
          c("Spit it into a napkin", "cool", "You turn away and use a napkin. That’s okay to do.")
        ]),
        hot: n("Harjit sees your face. “Too much?”", [
          c("Nod and point to the bread", "cool", "Harjit gives you bread and some milk."),
          c("Say “It’s fine” and take more", "worse", "Your eyes fill with tears. Your nose runs.")
        ]),
        worse: n("Your mouth is on fire.", [
          c("Stop and ask for milk", "cool", "Harjit runs to get it. “You don’t have to finish it!”"),
          c("Finish the bowl", "belly", "You did it. Your belly feels hot.")
        ]),
        told: n("There are eight more pots on the table.", [
          c("Try Rosa’s mild one", "good", "It’s warm and a little sweet. You like it.", {
            or: [or("notgood", "It isn’t spicy. But it has mushrooms, and you don’t like mushrooms.")]
          }),
          c("Try a tiny bit of Harjit’s anyway", "hot", "You wanted to know. Wow, it’s hot!"),
          c("Just have cornbread", "good", "The cornbread is warm and soft.")
        ]),
        cool: end("The burning stops. Now you know: ask first, and start with a tiny taste."),
        good: end("You found something you like. You go back for more."),
        notgood: end("You leave the rest and eat cornbread. You don’t have to like everything."),
        belly: end("Your belly hurts all night. You don’t have to finish food to be polite.", {
          time: "That night",
          at: "home",
          with: ["Player"]
        })
      }),
      story("ev-chili-vote", "Picking a favorite", "centerhall", ["Rosa"], {
        start: n("Rosa asks, “Did you vote for mine?” You voted for another one.", [
          c("Tell the truth in a kind way", "kind", "You say, “I liked yours. I voted for the bean one.” Rosa laughs.", {
            or: [or("hurt", "You say, “I voted for the bean one.” Rosa’s smile goes away.")]
          }),
          c("Say “My vote is a secret”", "secret", "“Fair enough!” says Rosa."),
          c("Say “Yes, I did”", "lie", "Rosa hugs you. “I knew it!”")
        ]),
        hurt: n("Rosa cooked all day. She looks sad.", [
          c("Say one thing I liked about hers", "kind", "“The corn in it was so good,” you say. Rosa looks up."),
          c("Say “It’s only chili”", "cold", "“Not to me,” says Rosa. She goes back to her table."),
          c("Ask if she’s okay", "kind", "“I’m tired. I worked hard on it,” she says. “Thanks for asking.”")
        ]),
        lie: n(
          "The votes are read out loud. Rosa got two votes. She asks, “Who was the other one?”",
          [
            c("Tell her the truth now", "mend", "Rosa is quiet. “I wish you’d told me. But thank you.”"),
            c("Keep saying it was me", "keep", "Rosa tells everyone. Then Harjit says, “But that was my vote!”")
          ],
          { time: "An hour later" }
        ),
        keep: n("Now everyone is looking at you.", [
          c("Say “I didn’t want to hurt your feelings”", "mend", "Rosa sighs. “I know. The truth is okay with me.”"),
          c("Leave the room", "cold", "You go outside. Your stomach feels tight.")
        ]),
        kind: end("Rosa gives you a bowl to take home. Being honest didn’t cost you a friend."),
        secret: end("Votes can be private. You didn’t lie, and you didn’t hurt anyone."),
        mend: end("You’re both okay. A small lie got bigger, and the truth made it small again."),
        cold: end("Rosa doesn’t wave at you today. Tomorrow you can say, “I’m sorry about last night.”", {
          time: "The next day",
          at: "street"
        })
      })
    ],
    pets: [
      story("ev-pets-touch", "Can I pet your dog?", "street", ["Bea"], {
        start: n("A fluffy dog in a hat walks by with Bea.", [
          c("Ask Bea first", "smell", "“Yes! Let him smell your hand,” says Bea.", {
            or: [or("no", "“Not today, sorry,” says Bea. “He’s a bit scared.”")]
          }),
          c("Wave at the dog from here", "wave", "The dog wags its tail."),
          c("Reach out and pet him", "growl", "The dog steps back and growls.")
        ]),
        no: n("You really wanted to pet him.", [
          c("Say “Okay” and ask his name", "name", "“This is Biscuit,” says Bea. “He likes it when you ask.”"),
          c("Ask “Just one pat?”", "firm", "“No,” says Bea. She steps back with the dog.")
        ]),
        firm: n("Bea said no two times.", [
          c("Say “Sorry. I heard you”", "name", "Bea smiles a little. “Thanks. This is Biscuit.”"),
          c("Walk away", "wave", "You find a parade of cats in hats around the corner.")
        ]),
        growl: n("A growl means “stop.”", [
          c("Pull my hand back slowly and stand still", "name", "The dog calms down. “Please ask first,” says Bea. “This is Biscuit.”"),
          c("Yell and run", "chase", "The dog barks and pulls hard on its leash.")
        ]),
        chase: n("Bea holds on tight. “Stand still! He’ll stop!”", [
          c("Stop and stand like a tree", "name", "The barking stops. Your heart is beating fast. Bea says, “Well done.”"),
          c("Go into a shop", "wave", "You watch the parade from behind the window.")
        ]),
        smell: n("You hold out your hand. The dog sniffs it and leans on your leg.", [
          c("Pet his back softly", "friend", "He closes his eyes. He likes that."),
          c("Hug him around the neck", "nohug", "He pulls away. “He doesn’t like hugs,” says Bea.")
        ]),
        nohug: end("You let go and pet his back. Most dogs like that better than a hug."),
        friend: end("Every time you see Biscuit now, he wags his tail at you.", { time: "Weeks later" }),
        name: end("Next week, Bea says, “He’s calm today. Would you like to pet him?” You let him smell your hand.", {
          time: "The next week"
        }),
        wave: end("You enjoyed the pets from a safe spot. You don’t have to touch them to have fun.")
      }),
      story("ev-pets-scared", "A nervous dog", "street", ["Gus"], {
        start: n("A small dog hides behind Gus and shakes. The music is loud.", [
          c("Give the dog more space", "space", "You step back. The dog stops shaking."),
          c("Ask Gus how to help", "space", "“Just talk softly,” says Gus.", {
            or: [or("leash", "“Could you hold her leash? I need to get her water,” says Gus.")]
          }),
          c("Pick her up", "snap", "The dog snaps at your hand. She’s scared.")
        ]),
        leash: n("You’ve never held a dog’s leash before.", [
          c("Say yes and hold it with two hands", "held", "Gus goes to get the water. The dog sits on your foot."),
          c("Say “I’m not sure I can”", "space", "“No problem. Could you get the water?” asks Gus. You do.")
        ]),
        held: n("A drum goes BOOM. The dog pulls hard and wants to run.", [
          c("Hold on and call Gus", "safe", "You hold tight. Gus comes back fast."),
          c("Sit down and talk softly to her", "safe", "She climbs into your lap and hides her face."),
          c("Let go", "lost", "The leash slips away. The dog runs down the street.")
        ]),
        lost: n("The dog is gone. You feel terrible.", [
          c("Tell Gus right away", "search", "Gus’s face goes white. “Which way?” You point."),
          c("Run after her", "search", "She runs faster when you chase. Gus sees you and calls her name.")
        ]),
        snap: n("There is a red mark on your hand.", [
          c("Tell Gus and wash it", "wash", "Gus says, “She’s had her shots. Let’s clean that and have someone look at it.”"),
          c("Hide my hand", "sorehand", "You don’t want to get the dog in trouble.")
        ]),
        space: end("The dog comes out from behind Gus’s legs. She got to choose when she was ready."),
        safe: end("“You were calm, so she was calm,” says Gus. He takes her home, away from the drums."),
        search: end("She’s under a bench by the café. “I’m just glad you told me fast,” says Gus.", {
          time: "Twenty minutes later",
          at: "cafe"
        }),
        wash: end("A nurse says your hand is fine. A dog bite always needs a look, even a small one.", {
          time: "That afternoon",
          at: "urgentcare",
          with: ["Mei"]
        }),
        sorehand: end("Your hand is swollen. You tell your support person, and you go to the doctor. Nobody is in trouble.", {
          time: "The next day",
          at: "home",
          with: ["Player"]
        })
      })
    ],
    artwalk: [
      story("ev-art-mine", "My picture in the window", "street", ["Ines"], {
        start: n("Ines asks, “Do you want to put up a picture, too?”", [
          c("Say yes and pick one", "up", "Ines tapes it up in the café window.", {
            or: [or("where", "“The café window is full,” says Ines. “There’s room at the back.”")]
          }),
          c("Say “Not this year”", "look", "“Okay! Come and look with me,” says Ines."),
          c("Ask if I can put it up without my name", "up", "“Sure. We’ll write ‘By a neighbor,’” says Ines.", { sets: "secret" })
        ]),
        where: n("The back wall is dark. Not many people go there.", [
          c("Say “I’d like a better spot”", "up", "Ines thinks. She moves two pictures closer together. “There!”"),
          c("Take the back wall", "up", "Ines finds a small lamp and points it at your picture."),
          c("Wait for next year", "look", "“You’ll be the first one I ask,” says Ines.")
        ]),
        up: n(
          "A man looks at your picture. He says to his friend, “I don’t get it.”",
          [
            c("Tell him what it’s about", "sell", "“Oh! Now I see the boat,” he says. “I like it.”"),
            c("Say nothing. Not everyone has to like it", "sell", "He walks on. A woman stops and smiles at it."),
            c("Take it down", "down", "Ines says, “It’s yours. It can come down any time.”")
          ],
          {
            time: "On the night of the art walk",
            when: [has("secret", "A man looks at your picture. He doesn’t know it’s yours. He says, “I don’t get it.”")]
          }
        ),
        sell: n("A woman asks, “Is this one for sale?”", [
          c("Say “Yes. Twenty dollars”", "sold", "She pays you and holds it like something precious.", {
            or: [or("low", "“I can give you ten,” she says.")]
          }),
          c("Say “No, I want to keep it”", "kept", "“I would, too,” she says."),
          c("Ask Ines what to do", "sold", "“You choose,” says Ines. “People ask $20 for one like this.” You sell it.")
        ]),
        low: n("It took you three days to make.", [
          c("Say “It’s twenty”", "sold", "She smiles. “Okay. It’s worth it.”"),
          c("Take the $10", "sold", "She’s happy. You wonder if you should have asked again."),
          c("Say “No, thank you”", "kept", "“I understand,” she says. She takes your name for next time.")
        ]),
        look: end("You walk from window to window. One picture makes you want to paint again."),
        down: end("You take your picture home and hang it over your bed. It still makes you happy.", {
          time: "That night",
          at: "home",
          with: ["Player"]
        }),
        sold: end("Your picture hangs in someone’s home now. You buy more paint with the money.", { time: "The next week" }),
        kept: end("It’s your picture, so it’s your choice. Lots of people saw it.")
      }),
      story("ev-art-opinion", "What do you think?", "street", ["Nia"], {
        start: n("Nia made a painting of a blue tree. It isn’t your style. She asks, “What do you think?”", [
          c("Say one thing I like about it", "really", "“I like the blue,” you say. Nia smiles."),
          c("Ask how she made it", "made", "Nia shows you how she used a sponge."),
          c("Say “It’s not my thing”", "ouch", "Nia looks at her painting for a while.", {
            or: [or("made", "“That’s fair!” says Nia. “What do you like?” You talk about colors.")]
          })
        ]),
        really: n("“But do you really like it?” asks Nia.", [
          c("Say “I like the blue. The tree looks a bit sad to me”", "true", "“It is sad!” says Nia. “I painted it when my cat died.”"),
          c("Say “I love it!”", "gift", "Nia’s eyes shine. “Then you should have it!”"),
          c("Say “I like brighter pictures, but you worked hard”", "true", "“Thank you for being honest,” says Nia.")
        ]),
        ouch: n("You were honest, but it hurt a bit.", [
          c("Add “But I like the blue you used”", "true", "Nia looks up. “I mixed it myself.”"),
          c("Say “I’m not good at saying things. Sorry”", "true", "“It’s okay. I did ask you,” says Nia."),
          c("Walk to the next picture", "quiet", "Nia stays with her painting.")
        ]),
        made: n("“Do you want to try the sponge?” asks Nia.", [
          c("Try it", "paint", "You press the sponge down. Dots of green, like leaves!"),
          c("Say “No, thanks. I’ll watch”", "true", "She paints a small bird for you while you watch.")
        ]),
        gift: n("Nia holds out the painting. It’s big, and you don’t want it on your wall.", [
          c("Say “Thank you, but you should keep this one”", "true", "“You think so?” says Nia. She looks pleased."),
          c("Take it home", "wall", "It’s bigger than your table.")
        ]),
        true: end("You can be honest and kind in the same sentence. Nia asks you to come and see her next one."),
        paint: end("You made a tree of your own. Now there are two."),
        wall: end("Nia comes to visit and asks where it is. You take it out of the closet and tell her the truth.", {
          time: "Two weeks later",
          at: "home"
        }),
        quiet: end("Later you send her a message: “I liked the blue.” She sends back a heart.", {
          time: "That night",
          at: "home",
          with: ["Player"]
        })
      })
    ],
    foodtruck: [
      story("ev-truck-menu", "So many choices", "street", ["Tomas"], {
        start: n("There are six trucks, and the menus are long. You have $12.", [
          c("Ask Tomas what he’s having", "line", "“The noodles. They’re not too spicy.”"),
          c("Look at the pictures first", "line", "One truck has pictures of everything."),
          c("Walk past all six, then choose", "line", "You smell bread, then smoke, then sugar. You pick the noodles.")
        ]),
        line: n("You’re at the window. The person says, “What can I get you?” There are people behind you.", [
          c("Say “One more minute, please”", "price", "“Sure! Step to the side and call me,” she says."),
          c("Point to a picture", "price", "“That one? Good choice.”"),
          c("Order the noodles", "price", "“Noodles! Coming up.”", {
            or: [or("soldout", "“Sorry, we just ran out of noodles!”")]
          }),
          c("Order the first thing I see", "surprise", "You say, “Number one, please.” You don’t know what it is.")
        ]),
        soldout: n("You had planned on noodles.", [
          c("Ask “What’s most like the noodles?”", "price", "“The rice bowl,” she says. “Same sauce.”"),
          c("Go to another truck", "price", "You find dumplings. They have pictures, too."),
          c("Say “Oh no!” and take a breath", "price", "“I know, I’m sorry,” she says. “Try the rice bowl?”")
        ]),
        price: n("It’s $11. A drink is $3 more. You have $12.", [
          c("Just get the food", "eat", "You fill your water bottle at the tap for free."),
          c("Ask Tomas to share a drink", "share", "“Two straws, please!” says Tomas."),
          c("Order both and see", "short", "“That’s $14, please.” You don’t have enough.")
        ]),
        short: n("People are waiting behind you. You feel your face get warm.", [
          c("Say “Without the drink, please”", "eat", "“No problem. That’s $11.” It takes five seconds."),
          c("Leave without anything", "hungry", "You walk away fast. Your stomach growls.")
        ]),
        surprise: end("It’s fish soup. You don’t like fish. Tomas trades you half of his noodles. Phew."),
        eat: end("You sit on the grass and eat every bite. You have $1 left."),
        share: end("You and Tomas eat side by side and share one drink. It’s a good night."),
        hungry: end("You make a sandwich at home. Next time, you can just leave something out of the order.", {
          time: "Later, at home",
          at: "home",
          with: ["Player"]
        })
      }),
      story("ev-truck-wrong", "This isn’t what I ordered", "street", ["Mei"], {
        start: n("You asked for no onions. There are onions in it.", [
          c("Say “I asked for no onions, please”", "wait", "“Sorry! I’ll make a new one,” says Mei.", {
            or: [or("doubt", "Mei looks at her paper. “It doesn’t say that here.”")]
          }),
          c("Pick them out", "picked", "There are a lot of tiny pieces."),
          c("Throw it away", "nofood", "You drop it in the bin. Now you have no lunch and less money.")
        ]),
        doubt: n("You’re sure you said it.", [
          c("Say “I did ask. Can you make it again?”", "wait", "“Okay. It’s loud in here. I may have missed it,” says Mei."),
          c("Show my card that says “No onions”", "wait", "“Oh, that’s very clear,” says Mei. “I’ll fix it now.”"),
          c("Yell “You got it wrong!”", "loud", "Everyone looks. Mei steps back from the window.")
        ]),
        loud: n("Mei says, “I want to help you. I can’t when you yell.”", [
          c("Take a breath and say “Sorry. I’m hungry”", "wait", "Mei nods. “Me too! Let me make you a new one.”"),
          c("Walk away", "nofood", "You leave with food you can’t eat.")
        ]),
        wait: n("It will take ten minutes. Your bus comes in twelve.", [
          c("Ask her to pack it to go", "bus", "Mei puts it in a box. You make the bus."),
          c("Take the next bus", "bench", "You sit in the sun and eat it hot."),
          c("Ask for my money back instead", "refund", "“Of course,” says Mei. She counts out $9.")
        ]),
        picked: n("Halfway through, you still taste onion.", [
          c("Take it back now", "wait", "“You should have told me!” says Mei kindly. “I’ll make a new one.”"),
          c("Finish it", "meh", "You eat it. It’s not what you wanted.")
        ]),
        bus: end("You open the box on the bus. No onions. It took one sentence to fix."),
        bench: end("It’s just how you like it. Speaking up was worth ten minutes."),
        refund: end("You buy a sandwich at the store. When something is wrong, you can ask for your money back."),
        meh: end("It’s okay to let small things go. It’s also okay to say something. You choose."),
        nofood: end("You’re hungry on the way home. Next time, go back to the window and tell them.")
      })
    ],
    block: [
      story("ev-block-bring", "Bringing something", "street", ["Ray"], {
        start: n("Everyone brings something to share. You aren’t sure what to bring.", [
          c("Ask Ray what is missing", "cups", "“Cups! We always forget the cups.”"),
          c("Bring chips", "chips", "You buy a big bag for $3."),
          c("Say I can’t bring anything this time", "hands", "“Just bring yourself!” says Ray.", {
            or: [or("hands", "“That’s fine. Could you help set up the tables?” asks Ray.", { sets: "tables" })]
          })
        ]),
        cups: n(
          "It’s one hour before the party. The store is out of cups.",
          [
            c("Call Ray and tell him", "party", "“No problem. I’ll ask Lena,” says Ray. “Bring ice?”"),
            c("Bring mugs from home", "mugs", "You put eight mugs in a bag."),
            c("Don’t go, because I don’t have the cups", "stayed", "You sit at home. You can hear the music.")
          ],
          { time: "On Saturday", at: "store", with: ["Player"] }
        ),
        chips: n(
          "At the table, there are already five bags of chips.",
          [
            c("Put mine down, too", "party", "“You can’t have too many chips!” says Ray."),
            c("Take them home for later", "party", "You keep the bag in your backpack. Nobody notices.")
          ],
          { time: "On Saturday" }
        ),
        hands: n(
          "You feel strange with empty hands.",
          [
            c("Help carry chairs", "helped", "You and Ray set out twenty chairs."),
            c("Go and say hello to people", "party", "“You came!” says Lena.")
          ],
          { time: "On Saturday", when: [has("tables", "Ray is waiting for you by the tables.")] }
        ),
        mugs: n(
          "The party is over. You have eight mugs, and one is missing.",
          [
            c("Ask if anyone has seen it", "found", "Amina finds it on the wall. It still has lemonade in it."),
            c("Let it go", "party", "It was an old mug. Someone may bring it back.")
          ],
          { time: "At the end of the party" }
        ),
        party: end("You eat, talk and laugh. Nobody counted who brought what."),
        helped: end("Ray says, “I couldn’t have done it without you.” Helping counts as bringing something."),
        found: end("Everyone liked drinking from real mugs. “Do that again next year!” says Ray."),
        stayed: end("Ray knocks on your door with a plate of food. “We missed you! Nobody cares about cups.”", {
          time: "That evening",
          at: "home",
          with: ["Ray"]
        })
      }),
      story(
        "ev-block-dance",
        "Do you want to dance?",
        "street",
        ["Amina"],
        {
          start: n("The music starts. Amina asks, “Do you want to dance?”", [
            c("Say “Yes!”", "dance", "You both dance to the first song."),
            c("Say “No, thanks. I’ll watch”", "watch", "“Okay!” says Amina. She waves at you while she dances.", {
              or: [or("pull", "“Oh, come on!” says Amina. She takes your hand.")]
            }),
            c("Say “I don’t know how”", "dance", "“Nobody here does!” says Amina. You both laugh and start.")
          ]),
          pull: n("You said no, and she’s pulling your hand.", [
            c("Pull back and say “I said no”", "sorry", "Amina lets go. “You’re right. I’m sorry.”"),
            c("Dance anyway", "forced", "You dance, but you don’t like it."),
            c("Say “Maybe later” and sit down", "watch", "“Okay, later!” says Amina.")
          ]),
          forced: n("The song isn’t even half done.", [
            c("Stop and say “I’m going to sit down now”", "sorry", "“Oh. You didn’t want to dance, did you? Sorry,” says Amina."),
            c("Wait for the song to end", "tired", "Three long minutes. Then you sit down.")
          ]),
          dance: n("The next song is slow. Amina asks, “One more?”", [
            c("Say yes, and ask where to put my hands", "slow", "“On my shoulders is good,” says Amina."),
            c("Say “I need a break”", "watch", "You sit down and drink some lemonade."),
            c("Ask someone else to dance", "ask", "You see Lee by the wall. “Do you want to dance?” you ask.", {
              or: [or("lee", "You see Lee by the wall. “Do you want to dance?” you ask. “Yes!” says Lee.")]
            })
          ]),
          ask: n(
            "Lee says, “No, thank you.”",
            [
              c("Say “Okay” and smile", "watch", "“You dance well,” says Lee. You sit down together."),
              c("Ask “Why not?”", "why", "Lee looks at the floor. “I just don’t want to.”")
            ],
            { with: ["Lee"] }
          ),
          why: end("Lee doesn’t need a reason, and neither do you. You say, “That’s okay,” and get two lemonades."),
          slow: end("You turn slowly under the lights. You asked before you touched, and so did she."),
          lee: end("You and Lee dance until the last song. You both have sore feet.", { with: ["Lee"] }),
          watch: end("You tap your foot and eat a cupcake. You can enjoy a party sitting down."),
          sorry: end("Amina brings you a drink. No means no, even when it’s about dancing, and even with a friend."),
          tired: end("You go home early. Next time, you can stop in the middle of a song.")
        },
        "evening"
      )
    ],
    cleanup: [
      story("ev-clean-glass", "Broken glass", "park", ["Walt"], {
        start: n("You see broken glass in the grass.", [
          c("Don’t touch it, and call Walt", "walt", "Walt comes over with a special tool.", {
            or: [or("far", "Walt is far away. He doesn’t hear you.")]
          }),
          c("Stand next to it so nobody steps on it", "guard", "A woman with a stroller goes around you."),
          c("Pick it up with my hands", "cut", "Ow! A small piece cuts your finger.")
        ]),
        far: n("People are walking close to the glass.", [
          c("Ask someone to get Walt while I stay", "guard", "Kwame runs to find him. You stay by the glass."),
          c("Put a chair over it and go to get Walt", "walt", "Now nobody can step there. You find Walt by the gate."),
          c("Wave both arms", "walt", "Walt sees you and comes over.")
        ]),
        guard: n("A dog is running toward the glass.", [
          c("Hold up my hand and say “Stop! Glass!”", "walt", "The owner grabs the dog. “Thank you!” Then Walt comes.", { sets: "saved" }),
          c("Stand between the dog and the glass", "walt", "The dog stops and sniffs your shoe. Then Walt comes.", { sets: "saved" }),
          c("Step out of the way", "paw", "The dog runs right over it. It yelps.")
        ]),
        cut: n("Your finger is bleeding a little.", [
          c("Tell Walt and get a bandage", "aid", "Walt opens the first-aid box. “Let me see.”"),
          c("Hide it and keep working", "dirty", "There is dirt on your glove and in the cut.")
        ]),
        walt: end("Walt picks up every piece. “Good eye,” he says. “This is why we don’t use our hands.”", {
          when: [has("saved", "Walt picks up every piece. The dog’s owner tells him what you did.")]
        }),
        paw: end("The owner carries the dog to the vet. You feel bad. You also helped them find out why it was hurt."),
        aid: end("Walt cleans it, covers it, and checks for glass. “It happens,” he says. “Tools next time.”"),
        dirty: end("Your finger is red and hot. You show your support person, and you go to the clinic.", {
          time: "Two days later",
          at: "clinic",
          with: ["Mei"]
        })
      }),
      story("ev-clean-rest", "I need a rest", "park", ["Kwame"], {
        start: n("You have picked up trash for an hour. Your back hurts.", [
          c("Tell Kwame I need a break", "break", "“Sit! There’s water,” says Kwame.", {
            or: [or("soon", "“We’re almost done,” says Kwame. “Can you do ten more minutes?”")]
          }),
          c("Ask for a job where I can sit", "count", "“Can you count the bags?” asks Kwame."),
          c("Keep going, because nobody else is resting", "slower", "Everyone else looks fine. You bend down again.")
        ]),
        soon: n("Your back hurts now, not in ten minutes.", [
          c("Say “No, I need to stop now”", "break", "“Got it. Thanks for being clear,” says Kwame."),
          c("Say “Five minutes, and then I sit”", "break", "“Deal,” says Kwame. After five minutes, you sit down."),
          c("Do ten more minutes", "slower", "Ten minutes feels very long.")
        ]),
        slower: n("Now your back hurts a lot. You also see that Walt is leaning on the fence.", [
          c("Sit down next to Walt", "break", "“Oh good,” says Walt. “I was waiting for someone else to stop!”"),
          c("Tell Kwame I’m going home", "gohome", "“Thank you for your help today,” says Kwame."),
          c("Keep going to the end", "bed", "You finish. You can hardly get on the bus.")
        ]),
        break: n("You feel better after some water. The others are still working.", [
          c("Go back for the last part", "photo", "You pick up three more bags."),
          c("Do the sitting job", "count", "Kwame gives you a pen and paper."),
          c("Go home now", "gohome", "“See you next time,” says Kwame.")
        ]),
        photo: end("Everyone stands in front of a big pile of bags. You’re in the middle of the picture."),
        count: end("“Forty-one bags!” you call out. Everyone cheers. Sitting jobs are real jobs."),
        gohome: end("You helped for an hour, and that’s a lot. You don’t have to stay to the end.", {
          time: "At home",
          at: "home",
          with: ["Player"]
        }),
        bed: end("You can’t get up without help today. Next time, you’ll rest when it starts to hurt.", {
          time: "The next day",
          at: "home",
          with: ["Player"]
        })
      })
    ]
  });
})();
if (typeof module === "object" && module.exports) module.exports = townEventStories;
else globalThis.townEventStories = townEventStories;
