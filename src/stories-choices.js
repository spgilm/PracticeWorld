/** stories-choices.js — My life, my choice: things adults decide for themselves, also when other people would choose something else
 * (after item 500). Same shape as job-community.js. Facts follow NIAAA, CFPB, FDA, FTC and ADA.gov, read December 23, 2026.
 * See docs/roadmap/wave-25-my-choice.md. */
const storiesChoices = (() => {
  "use strict";
  const c = (label, next, feedback, or) => ({ label, next, feedback, ...(or ? { or: [{ next: or[0], feedback: or[1] }] } : {}) });
  const n = (text, ...choices) => ({ text, choices });
  const at = (place, time, node, who = ["Player"]) => ({ ...node, at: place, ...(time ? { time } : {}), with: who });
  const end = text => ({ text, end: true });
  const groups = [["mychoice", "My life, my choice", "A drink, a tattoo, a dog, a contract, going out alone. You decide, with the facts."]];
  const list = [];
  /** Adds one story to the list, with its id, title, place, people, card and steps. */
  const add = (id, title, setting, cast, card, nodes) =>
    list.push({ id: "skill-" + id, group: "mychoice", title, setting, cast, card, start: "start", nodes });

  add("mc-drink", "Do you want a beer?", "restaurant", ["Alex", "Taylor"], "My pill bottle · “Ask before you drink alcohol.”", {
    start: n(
      "It’s Alex’s birthday. Taylor holds up a bottle. “Do you want a beer?”",
      c("“No, thanks. A soda, please.”", "toast", "“Sure!” says Taylor.", ["push", "“Come on! It’s a birthday!” says Taylor."]),
      c("“Yes, please.”", "yes", "Then you think of the words on your pill bottle."),
      c("“I take medicine. Is beer okay with it?”", "ask", "“I don’t know,” says Taylor. “Who would know?”")
    ),
    toast: n(
      "Everyone lifts a glass for Alex.",
      c("Lift my soda", "soda", "Clink! It sounds just the same."),
      c("Go and light the candles", "candles", "There are 31 of them. It takes a while.")
    ),
    push: n(
      "She’s still holding the bottle.",
      c("“I said no, thanks.”", "soda", "“You’re right. Sorry,” says Taylor."),
      c("“I’m in charge of the cake.”", "soda", "She laughs. “Okay, that’s an important job.”"),
      c("Take it and hold it", "hold", "Nobody asks again. You don’t have to drink it.")
    ),
    yes: n(
      "The bottle at home says, “Ask before you drink alcohol.” You didn’t ask yet.",
      c("Call my pharmacy", "called", "They’re open until nine. You read them the name of your pill."),
      c("“I’ll have a soda tonight and ask tomorrow”", "tomorrow", "“Smart,” says Alex."),
      c("Drink it anyway", "dizzy", "After half a glass, the room feels soft and slow.")
    ),
    ask: n(
      "A pharmacist would know.",
      c("Call the pharmacy now", "called", "They’re open until nine. You read them the name of your pill."),
      c("Have a soda tonight and ask tomorrow", "tomorrow", "“Then the beer can wait,” says Taylor.")
    ),
    dizzy: n(
      "You feel dizzy.",
      c("Stop and tell Alex", "safe", "Alex moves the glass away and sits with you."),
      c("Go outside alone", "found", "Taylor sees you go. She comes, too.")
    ),
    found: n(
      "You hold on to the wall.",
      c("“I mixed it with my medicine.”", "safe", "“Thank you for telling me. Let’s call,” says Taylor."),
      c("“I’m fine.”", "safe", "“You don’t look fine,” she says. She calls the poison help line.")
    ),
    called: n(
      "“With that pill, no alcohol,” says the pharmacist. “It can make you very sleepy.”",
      c("“Thank you. Then no beer for me.”", "soda", "You know why now. That makes it easier to say."),
      c("“Could I take a different pill?”", "doctor", "“That’s a good question for your doctor,” she says.")
    ),
    soda: end("Your glass has a lemon in it. You sing louder than anybody."),
    candles: end("You carry the cake in, and everybody cheers. It’s the best job at the party."),
    hold: end("You hold it all night, and it’s still full. That works, too."),
    tomorrow: end("The next day, you ask. Now you know the answer for every party."),
    safe: end("Someone stays with you until you feel better. Nobody is angry. Next time, you’ll ask first."),
    doctor: end("You write it down for your next visit. It’s your body and your question.")
  });
  add("mc-vape", "“It’s only flavor”", "park", ["Drew"], "Break time · Behind the store", {
    start: n(
      "Drew holds out a vape. “Try it. It’s only flavor. Mango.”",
      c("“No, thanks.”", "after", "He shrugs and puts it away.", ["again", "“Just once,” he says. “Everybody does.”"]),
      c("“Is there nicotine in it?”", "look", "He turns it around and reads. “Oh. Yes, there is.”"),
      c("Try it", "tried", "It tastes like candy. Then you cough and cough.")
    ),
    after: n(
      "You have ten more minutes of break.",
      c("Stay and talk with Drew", "no", "He tells you about a movie with a talking bear."),
      c("Go back inside", "inside", "Pat has just made tea.")
    ),
    again: n(
      "He holds it closer.",
      c("“No. Do you want to walk to the pond?”", "no", "“Okay,” he says. He puts it in his pocket."),
      c("“I don’t want to start.”", "why", "“I wish I hadn’t,” says Drew.")
    ),
    look: n(
      "Nicotine makes you want more and more of it.",
      c("“Then it’s not for me.”", "no", "“That’s fair,” says Drew."),
      c("“Is it hard for you to stop?”", "why", "He looks at it for a while. “Yeah,” he says.")
    ),
    tried: n(
      "Your chest feels tight, and your head is light.",
      c("“I don’t like that.”", "no", "“I didn’t either, the first time,” he says."),
      c("Sit down and drink some water", "why", "Drew sits next to you. “I should stop, too,” he says.")
    ),
    why: n(
      "“I tried to quit two times,” says Drew.",
      c("“There’s a free number for that.”", "quit", "1-800-QUIT-NOW. He puts it in his phone."),
      c("“That sounds hard.”", "listen", "“It is. Thanks for not telling me what to do,” he says.")
    ),
    no: end("You sit in the sun until your break is over. You didn’t have to say why."),
    inside: end("Tea with Pat, and two cookies. Drew comes in a few minutes later."),
    quit: end("A week later, he shows you a calendar with six check marks on it."),
    listen: end("You can like someone and not like what they do. You split a bag of chips.")
  });
  add("mc-tattoo", "I want a tattoo", "home", ["Casey"], "My idea · A small fox, on my arm", {
    start: n(
      "You tell Casey, your support person, that you want a tattoo. She makes a face.",
      c("“It’s my arm.”", "arm", "“You’re right. It is,” says Casey.", ["sister", "“What will your sister say?” asks Casey."]),
      c("“What’s wrong with it?”", "why", "“It’s forever. And I don’t want you to get sick from it.”"),
      c("Say nothing and drop it", "drop", "The picture of the fox stays in your drawer.")
    ),
    sister: n(
      "Your sister isn’t the one with the arm.",
      c("“I’ll tell her myself. After.”", "arm", "Casey laughs. “Okay. That’s fair.”"),
      c("“I can ask what she thinks. I still decide.”", "arm", "“That’s a good way to say it,” says Casey.")
    ),
    drop: n(
      "A month later, you still want it.",
      c("Show Casey the fox", "arm", "“You drew that? It’s really good,” she says."),
      c("Put a pretend one on first", "pretend", "Two dollars. It lasts a week.")
    ),
    why: n(
      "Both of those are true. You can find out about them.",
      c("Look for a shop with a license", "shop", "There are two in town. One has a picture of its license online."),
      c("Try a pretend tattoo first", "pretend", "Two dollars. It lasts a week."),
      c("Ask my doctor if it’s okay for me", "doctor", "“Any allergies? Do you heal slowly?” she asks.")
    ),
    arm: n(
      "“How can I help?” asks Casey.",
      c("“Come to the shop with me.”", "shop", "“I’d love to,” she says."),
      c("“Help me with the money.”", "money", "$120. You put $20 a week in a jar.")
    ),
    shop: at(
      "salon",
      "At the shop",
      n(
        "The artist shows you new needles in a sealed pack. “Any questions?”",
        c("“Does it hurt?”", "done", "“Yes. Like a cat scratch, for an hour. We can stop any time.”"),
        c("“Can I think about it one more week?”", "week", "“Always. It isn’t going anywhere,” he says."),
        c("“Actually, no.”", "changed", "“No problem at all,” he says.")
      ),
      ["Casey"]
    ),
    doctor: end("“You’re fine to do it,” she says. “Watch for a rash or a fever after. Call me if you see one.”"),
    pretend: end("After a week, you miss it. Now you know."),
    money: end("In six weeks, the jar is full. You still want it. That says a lot."),
    done: end("A small fox, on your arm. You keep it clean, just like he told you. You look at it all day."),
    week: end("You go back the next week with a smaller fox. It’s just right."),
    changed: end("You frame the drawing and hang it up. You decided, both times.")
  });
  add("mc-ticket", "One more ticket", "store", ["Omar"], "My week · $20 for fun", {
    start: n(
      "You buy a scratch ticket for $5. You win $2! The next one costs $5.",
      c("Take the $2 and stop", "sure", "You put two dollars in your pocket.", [
        "omar",
        "“You’re lucky today! One more!” says the man behind you."
      ]),
      c("Buy one more", "more", "Nothing. Now you have spent $10."),
      c("Ask how many tickets win", "odds", "It’s on the back, in tiny letters: about one in four.")
    ),
    sure: n(
      "“Are you sure?” asks the man at the counter. He holds up a whole roll of tickets.",
      c("“I’m sure.”", "stop", "“Have a good day, then,” he says."),
      c("Buy a pack of gum", "gum", "It’s mint. You always win with gum.")
    ),
    omar: n(
      "The ticket doesn’t know that you won before.",
      c("“No, thanks. I’m done.”", "stop", "“Smart,” says Omar from the line."),
      c("Buy one more", "more", "Nothing. Now you have spent $10.")
    ),
    odds: n(
      "One in four wins something. Most of those win less than the ticket costs.",
      c("“Then I’ll stop here.”", "stop", "You keep your $2."),
      c("“I’ll buy one a week, for fun.”", "plan", "You write it in your money plan: $5.")
    ),
    more: n(
      "You want your $10 back.",
      c("Stop now", "lost", "It feels bad for a minute. Then it feels okay."),
      c("Buy two more to win it back", "gone", "Nothing, and nothing. Your $20 for fun is gone.")
    ),
    gone: n(
      "Omar sees your face. “Are you okay?”",
      c("“I couldn’t stop.”", "help", "“That happens to a lot of people. It happened to my brother.”"),
      c("“It was my money for the week.”", "lost", "“Come to dinner on Thursday,” says Omar. “It’s only soup.”")
    ),
    help: n(
      "It’s hard to say that out loud.",
      c("“What did your brother do?”", "line", "“He called 1-800-GAMBLER. It’s free. They just talk with you.”"),
      c("“Can you hold my fun money for me?”", "hold", "“Ask your sister or your bank for that,” he says. “But I’ll walk home with you.”")
    ),
    stop: end("Two dollars isn’t a lot. Walking away with it feels great."),
    gum: end("Two dollars, and your breath smells great."),
    plan: end("One ticket, one time a week. When it’s gone, it’s gone. That’s your rule, and you made it."),
    lost: end("It was money for fun, and it’s spent. Next week, you’ll buy a movie ticket. Those always work."),
    line: end("You put the number in your phone. You may not need it. It’s good to have."),
    hold: end("The next day, you ask your bank to split your pay. One part is for bills, and a small part is for fun.")
  });
  add("mc-later", "Four easy payments", "home", ["Player"], "Headphones · $80 · or “4 payments of $20”", {
    start: n(
      "You want new headphones. The website says, “Get it now! Pay $20 today and three more times.”",
      c("Read the small print", "print", "“Every two weeks. $7 if you pay late.”"),
      c("Click “Pay later”", "click", "It took ten seconds. They’re on their way!", [
        "bank",
        "Your bank sends a message: “$20 to PayFour.” You have $31 left."
      ]),
      c("Wait until payday", "payday", "Payday is in nine days.")
    ),
    payday: n(
      "Nine days is a long time when you want something.",
      c("Put them on my list and close the page", "wait", "“Headphones, $80.” Now it can’t get lost."),
      c("Borrow my friend’s pair for a week", "borrowed", "They’re the same ones. Lucky!")
    ),
    print: n(
      "$80 in all, if you pay on time every time.",
      c("Look at my calendar", "calendar", "Two of the payments come in the same week as your rent."),
      c("Save $20 a week and then buy them", "saved", "Four weeks. The headphones will still be there."),
      c("Do it, and set three alarms", "alarms", "The day before each payment, your phone will tell you.")
    ),
    click: n(
      "Two weeks later, $20 leaves your account. The same day, your phone bill comes.",
      c("Move some money before the next one", "alarms", "You set three alarms for the day before."),
      c("Forget about it", "fee", "The next payment doesn’t go through. “Late fee: $7.”")
    ),
    bank: n(
      "$31 has to last until Friday.",
      c("Send the headphones back", "back", "They haven’t left yet. “Canceled,” says the website."),
      c("Eat what I have at home this week", "alarms", "Rice, eggs, peas. You set alarms for the other three payments.")
    ),
    calendar: n(
      "That would be tight.",
      c("Wait until after rent", "wait", "You put it on your list."),
      c("Look for cheaper ones", "cheap", "There’s a pair for $35. People like it.")
    ),
    fee: n(
      "You owe $47 now.",
      c("Call them and ask for help", "called", "“We can move the date for you,” they say."),
      c("Ask someone I trust to look at it with me", "called", "You make the call together. They move the date.")
    ),
    saved: end("Four weeks later, you buy them. They’re yours, and you don’t owe anybody anything."),
    alarms: end("You pay all four on time. It worked, and you kept track of it. You know how it feels now."),
    wait: end("On payday, you look at them again. You still want them. Now it’s easy."),
    borrowed: end("After an hour, they hurt your ears. Good that you tried them first."),
    back: end("No headphones, and no payments. You feel lighter."),
    cheap: end("They sound great. You have money left for a movie."),
    called: end("It’s all paid by June. Next time, you’ll read the small print first.")
  });
  add("mc-dog", "I want a dog", "kennel", ["Rosa", "Jordan"], "Shelter · Biscuit · 7 years old · Likes naps", {
    start: n(
      "You visit the shelter. Biscuit puts his head on your knee.",
      c("“I want to take him home today!”", "today", "“Slow down with me for a minute,” says Rosa, who works here."),
      c("“What does he need?”", "needs", "“Three walks, food, a vet, and a person who’s home at night.”"),
      c("“Can I just walk him for now?”", "leash", "“Yes! We always need walkers,” says Rosa.", [
        "full",
        "“We have a lot of walkers this month,” says Rosa."
      ])
    ),
    leash: n(
      "Biscuit pulls to the left. You want to go right.",
      c("Go left", "walk", "He shows you a pond with two ducks."),
      c("Stop until he looks at me", "walk", "He sits down and looks up. “Good boy.”")
    ),
    full: n(
      "“There’s something else, though,” she says.",
      c("“What is it?”", "foster", "“He could stay with you for two weeks. We pay for the food.”"),
      c("“I’ll put my name on the list.”", "listed", "You’re number three.")
    ),
    today: n(
      "“Does your lease say yes to a dog?” she asks.",
      c("Call my landlord", "lease", "“One dog, under 40 pounds. $300 up front.”", ["nolease", "“No dogs. I’m sorry. It’s in the lease.”"]),
      c("“I don’t know.”", "lease", "You look at page four. One dog, under 40 pounds, $300 up front.")
    ),
    needs: n(
      "You count on your fingers.",
      c("“I can do two walks. Jordan can do one.”", "jordan", "Jordan is your roommate. You haven’t asked him yet."),
      c("“What does the food cost?”", "cost", "“About $60 a month. The vet is extra.”"),
      c("“That’s a lot for me right now.”", "walk", "“Then walk with him on Saturdays,” says Rosa.")
    ),
    lease: n(
      "Biscuit is 32 pounds. The $300 is a lot.",
      c("Save up for it", "cost", "And then there’s food: about $60 a month."),
      c("Ask Rosa if he can stay for two weeks first", "foster", "“We call that fostering. We pay for the food,” she says.")
    ),
    nolease: n(
      "You feel sad. Biscuit doesn’t know what a lease is.",
      c("Walk him every Saturday", "walk", "“He’d love that,” says Rosa."),
      c("Ask Rosa about cats", "cat", "Your lease says yes to cats. You look at page four again to be sure.")
    ),
    cost: n(
      "You look at your money for the month.",
      c("It works, if I cook at home more", "home", "You write it down. It’s close, but it works."),
      c("It doesn’t work yet", "listed", "“Then we’ll find him a good home, and call you next year,” says Rosa.")
    ),
    jordan: at(
      "home",
      "That evening",
      n(
        "“A dog?” says Jordan. He puts down his fork.",
        c("“You’d do one walk a day.”", "foster", "“Can we try it first?” he asks."),
        c("“You don’t have to do anything.”", "foster", "“I live here, too,” he says. “Can we try it first?”")
      ),
      ["Jordan"]
    ),
    foster: n(
      "Two weeks go by. Biscuit snores. He ate one shoe.",
      c("Keep him", "home", "You sign the paper. Biscuit sleeps on your foot while you do it."),
      c("Give him back", "goodbye", "It was hard to get up at six. You did it fourteen times.")
    ),
    home: end("He’s yours, and you’re his. The first walk is at six."),
    walk: end("Every Saturday at ten, he hears your steps and starts to dance."),
    listed: end("Not yet isn’t no. You start a jar with “Dog” on it."),
    cat: end("Her name is Mrs. Pepper. She picks you, not the other way around."),
    goodbye: end("A family with a yard takes him home. They send you a picture. You helped him get there.")
  });
  add("mc-drive", "I want to learn to drive", "idoffice", ["Walt"], "Permit test · 25 questions · You can take it again", {
    start: n(
      "Everyone in your family drives. You want to try, too.",
      c("Tell my family", "family", "“You? Drive?” says your brother.", ["yes", "“I’ll help you study,” says your brother."]),
      c("Get the book for the test", "book", "It has 90 pages. There’s a version that reads itself to you."),
      c("Ask Walt, who drove a truck for 30 years", "walt", "“What do you want to drive to?” asks Walt.")
    ),
    family: n(
      "It hurts a little.",
      c("“I want to find out if I can.”", "yes", "“Okay,” he says. “That’s fair. Let’s find out.”"),
      c("“You don’t get to decide that.”", "book", "You order the book yourself.")
    ),
    yes: n(
      "He has the book from last year.",
      c("Study two pages a day", "book", "He asks you questions at breakfast."),
      c("Ask for a driving test for people like me", "check", "There’s a kind of coach who checks how you see, move and react.")
    ),
    walt: n(
      "You think about it. “To work. And to the lake.”",
      c("“And because I want to.”", "book", "“That’s a good reason,” says Walt."),
      c("“Maybe the bus goes to the lake?”", "lake", "You look it up together. It does, in the summer.")
    ),
    book: at(
      "home",
      "Six weeks later",
      n(
        "You know the signs. The questions with numbers are hard.",
        c("Take the test", "test", "You ask for the one that reads out loud."),
        c("Meet with a driving coach first", "check", "She checks how you see, move and react.")
      )
    ),
    test: n(
      "You need 18 right answers. You have 16.",
      c("Sign up to take it again", "again", "“Most people don’t get it the first time,” says the woman at the desk."),
      c("Look at the ones I got wrong", "again", "Seven are about numbers. Now you know what to study."),
      c("“That’s enough for me.”", "enough", "You tried it. Nobody told you to stop. You did.")
    ),
    check: at(
      "street",
      "",
      n(
        "“You see well,” she says. “Fast things are hard for you. Cars are fast.”",
        c("“Can I get better at it?”", "practice", "“Maybe. We can practice in an empty lot, with my brake.”"),
        c("“What else is there?”", "wheels", "“An electric bike. A cart. Rides. The bus.” She has a whole list.")
      ),
      ["Robin"]
    ),
    again: end("In March, you pass with 19. You frame the paper. Then you book your first lesson."),
    enough: end("You keep the book. Maybe next year, maybe not. Your brother drives you to the lake on Sunday."),
    practice: end("You drive around an empty lot at 5 miles an hour. It’s the best Tuesday of your life."),
    wheels: end("You try the electric bike. You’re at work in nine minutes, with the wind in your face."),
    lake: end("You take the bus to the lake. Walt comes with you. He sleeps the whole way.")
  });
  add("mc-faith", "“Come with us on Sunday”", "home", ["Lena", "Casey"], "Sunday · Lena’s church · My family has a different one", {
    start: n(
      "Your neighbor Lena says, “Come to church with us on Sunday!”",
      c("“I’d like to see it.”", "go", "“We start at ten. There’s singing,” says Lena."),
      c("“No, thank you.”", "kindly", "“That’s okay,” says Lena.", ["asks", "“Are you sure? It would be good for you,” says Lena."]),
      c("“My family goes somewhere else.”", "family", "“Do you like it there?” asks Lena.")
    ),
    kindly: n(
      "You don’t want her to feel bad.",
      c("“What do you like about it?”", "no", "“The singing,” she says. She sings a bit of it for you."),
      c("“I like my quiet Sundays.”", "quietday", "“Quiet is good, too,” says Lena.")
    ),
    asks: n(
      "She means well. It’s still your choice.",
      c("“I’m sure. Do you want some tea?”", "no", "“I’d love some tea,” she says."),
      c("“Please don’t ask me again.”", "clear", "“All right,” says Lena. “I won’t.”")
    ),
    family: n(
      "You’ve never thought about it.",
      c("“I like the food and the songs.”", "keep", "“Those are good things to like,” says Lena."),
      c("“I don’t know what I believe.”", "think", "“Lots of people don’t,” says Lena."),
      c("“I want to see more than one.”", "go", "“Then start with ours,” she says.")
    ),
    go: at(
      "centerhall",
      "On Sunday",
      n(
        "People sing, stand up and sit down. You don’t know when to do what.",
        c("Sit and listen", "listened", "Lena smiles at you. Nobody minds."),
        c("Go outside for a bit", "listened", "It’s loud. You hear the songs through the door."),
        c("Do what Lena does", "listened", "You’re half a second late each time. So is the man next to you.")
      ),
      ["Lena"]
    ),
    listened: n(
      "“How was it?” asks Casey, your support person.",
      c("“I want to go again.”", "again", "“I’ll put it on your calendar,” she says."),
      c("“It’s not for me.”", "nope", "“Now you know,” says Casey."),
      c("“I’ll go to both.”", "both", "“You can do that,” she says.")
    ),
    no: end("Lena tells you about the singing. You tell her about your plants. You’re still good neighbors."),
    quietday: end("On Sunday, you water your plants and listen to the radio. That’s your kind of morning."),
    clear: end("She doesn’t ask again. You wave at each other every Sunday morning."),
    keep: end("On Sunday, you sing with your family. This time, you think about the words."),
    think: end("You don’t have to know. You can ask questions for the rest of your life."),
    again: end("After four Sundays, someone saves a chair for you."),
    nope: end("You tell Lena, “Thank you for showing me.” She’s happy that you came."),
    both: end("Two places, two kinds of cake. Your family gets used to it.")
  });
  add("mc-jury", "A letter from the court", "home", ["Nia"], "Mail · “You are called for jury duty.” · Form inside", {
    start: n(
      "There’s a letter from the court with your name on it. Your heart beats fast.",
      c("Read it with Nia", "read", "“You’re not in trouble. They’re asking you to help,” says Nia."),
      c("Hide it in a drawer", "drawer", "You think about it every night.", [
        "call",
        "The next day, your phone rings. “You missed jury duty. Pay now, or we’ll arrest you!”"
      ]),
      c("Call the number on the letter", "phone", "“Jury office. How can I help you?”")
    ),
    call: n(
      "The man wants gift cards.",
      c("Hang up", "scam", "Your hands are shaking. You did the right thing."),
      c("“Courts don’t ask for money on the phone.”", "scam", "He hangs up first.")
    ),
    scam: n(
      "That was a scam. The letter in your drawer is real.",
      c("Get the letter out", "read", "Nia reads it with you. The date is in three weeks."),
      c("Call the number on the letter", "phone", "“That caller wasn’t us,” says the woman from the court.")
    ),
    drawer: n(
      "The letter says you have to answer in ten days. It’s day eight.",
      c("Show it to Nia", "read", "“There’s time. Let’s look at it,” she says."),
      c("Call the number on the letter", "phone", "“Day eight is fine,” says the woman.")
    ),
    read: n(
      "A jury is a group of people who listen and then decide together.",
      c("“I want to do that.”", "want", "“You’d be good at it. You listen,” says Nia."),
      c("“I don’t think I can sit all day.”", "phone", "“Ask them what they can do,” she says."),
      c("Fill out the form", "form", "Page two asks if you need any help to take part.")
    ),
    phone: n(
      "“What do you need?” asks the woman from the court.",
      c("“Breaks, and plain words.”", "breaks", "“We can do breaks. Tell the judge about the words.”"),
      c("“I don’t think I can do this.”", "excused", "“You can ask to be excused. There’s a box for it on the form.”"),
      c("“Can someone fill out the form with me?”", "form", "“Yes. Anybody you like,” she says.")
    ),
    want: n(
      "Page two asks if you need any help to take part.",
      c("Write “breaks” and “plain words”", "breaks", "You sign it yourself."),
      c("Write “nothing”", "sent", "You sign it yourself.")
    ),
    form: n(
      "There’s a box: “I can’t serve, because…” There’s another box: “I need help with…”",
      c("Say what helps me", "breaks", "Breaks every hour, and plain words."),
      c("Ask to be excused", "excused", "You write down why. You ask your doctor for a note.")
    ),
    breaks: at(
      "townhall",
      "Three weeks later",
      n(
        "Forty people sit in a big room. They call out names.",
        c("Wait and see", "picked", "You bring a book and a sandwich."),
        c("Tell the judge what helps me", "picked", "“Thank you for telling me,” says the judge.")
      )
    ),
    sent: end("Three weeks later, a letter says, “We don’t need you this time. Thank you.”"),
    excused: end("Two weeks later, the answer comes: “You are excused.” Asking was the right way to do it."),
    picked: end("They don’t pick you this time. You were part of it, and you had a really good sandwich.")
  });
  add("mc-sign", "“Just sign here”", "gym", ["Robin"], "Gym · $10 a month! · Paper: two pages", {
    start: n(
      "The man at the gym smiles. “Ten dollars a month! Just sign here.”",
      c("“Can I take it home and read it?”", "home", "“Sure,” he says.", ["today", "“This price is only for today,” he says."]),
      c("“How do I stop, if I want to?”", "stop", "He looks at the paper. “You send a letter. Two months before.”"),
      c("Sign it", "signed", "He gives you a key tag. It’s green.")
    ),
    today: n(
      "That makes you want to hurry.",
      c("“Then I’ll pay the other price later.”", "home", "“Well… I can hold it for a week,” he says."),
      c("“Read it to me, please. All of it.”", "stop", "He gets to page two and goes slower. “One year. To stop: a letter.”"),
      c("Sign it fast", "signed", "He gives you a key tag.")
    ),
    home: at(
      "home",
      "That evening",
      n(
        "Robin reads it with you. “One year. And $49 to join.”",
        c("“That’s not ten dollars.”", "math", "$49, and $10 each month: $169 for the first year."),
        c("“What if I don’t like it?”", "stop", "“You send a letter, two months before,” Robin reads.")
      ),
      ["Robin"]
    ),
    stop: n(
      "That’s good to know before you sign.",
      c("“Is there a day pass?”", "pass", "“Eight dollars,” says the man. He didn’t tell you that before."),
      c("“I want to do it.”", "yes", "You sign it. You know what it says."),
      c("“No, thanks.”", "no", "“Come back any time,” he says.")
    ),
    math: n(
      "You wanted to go two times a week.",
      c("“That’s still a good price for me.”", "yes", "$169 for a hundred visits. You sign it the next day."),
      c("“The center has a gym for free.”", "center", "“It does! I forgot about that,” says Robin.")
    ),
    signed: n(
      "At the bank, you see it: $59 gone, not $10.",
      c("Go back and ask", "back", "“$49 to join. It’s on page two,” he says."),
      c("Read the paper with Robin", "back", "Page two, in small letters: “$49 to join.”")
    ),
    back: n(
      "You didn’t know that when you signed.",
      c("“I want to cancel.”", "cancel", "“You have three days to change your mind,” Robin reads. It’s day two."),
      c("“Okay. Then I’ll use it a lot.”", "yes", "You go on Tuesday and on Thursday.")
    ),
    pass: end("You try it one time for $8. It’s too loud. You’re glad you didn’t sign."),
    yes: end("You go two times a week. Everybody knows your name by March."),
    no: end("You walk home. That’s exercise, too."),
    center: end("The center’s gym is small and quiet. Three people, two bikes, no paper."),
    cancel: end("You send the letter the same day. They send your money back. From now on, you read page two first.")
  });
  add("mc-baby", "We’re thinking about a baby", "home", ["Jordan", "Priya"], "Us · Two jobs, one apartment, one big question", {
    start: n(
      "You and Jordan sit on the couch. “Sometimes I think about having a baby,” he says.",
      c("“Me, too.”", "too", "He takes your hand."),
      c("“I don’t want one.”", "dont", "It’s quiet for a while.", ["sad", "“Oh,” says Jordan. His eyes are wet."]),
      c("“I don’t know.”", "dontknow", "“I don’t know either. I only think about it,” he says.")
    ),
    sad: n(
      "You love him. You still don’t want a baby.",
      c("“I’m sorry it makes you sad.”", "dont", "“I’m glad you told me the truth,” he says."),
      c("“Can we get help to talk about it?”", "talk", "“I’d like that,” says Jordan.")
    ),
    dont: n(
      "“Is that a no for now, or for always?” he asks.",
      c("“For now.”", "later", "“Then let’s talk again next year,” he says."),
      c("“For always, I think.”", "talk", "“I need to think about that,” says Jordan.")
    ),
    dontknow: n(
      "“How do people know?” he asks.",
      c("Spend a day with my cousin’s baby", "day", "Nine hours. Four diapers. Two naps, and one of them was yours."),
      c("Ask parents we know", "parents", "Someone at the center has a daughter. She has a helper who comes in the mornings.")
    ),
    too: n(
      "There’s a lot to find out.",
      c("Talk to a doctor together", "doctor", "“I’m glad you came before, not after,” says Priya, the doctor."),
      c("Meet other parents with support", "parents", "Someone at the center has a daughter. She has a helper who comes in the mornings."),
      c("Look at our money", "money", "Diapers, a crib, less work for a while. It’s a long list.")
    ),
    parents: at(
      "centerhall",
      "On Saturday",
      n(
        "“People told me I couldn’t do it,” says the mother. “I can. I ask for help a lot.”",
        c("“What’s the hardest part?”", "honest", "“Being tired. And people who watch you, and wait for a mistake.”"),
        c("“What helped you the most?”", "honest", "“A class where they showed me, not just told me.”")
      ),
      ["Player", "Jordan"]
    ),
    doctor: at(
      "clinic",
      "At the clinic",
      n(
        "“Some of your medicines may need to change first,” says Priya. “Don’t stop any on your own.”",
        c("“What else should we know?”", "plan", "She gives you a list with pictures. You put it on the fridge."),
        c(
          "“Will people try to stop us?”",
          "rights",
          "“Some may say no. It’s your decision. The law says you can get help as parents, too.”"
        )
      ),
      ["Priya", "Jordan"]
    ),
    day: end("You hand the baby back and sleep for eleven hours. You both know more than before."),
    later: end("You put it on the calendar for next year. For tonight, there’s soup."),
    talk: end("You meet with a counselor. It’s the biggest talk you’ve ever had, and you’re both still here."),
    honest: end("On the way home, you don’t talk much. Then you both start at the same time."),
    plan: end("There’s no hurry. You start with one thing on the list, and you do it together."),
    rights: end("You write that down. It’s good to know before you need it."),
    money: end("You can’t do it this year. You open a savings account and call it “Maybe.”")
  });
  list.at(-1).quiet = true;
  add("mc-alone", "I want to go alone", "home", ["Casey"], "Concert in the park · Friday · Until 9:30", {
    start: n(
      "You want to go to the concert on your own. Casey, your support person, says, “It’ll be dark. I’ll come with you.”",
      c("“I want to go alone.”", "alone", "“I’m worried,” says Casey. “Can I tell you why?”"),
      c("“Okay.”", "together", "You wanted it to be different, and you didn’t say so."),
      c("“What are you worried about?”", "worry", "“The dark, the bus, and your phone. It’s always empty.”", [
        "rule",
        "“It’s a rule,” says Casey. She isn’t sure about that."
      ])
    ),
    rule: n(
      "You’ve never seen that rule.",
      c("“Is it in my plan?”", "worry", "She looks. “No. It isn’t. I’m sorry. I was just worried.”"),
      c("“Can we ask your supervisor?”", "worry", "“There’s no rule,” says her supervisor. “Make a plan together.”")
    ),
    alone: n(
      "You can listen to it. You still decide.",
      c("“Tell me.”", "worry", "“The dark, the bus, and your phone. It’s always empty.”"),
      c("“No. I’m going.”", "going", "“Okay,” she says. “Please take your charger.”")
    ),
    worry: n(
      "Those are three real things. What do you do about them?",
      c("Charge my phone, and take the 9:40 bus", "plan", "You write it on a card. Casey reads it and nods."),
      c("“I’ll text you when I’m home.”", "plan", "“That would help me a lot,” says Casey."),
      c("Practice the trip on Thursday, in the daylight", "practice", "You find the stop. There’s a light right above it.")
    ),
    together: at(
      "park",
      "On Friday",
      n(
        "Casey stands next to you. She doesn’t like the music.",
        c("“Next time, I want to go alone.”", "next", "“Tell me how you’d do it,” she says."),
        c("“Could you sit over there?”", "bench", "She takes a book to the bench. You dance.")
      ),
      ["Casey"]
    ),
    going: at(
      "park",
      "On Friday",
      n(
        "The music is loud, and the sky is pink. At 9:15, your phone is at 4%.",
        c("Text Casey now: “9:40 bus”", "home", "“👍” she writes. Then your phone turns off."),
        c("Stay for one more song", "late", "It’s the best one. You miss the 9:40 bus.")
      )
    ),
    practice: at(
      "park",
      "On Friday",
      n(
        "You know the way. You know the light above the stop.",
        c("Stay until the end", "home", "You clap until your hands hurt."),
        c("Leave a bit early, before the crowd", "home", "The bus is nearly empty.")
      )
    ),
    plan: at(
      "park",
      "On Friday",
      n(
        "The music is loud, and the sky is pink. Nobody is standing next to you.",
        c("Dance", "home", "You don’t know anyone here. It’s perfect."),
        c("Talk to the person next to me", "friend", "“First time here?” she asks. You talk until the end.")
      )
    ),
    late: at(
      "street",
      "9:45",
      n(
        "It’s dark, and the next bus is at 10:10.",
        c("Wait under the light, near the other people", "home", "Four people from the concert wait there, too. One of them is humming."),
        c("Ask someone if I can call Casey", "home", "“Of course,” says a woman with a stroller. Casey picks up right away.")
      )
    ),
    next: end("You make a plan together that same night. The next concert is in two weeks."),
    bench: end("It’s halfway to alone. That’s a good start."),
    home: end("You’re home. You text Casey, “I did it.” She sends back eleven hearts."),
    friend: end("You go home with a new number in your phone and a song in your head.")
  });

  return { groups, stories: list };
})();
if (typeof module === "object" && module.exports) module.exports = storiesChoices;
