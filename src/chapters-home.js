/** chapters-home.js — Two story series about home: a new person on my support team, and sharing an apartment with a friend.
 * Same format as chapters-more.js, with the other ways to go (`or`, `needs`, `unless`, `when`) written right into each step.
 * chapters.js joins them to its own list. */
const homeChapters = (() => {
  "use strict";
  const n = (text, choices, more) => ({ text, choices, ...more });
  const e = (text, more) => ({ text, end: true, ...more });
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const set = name => ({ sets: { [name]: true } });
  const ch = (id, title, setting, cast, nodes, more) => ({ id, title, start: "start", setting, cast, nodes, ...(more ? { more } : {}) });
  const me = ["Player"];

  const helper = {
    id: "new-helper",
    title: "A new helper",
    blurb: "Five chapters. Riley, your support worker, is leaving. Kwame is new. You have a say in how it goes.",
    setting: "home",
    cast: ["Riley", "Kwame"],
    chapters: [
      ch("nh-1", "Riley’s news", "home", ["Riley"], {
        start: n("Riley sits down at your table. “I have news. I found another job. My last day is in three weeks.”", [
          c("Ask “Why?”", "why", "“It’s closer to my house. It’s not because of you,” she says.", {
            or: [or("cries", "Riley starts to answer. Then she wipes her eyes.")]
          }),
          c("Say nothing and look at my hands", "quiet", "Riley waits. She lets it be quiet."),
          c("Say “You can’t go!”", "angry", "“This is hard,” says Riley. She stays in her chair.")
        ]),
        cries: n("You’ve never seen Riley cry.", [
          c("Give her a tissue", "why", "“Thank you. It isn’t you. The new job is closer to my home.”"),
          c("Say “I’m sad, too”", "write", "You both sit there for a while."),
          c("Get up and make tea", "later", "Two cups. Nobody has to talk yet.")
        ]),
        why: n("Three weeks isn’t long. What do you want to do with them?", [
          c("Make a list for the next person", "list", "“You tell me, and I’ll write,” says Riley.", set("list")),
          c("Plan one more trip to the pond", "trip", "“Yes! I’ll bring the rolls,” says Riley.", set("trip")),
          c("Think about it tomorrow", "later", "“Good. We have time,” says Riley.")
        ]),
        quiet: n("You feel it in your stomach.", [
          c("Write down how I feel", "write", "You write one word: “Sad.” Riley reads it and nods."),
          c("Ask “Did I do something wrong?”", "why", "“No. Nothing. The new job is closer to my home.”"),
          c("Ask to be alone for a bit", "later", "“Okay. I’ll be in the kitchen,” she says.")
        ]),
        angry: n("Your voice was loud. Riley is still sitting there.", [
          c("Say “I’m mad that you’re leaving”", "write", "“You can be mad. I would be, too.”"),
          c("Go to my room and shut the door", "later", "After an hour, the apartment smells like soup."),
          c("Ask “Who will help me now?”", "list", "“We’ll find someone together. What should they know?”", set("list"))
        ]),
        write: n("Riley asks, “What would make these three weeks good?”", [
          c("Make a list for the next person", "list", "She gets a pen. “You tell me, and I’ll write.”", set("list")),
          c("Go to the pond one more time", "trip", "“I was hoping you’d say that,” says Riley.", set("trip")),
          c("Say “I want it to be normal”", "normal", "“Normal it is,” she says.")
        ]),
        list: n("What goes on the list first?", [
          c("“Knock, and wait until I say come in.”", "knock", "Riley writes it at the top in big letters.", set("knock")),
          c("“Give me time to answer.”", "time", "“I had to learn that, too,” she says.", set("time")),
          c("“Don’t touch my records.”", "records", "Riley laughs. “I learned that one the hard way.”", set("records"))
        ]),
        knock: e("The list goes on the fridge. The next person reads it before the first day."),
        time: e("The list goes on the fridge. You add a new line almost every day."),
        records: e("The list goes on the fridge. The part about the records has two lines under it."),
        trip: e("Saturday, the pond, four rolls. You put it on the calendar yourself."),
        normal: e("So it’s normal. Toast, the bus, the library. That’s what you wanted."),
        later: e("You don’t have to know yet. There’s time to talk again tomorrow.")
      }),
      ch("nh-2", "Meeting Kwame", "centerhall", ["Amina", "Kwame"], {
        start: n(
          "Two people want the job. You said no to the first one. Now Kwame is here. “Do you want to start?” asks Amina, the supervisor.",
          [
            c("Ask “Why do you do this job?”", "why", "“My brother has a helper. A good one changed his life,” says Kwame.", {
              or: [or("toamina", "Kwame turns to Amina. He gives her the answer, not you.")]
            }),
            c("Ask “What do you do when I say no?”", "sayno", "“I stop. Then I ask what you want,” says Kwame."),
            c("Let Amina go first", "blank", "She asks about his last job. Then she looks at you."),
            c("Ask “What did you think of my list?”", "sayno", "“I liked it. Most people make me guess,” says Kwame.", {
              needs: "list"
            })
          ],
          { recall: { list: "Your list from the fridge is on the table. Kwame has read it." } }
        ),
        toamina: n("It’s your team. He’s still looking at Amina.", [
          c("Say “You can tell me”", "why", "“You’re right. Sorry. I’m nervous,” says Kwame."),
          c("Wave at him", "why", "He turns around. “Sorry! Hello. You’re the boss here.”"),
          c("Wait and see what Amina does", "blank", "“Don’t tell me,” she says to him. She points to you.")
        ]),
        why: n("You like his answer. What else do you want to know?", [
          c("“Do you like music?”", "decide", "“Jazz, and really bad pop.” You laugh."),
          c("“Can you cook?”", "decide", "“Rice and eggs. And I can read a recipe,” he says."),
          c("“That’s all I need.”", "decide", "Amina closes her folder.")
        ]),
        sayno: n("That’s what you wanted to hear.", [
          c("Ask “What if I’m angry?”", "decide", "“Then you’re angry. I stay calm, and I don’t hold on to it.”"),
          c("Ask “Are you ever late?”", "decide", "He thinks. “I’m bad at mornings. I set two alarms.”")
        ]),
        blank: n("Now it’s your turn, and your head is empty.", [
          c("Look at the questions in my phone", "why", "You read the first one. Kwame thinks before he answers."),
          c("Ask Kwame to ask me something", "decide", "“What’s a good day for you?” he asks. You talk for ten minutes."),
          c("Say “I need a minute”", "decide", "Nobody minds. Then the question comes back to you.")
        ]),
        decide: n(
          "Kwame waits outside. “What do you think?” asks Amina.",
          [
            c("Say yes", "yes", "She calls him in. Kwame has a huge smile."),
            c("Ask for a two-week try", "try", "“Good idea. Then we all know more,” says Amina.", set("trial")),
            c("Say “I want to meet him again, at home”", "again", "“Of course. Thursday?” asks Amina.")
          ],
          { with: ["Amina"] }
        ),
        yes: e("He starts on Monday. You picked him."),
        try: e("Two weeks, and then you decide. He starts on Monday."),
        again: e("Kwame comes over. He knocks, and he waits. You tell Amina yes. He starts on Monday.", {
          time: "On Thursday",
          at: "home",
          with: ["Kwame"]
        })
      }),
      ch(
        "nh-3",
        "The first Monday",
        "home",
        ["Kwame"],
        {
          start: n(
            "It’s eight o’clock on Monday. Kwame is here, and he doesn’t know where anything is.",
            [
              c("Show him around", "tour", "He asks before he opens a cupboard.", {
                or: [or("cup", "You turn around. He’s washing your cup. You weren’t done with it.")]
              }),
              c("Go on with my morning", "morning", "You make toast. Kwame sits down and watches how you do it."),
              c("Ask him to read the list again", "tour", "He reads all of it, out loud, to be sure.", { needs: "list" })
            ],
            {
              recall: {
                knock: "He knocked, and he waited until you said come in.",
                time: "He asks you something. Then he waits, and he doesn’t ask again.",
                records: "He looks at your records from two steps away.",
                trial: "This is day one of the two-week try."
              }
            }
          ),
          cup: n("That was your coffee.", [
            c("Say “I was drinking that”", "tour", "“Oh no. I’m sorry. I’ll ask next time,” says Kwame."),
            c("Make a new one and say nothing", "morning", "Twenty minutes later, he reaches for that one, too."),
            c("Put up a note: “Ask first”", "noon", "“Got it,” says Kwame. He takes a picture of it.", set("note"))
          ]),
          tour: n("In the living room, he sees your record player.", [
            c("Play him my favorite song", "noon", "He taps his foot. He knows this one."),
            c("Say “Please don’t touch that”", "noon", "He puts both hands in his pockets."),
            c("Show him where the pills are", "noon", "“8:30, with food,” he reads. He writes it down.")
          ]),
          morning: n("Your pills are at 8:30. Riley always reminded you. Kwame doesn’t know that yet.", [
            c("Take them and show him the box", "noon", "“Thanks. Now I know where it is,” he says."),
            c("Ask him to remind me each day", "noon", "He sets an alarm for 8:25."),
            c("Wait and see if he says something", "late", "At nine, he looks up. “Is there something at 8:30?”")
          ]),
          late: n("It’s nine. The pills are still in the box.", [
            c("Call the pharmacy and ask what to do", "pharmacy", "They look up your pills and tell you exactly what to do."),
            c("Ask Kwame to call with me", "pharmacy", "He turns the speaker on. You do the talking.")
          ]),
          noon: n(
            "Kwame asks, “How am I doing? Tell me the truth.”",
            [
              c("“Good. A little fast.”", "slow", "He breathes out. “Slower. Okay.”", set("slow")),
              c("“I miss Riley.”", "miss", "“Of course. What did you two do on Mondays?” he asks."),
              c("“Ask me on Friday.”", "friday", "“Friday,” says Kwame. He writes it down.")
            ],
            { time: "At noon" }
          ),
          pharmacy: e("It worked out. There are two alarms for 8:25 now: his and yours."),
          slow: e("The afternoon goes at your speed."),
          miss: e("You tell him about the pond. You can miss Riley and still like Kwame."),
          friday: e("You tell him three good things and one thing to change. He thanks you for all four.", { time: "On Friday" })
        },
        [["Pill organizer practice", "openMedRoutine"]]
      ),
      ch(
        "nh-4",
        "Who are they asking?",
        "store",
        ["Kwame"],
        {
          start: n(
            "The cashier looks at Kwame. “Does your friend want a bag?” You’re standing right there.",
            [
              c("Say “Yes, I’d like a bag, please”", "answered", "“Oh! Sure,” says the cashier, to you this time."),
              c("Look at Kwame", "answered", "Kwame says nothing. He looks at you and waits.", {
                or: [or("spoke", "“Yes, a bag, please,” says Kwame.")]
              }),
              c("Hold up my own bag", "answered", "You didn’t have to say a word.")
            ],
            {
              recall: {
                time: "Kwame knows that you need time. The cashier doesn’t.",
                slow: "Kwame does things at your speed now. The line behind you doesn’t.",
                note: "There’s a new note on the fridge at home, and Kwame wrote it: “Ask first.”"
              }
            }
          ),
          spoke: n("He answered for you. It was quick, and he wanted to help.", [
            c("Say “I can answer”", "right", "Kwame stops. “You’re right,” he says.", set("told")),
            c("Tell him on the way home", "bench", "There’s a bench at the bus stop."),
            c("Let it go", "twice", "The next day, it happens again at the pharmacy.")
          ]),
          twice: n("That’s two times.", [
            c("Tell Kwame now", "bench", "“Can we sit down for a minute?” you ask."),
            c("Call Amina", "supervisor", "“Thank you for telling me. Do you want to talk to him, or should I?”", set("called"))
          ]),
          bench: n(
            "You sit next to each other.",
            [
              c("“When they ask about me, I answer.”", "right", "“I talk when I’m nervous. That’s mine to fix,” says Kwame.", set("told")),
              c("Show him my card: “Please talk to me”", "right", "“Can I say that, too? ‘Please ask my friend’?” You nod.", set("told")),
              c("Say “Never mind”", "nevermind", "Kwame waits a little. “You can tell me later, too,” he says.")
            ],
            { at: "street" }
          ),
          answered: n(
            "Outside, Kwame asks, “Was that okay? I didn’t want to jump in.”",
            [
              c("“Yes. Stay next to me, like you did.”", "next", "“I can do that,” he says.", set("told")),
              c("“What if I get stuck?”", "taps", "You think of a sign. Two taps mean “Please help.”", set("taps"))
            ],
            { at: "street" }
          ),
          right: e("The next time, he takes one step back. You do the talking."),
          next: e("He carries the milk. You carry the rest. It’s a good walk."),
          taps: e("Two taps on the counter. Nobody else has to know what it means."),
          nevermind: e("That night, you write it on a card. The card can say it for you tomorrow.", {
            time: "That night",
            at: "home",
            with: me
          }),
          supervisor: e("Amina, Kwame and you talk for ten minutes. After that, it gets better.", {
            time: "On Wednesday",
            at: "centerhall",
            with: ["Amina", "Kwame"]
          })
        },
        [["Practice a talk", "openConversation"]]
      ),
      ch("nh-5", "Three months", "home", ["Amina", "Kwame"], {
        start: n(
          "Kwame has been here for three months. Amina wants to know how it’s going.",
          [
            c("Ask to talk to Amina alone", "alone", "Kwame already has his coat on. “I’ll be back at four.”", {
              or: [or("stays", "“Could I stay and listen?” asks Kwame.")]
            }),
            c("Read out my notes", "notes", "You wrote down two things you like and one you don’t."),
            c("Say “It’s fine”", "fine", "“Fine like good? Or fine like don’t ask?” says Amina."),
            c("Show her our sign", "notes", "Two taps. “Who thought of that?” she asks. You did.", { needs: "taps" })
          ],
          {
            recall: {
              called: "Amina asks about the store first. “Does he still answer for you?” He doesn’t.",
              told: "At the store, Kwame says, “Please ask my friend.” You heard it twice this week.",
              trial: "The two-week try ended long ago. You said yes that day."
            }
          }
        ),
        stays: n("It’s your meeting.", [
          c("“I want to talk to Amina alone.”", "alone", "“Okay. I’ll get a coffee,” says Kwame."),
          c("“You can stay.”", "notes", "He sits down and doesn’t say a word.")
        ]),
        fine: n("Amina waits. She isn’t in a hurry.", [
          c("“Fine like good.”", "stay", "She writes it down just like you said it."),
          c("“Fine like don’t ask.”", "alone", "“Then let’s sit somewhere quiet first,” says Amina.")
        ]),
        alone: n(
          "You can say anything here.",
          [
            c("“He’s late a lot.”", "late", "Amina looks at her notes. “Four times. You’re right.”"),
            c("“I want to go out more in the evening.”", "evening", "“With Kwame, or without him?” asks Amina."),
            c("“I like him. I want him to stay.”", "stay", "She writes it down just like you said it.")
          ],
          { with: ["Amina"] }
        ),
        notes: n("Which part do you read first?", [
          c("What I like", "stay", "“You listen. You’re funny.” Kwame looks at his shoes and smiles."),
          c("What I don’t like", "late", "“You’re late a lot.” Kwame nods. “That’s true.”"),
          c("What I want to do next", "evening", "“Friday nights. The bands at the center.”")
        ]),
        late: n("“What should we do about it?” asks Amina.", [
          c("Start at nine, not at eight", "nine", "“Nine works for me,” says Kwame when he hears it."),
          c("Tell him why it matters to me", "matters", "You wait at the window when he’s late. He didn’t know."),
          c("Ask for someone else in the mornings", "other", "“We can do that. It’s a normal thing to ask,” says Amina.")
        ]),
        evening: n("There’s a band at the center every Friday.", [
          c("“Without him. I know the bus.”", "alonefri", "“Do you want him to be on the phone, just in case?” You think about it."),
          c("“With him, every second week.”", "band", "“I can work Fridays,” says Kwame when he hears it.")
        ]),
        stay: e("Kwame stays. That was your choice, too.", {
          when: [{ has: "trip", text: "Kwame stays. On Saturday, you show him the pond. You bring four rolls." }]
        }),
        nine: e("He’s on time every day now. And you get to sleep a little longer."),
        matters: e("The next morning, he’s there at five to eight. He waves at your window."),
        other: e("Morgan comes in the mornings now. Kwame comes at noon. It works for all three of you."),
        alonefri: e("You go on your own. The band is loud. You text Kwame one word: “Great!”", {
          time: "On Friday",
          at: "centerhall",
          with: me
        }),
        band: e("Kwame dances badly. You dance worse. You’ve never laughed so hard.", {
          time: "On Friday",
          at: "centerhall",
          with: ["Kwame"]
        })
      })
    ]
  };

  const share = {
    id: "share-home",
    title: "Sharing a home",
    blurb: "Five chapters with your friend Andre. You move in together. Then come the dishes.",
    setting: "home",
    cast: ["Andre"],
    chapters: [
      ch(
        "sh-1",
        "Do we fit?",
        "cafe",
        ["Andre"],
        {
          start: n(
            "You and Andre want to share an apartment. You’ve been friends for two years. “What should we find out first?” he asks.",
            [
              c("“When do you go to bed?”", "sleep", "“Late. Sometimes at two,” says Andre."),
              c("“What can each of us pay?”", "pay", "He shows you a number on his phone. It’s lower than yours.", {
                or: [or("shy", "Andre folds his napkin. “I don’t like talking about money.”")]
              }),
              c("“Nothing! It’ll be great!”", "great", "“That’s what I said last time,” says Andre. “It wasn’t.”")
            ]
          ),
          sleep: n("You get up at six.", [
            c("“Quiet after ten?”", "quiet", "“Deal. I have good headphones,” says Andre.", set("quiet")),
            c("“Let’s look for rooms that are far apart.”", "apart", "“With a long hall,” he says."),
            c("“Can we try one weekend first?”", "try", "“Smart. Come to my place on Friday.”")
          ]),
          shy: n("He looks at his cup.", [
            c("Go first: “I can pay $600”", "pay", "“Okay. For me, it’s $500,” he says."),
            c("“We can ask Rosa to help us”", "rosa", "“That’s easier,” says Andre. Rosa helps people find a home.")
          ]),
          pay: n("Rent isn’t everything. There’s power, water and internet, too.", [
            c("Write down who pays for what", "split", "You make two lists on one napkin.", set("split")),
            c("Ask Rosa to look at both budgets", "rosa", "“Bring your papers on Tuesday,” she writes back."),
            c("Look for a place that costs less", "less", "It’s smaller, and it’s near the bus.")
          ]),
          great: n("Andre tells you about his last roommate. Dirty dishes. A lot of yelling.", [
            c("“What should we do differently?”", "rules", "“Write things down before we move,” he says.", set("rules")),
            c("“I’m not like that.”", "try", "“Maybe not. Can we try one weekend first?” he asks.")
          ]),
          quiet: e("One rule, and you both like it. You start to look at apartments."),
          apart: e("You find one with a long hall. His room is at one end, and yours is at the other."),
          try: e("The weekend goes well. He sings in the shower. You can live with that.", { time: "A week later" }),
          split: e("The napkin goes in your wallet. You both know the number before you sign anything."),
          rosa: e("Rosa looks at both budgets. She asks about your benefits, too, because sharing a home can change them.", {
            time: "On Tuesday",
            at: "leasing",
            with: ["Rosa", "Andre"]
          }),
          less: e("It has two small rooms and a big kitchen. You can both pay for it, and that’s what counts."),
          rules: e("Four rules on one page: noise, dishes, guests and money. You both sign it for fun.")
        },
        [["Money practice", "openMoney2"]]
      ),
      ch("sh-2", "The first night", "home", ["Andre"], {
        start: n(
          "All the boxes are in. You each have one shelf in the fridge.",
          [
            c("Put my name on my shelf", "kitchen", "Blue tape for you. Green tape for Andre.", {
              or: [or("eaten", "Your yogurt is gone already. Andre is holding the spoon.")]
            }),
            c("Order a pizza together", "pizza", "Half mushroom, half cheese."),
            c("Go to my room and shut the door", "room", "It’s quiet. It smells like paint.")
          ],
          {
            recall: {
              rules: "Your four rules are the first thing on the wall.",
              split: "The napkin with both lists is on the fridge.",
              quiet: "Andre’s headphones are on the kitchen table, ready for ten o’clock."
            }
          }
        ),
        eaten: n("He looks at the spoon. Then he looks at you.", [
          c("Laugh and say “You owe me one”", "pizza", "“Two! I’ll buy two!” says Andre."),
          c("“Can we ask each other first?”", "kitchen", "“Yes. Ask first,” he says and writes it on the tape.", set("askfirst")),
          c("Say nothing", "room", "You close your door a little too hard.")
        ]),
        kitchen: n("Now the rest of the kitchen.", [
          c("Share the salt, the oil and the coffee", "shelf", "One shelf is for both of you."),
          c("Keep everything apart", "two", "Two salts. Two oils. It’s a lot of bottles.")
        ]),
        room: n("There’s a soft knock.", [
          c("Open the door", "pizza", "“Pizza?” asks Andre."),
          c("Say “I need some time alone tonight”", "alone", "“Okay. Good night, roommate,” he says through the door.")
        ]),
        pizza: n("You eat on the floor. At eleven, Andre turns on a movie.", [
          c("Say “I get up at six”", "headphones", "He gets his headphones."),
          c("Point to the clock and smile", "headphones", "“Ten o’clock! Right!” He puts on his headphones.", { needs: "quiet" }),
          c("Watch it with him", "tired", "It’s a good movie. It ends at one.")
        ]),
        shelf: e("You make one coffee pot for two. That’s new, and it’s nice."),
        two: e("It’s clear what belongs to whom. You can always change it later."),
        alone: e("You hang up one picture and go to sleep. This is home now."),
        headphones: e("You hear nothing but the fridge. You sleep well."),
        tired: e("Six o’clock comes fast. Tonight you’ll say it before the movie starts.", { time: "The next morning" })
      }),
      ch(
        "sh-3",
        "The dishes",
        "kitchen",
        ["Andre"],
        {
          start: n(
            "There are nine plates in the sink. None of them are yours.",
            [
              c("Wash them", "washed", "It takes ten minutes. The next day, there are six more."),
              c("Ask Andre to do them", "game", "“Yes! Sorry! After this game,” he says.", {
                or: [or("badday", "“I can’t today,” he says. His voice sounds different.")]
              }),
              c("Leave a note", "note", "“DISHES!!!” You underline it two times.")
            ],
            {
              recall: {
                rules: "Rule number two on the wall says: “Wash it the same day.”",
                askfirst: "You two are good at asking first. You aren’t good at dishes."
              }
            }
          ),
          washed: n("That’s fifteen plates, and you didn’t eat from any of them.", [
            c("Tell him how it feels", "talk", "“I feel like I work here,” you say. Andre’s face gets red."),
            c("Stop washing them", "none", "By Friday, there isn’t one clean plate."),
            c("Make a chart with both names", "chart", "Monday you. Tuesday him.", set("chart"))
          ]),
          game: n("The game takes two hours.", [
            c("Say “Now would be good”", "talk", "He puts it on pause. “You’re right,” he says."),
            c("Say “You wash, I dry”", "together", "You put music on."),
            c("Wash them myself", "washed", "He says thank you. The next day, there are six more.")
          ]),
          badday: n("Something is wrong, and it isn’t the dishes.", [
            c("Ask “Are you okay?”", "heard", "“They cut my hours at work,” says Andre."),
            c("Say “Tomorrow, then”", "tomorrow", "“Thank you,” he says. He goes to his room.")
          ]),
          heard: n("He’s worried about the rent.", [
            c("“Let’s ask Rosa what we can do.”", "rosa", "“Would you come with me?” he asks.", set("helped")),
            c("Make tea and listen", "tea", "He talks for a long time.", set("helped")),
            c("Say “I can’t pay your part”", "part", "“I’m not asking you to,” says Andre. “I just wanted to say it.”")
          ]),
          note: n("Andre reads it. “You could just tell me,” he says.", [
            c("“I was mad.”", "talk", "“I can see that,” he says. He counts the lines under it."),
            c("“Writing is easier for me.”", "write", "“Then write. But maybe not in capital letters.”")
          ]),
          none: n("You eat soup from a cup. So does he. You look at each other.", [
            c("Laugh", "together", "He laughs, too. Then he turns on the water."),
            c("Say “We need a plan”", "talk", "“We really do,” says Andre.")
          ]),
          talk: n("“What would be fair?” asks Andre.", [
            c("Take turns", "chart", "You draw a chart. He draws a tiny plate on it.", set("chart")),
            c("I cook, he washes", "swap", "“That’s the best deal I ever got,” he says."),
            c("Everybody washes their own plate", "own", "You each pick one plate, one cup and one bowl.")
          ]),
          chart: e("The chart works for most days. On the other days, you say so."),
          swap: e("You make chili. He washes four pots. You’re both sure you got the better part."),
          own: e("Your bowl is yellow. His is green. The sink is empty."),
          together: e("Fifteen minutes and five songs. The sink is empty."),
          write: e("He buys a small board for the kitchen. The first thing on it is “Thanks for the dishes.”"),
          tomorrow: e("In the morning, the sink is empty. There’s a note: “Bad day. Thank you.”", { time: "The next morning" }),
          rosa: e("Rosa finds a rent program he can ask about. Andre washes every plate you own that night.", { time: "Two days later" }),
          tea: e("The plates can wait. He isn’t alone with it now."),
          part: e("You were honest, and he still told you. Tomorrow, he’ll call Rosa.")
        },
        [["Practice a talk", "openConversation"]]
      ),
      ch("sh-4", "A guest on the couch", "home", ["Andre", "Drew"], {
        start: n(
          "Andre’s cousin Drew came for one night. This is night five.",
          [
            c("Talk to Andre alone", "andre", "You ask him to come to the store with you.", {
              or: [or("nohome", "“I should have told you,” says Andre. “He can’t go home right now.”")]
            }),
            c("Ask Drew how long he’s staying", "drew", "“Am I in the way?” asks Drew."),
            c("Stay in my room", "hide", "You haven’t sat in your own living room since Monday."),
            c("Show Andre the rule about guests", "andre", "“Two nights,” he reads. “Oh. That one.”", { needs: "rules" })
          ],
          {
            recall: {
              helped: "You were there for Andre when his hours got cut. He remembers that.",
              chart: "Drew isn’t on the chart. His plates are in the sink."
            }
          }
        ),
        andre: n("“It’s been five nights,” you say.", [
          c("“I want my living room back by Friday.”", "friday", "“Friday. I’ll tell him tonight,” says Andre."),
          c("“Next time, please ask me first.”", "nexttime", "“I will. It’s your home, too,” says Andre.", set("guests")),
          c("“What does our lease say?”", "lease", "You both look for page three.")
        ]),
        drew: n("He’s folding his blanket. He looks tired.", [
          c("“I like to know who’s here.”", "friday", "“That’s fair. I’ll be gone by Friday,” says Drew."),
          c("“Is something wrong?”", "nohome", "He looks at the floor. “I lost my apartment,” he says."),
          c("“No, no, it’s fine.”", "hide", "It isn’t fine. You go back to your room.")
        ]),
        hide: n(
          "You’re hungry, and they’re watching a movie again.",
          [
            c("Text Andre: “Can we talk?”", "andre", "He comes to your door. “I know what it’s about,” he says."),
            c("Call Rosa", "lease", "“What does your lease say about guests?” she asks."),
            c("Go out for the evening", "out", "You have a good time. When you come back, Drew is still there.")
          ],
          { with: me }
        ),
        nohome: n("Drew lost his place. After Sunday, he doesn’t know where to sleep.", [
          c("Help him call 211", "call", "211 is a free number for help with housing and food."),
          c("“He can stay one more week.”", "week", "Andre writes the date on the calendar.", set("guests")),
          c("“I’m sorry. This is too much for me.”", "limit", "“I understand,” says Andre. “We’ll find something else.”")
        ]),
        friday: e("The couch is yours again. Drew left a thank-you card and a box of cookies.", { time: "On Friday", with: ["Andre"] }),
        nexttime: e("Drew leaves on Saturday. A month later, Andre asks you before he says yes to anybody.", { time: "On Saturday" }),
        lease: e("The lease says a guest can stay for ten nights. Now all three of you know the day."),
        out: e("Tomorrow, you’ll say something. It’s your living room, too.", { time: "Late that night", with: me }),
        call: e("The person on the phone finds two places to try. Drew writes down both."),
        week: e("One week, with a date. Drew cooks for all of you on the last night.", { time: "A week later" }),
        limit: e("Drew’s sister has a spare bed. You carry his bag down the stairs together.", { time: "The next day" })
      }),
      ch("sh-5", "One year", "home", ["Andre", "Rosa"], {
        start: n(
          "The lease ends in two months. Rosa asks you both, “Do you want to stay?”",
          [
            c("“Yes. One more year.”", "yes", "“Me, too,” says Andre.", {
              or: [or("andreno", "Andre looks at his hands. “I want to try living on my own,” he says.")]
            }),
            c("“I want my own place.”", "own", "It’s quiet for a moment. Then Andre says, “Okay.”"),
            c("“Can Andre and I talk first?”", "couch", "“Good idea. I’ll get some coffee,” says Rosa.")
          ],
          {
            recall: {
              guests: "Andre asked you before his cousin came back. He asks every time now.",
              helped: "Andre made you tea this morning. He does that on hard days.",
              chart: "The dish chart is still on the fridge. Most of the boxes are checked."
            }
          }
        ),
        couch: n(
          "You and Andre sit on the couch.",
          [
            c("“What’s good about living here?”", "yes", "Andre counts on his fingers. “The music. The rent. You.”"),
            c("“What’s hard about it?”", "hard", "“The mornings,” he says. “Yours start at six.”")
          ],
          { with: ["Andre"] }
        ),
        hard: n(
          "You both laugh a little. It’s true.",
          [
            c("“Should we switch rooms?”", "bigroom", "“Then I won’t hear you make coffee,” says Andre."),
            c("“Do you want to live alone?”", "andreno", "He thinks for a long time. “I think so,” he says.")
          ],
          { with: ["Andre"] }
        ),
        yes: n("“Is there anything you want to change?” asks Rosa.", [
          c("“No. It works.”", "same", "Rosa gets out the papers. She reads them to you slowly."),
          c("“I want the big room this year.”", "bigroom", "“That’s fair. I had it first,” says Andre."),
          c("“We need a new page of rules.”", "newrules", "The old page is full of notes and one coffee ring.", { needs: "rules" })
        ]),
        andreno: n("You didn’t see that coming.", [
          c("“Did I do something?”", "plans", "“No. I’ve never lived alone. I want to know what it’s like.”"),
          c("“I’m sad about that.”", "plans", "“Me, too,” he says. “And I still want to try it.”"),
          c("Go for a walk first", "plans", "They wait. Nobody is in a hurry.")
        ]),
        own: n("Rosa opens her folder.", [
          c("“What do I need for that?”", "alone", "“A budget, a list of what you want, and time to look,” says Rosa."),
          c("“Andre, are you mad?”", "friends", "“A little sad. Not mad,” he says.")
        ]),
        plans: n("Now there are two plans to make.", [
          c("Look for a new roommate with Rosa", "newmate", "“What did you learn this year?” she asks. You have a long list."),
          c("Try living alone, too", "alone", "“Let’s look at the numbers,” says Rosa."),
          c("Ask Andre to come for dinner on Sundays", "sundays", "“I’ll bring the yogurt,” he says.")
        ]),
        same: e("You sign for one more year. Andre opens a yogurt. He asked first."),
        bigroom: e("You move two beds and one lamp. It’s the same home, and it feels new.", { time: "A week later" }),
        newrules: e("There are only three rules this time. You both know the rest."),
        alone: e("You look at three places. The third one has a window over the park.", {
          time: "A month later",
          at: "leasing",
          with: ["Rosa"]
        }),
        friends: e("You find a place five blocks away. Andre helps you carry the couch.", { time: "Two months later" }),
        newmate: e("You meet three people. Your first question is about dishes.", { time: "A month later", with: ["Rosa"] }),
        sundays: e("Every Sunday at six, there’s a knock. He always brings yogurt.", { time: "Three months later" })
      })
    ]
  };
  return [helper, share];
})();
if (typeof module === "object" && module.exports) module.exports = homeChapters;
