/**
 * story-paths-more.js — Another way things can go in the longer stories about work, health and people (roadmap items 221–226).
 * These stories already had three or more steps. Each one gets a turn that isn't up to the player: someone is busy, says no,
 * gets it wrong, or something is closed. See story-paths-life.js for how to read it.
 */
const storyPathsMore = (() => {
  "use strict";
  const c = (label, next, feedback, more) => ({ label, next, feedback, ...more });
  const n = (text, choices, more) => ({ text, choices, ...more });
  const end = (text, more) => ({ text, end: true, ...more });
  const or = (next, feedback, more) => ({ next, feedback, ...more });
  const me = ["Player"];
  return Object.freeze({
    /* ── Finding a job and working ── */
    "skill-find": {
      "start.0": [or("taken", "Robin calls them. “Sorry, someone else got that job this morning.”")],
      taken: n("You had your heart set on it.", [
        c("Ask if they need a second walker", "ask", "“Maybe on Sundays,” they say. Robin writes it down."),
        c("Look for other jobs with animals", "ask", "The shelter needs help on Saturdays. It fits your weekends."),
        c("Say “I need a break from this”", "help", "“Fair,” says Robin. You get a snack. Then you make a chart together.")
      ])
    },
    "skill-application": {
      "reference.0": [or("noref", "You call your old boss. The number doesn’t work anymore.")],
      noref: n("You need someone who knows how you work.", [
        c("Ask the leader from my volunteer job", "done", "“I’d be happy to!” she says."),
        c("Ask my job coach", "done", "“Put me down,” says your coach."),
        c("Leave it empty and tell Jamie why", "explained", "“You can add one later,” says Jamie. “Thanks for telling me.”")
      ])
    },
    "skill-rest-wrong": {
      "kind.0": [or("longwait", "“It’ll be 25 minutes,” says Sam. “The kitchen is really behind.”")],
      longwait: n("You’re hungry now, and your movie starts in 40 minutes.", [
        c("Take the onions off myself", "bill", "It takes two minutes. You make the movie."),
        c("Ask for something quick instead", "bill", "“Soup? Two minutes,” says Sam."),
        c("Wait for the new one", "bill", "You text your friend to save you a seat.")
      ])
    },
    "skill-apt-repair": {
      "wait.0": [or("nophoneray", "Ray’s phone goes to voicemail. The voice says, “This mailbox is full.”")],
      nophoneray: n("You can’t reach him by phone.", [
        c("Go to the office with a copy of my request", "ray", "Ray reads the date. “I’m so sorry. I missed this.”"),
        c("Write a second request and keep a copy", "copy", "You write the dates of both requests."),
        c("Use a small lamp and wait", "late", "Another week goes by.")
      ])
    },
    "skill-vol-pantry": {
      "guide.0": [or("full", "“Oh!” says Nia. “Saturdays are full. Could you do Tuesday nights?”")],
      full: n("You wanted Saturdays. You have bowling on Tuesdays.", [
        c("Say “I can’t on Tuesdays. Call me when a Saturday opens”", "back", "Two weeks later, she calls. “I have a Saturday!”"),
        c("Try every other Tuesday", "some", "“That helps a lot,” says Nia."),
        c("Say “No, thank you”", "no", "“Thanks for today!” says Nia.")
      ])
    },
    "skill-let-go": {
      "why.0": [or("noletter", "“I can’t write one today,” says Pat. “I have a meeting.”")],
      noletter: n("You’d like that letter before Friday.", [
        c("Ask Pat to email it by Friday", "paid", "Pat puts it in the calendar while you watch. It comes on Thursday."),
        c("Ask if I can use Pat’s name for my next job", "paid", "“Yes. Always,” says Pat, and writes down a phone number."),
        c("Call Robin, my job coach", "robin", "“We’ll write it together, and Pat can sign it,” says Robin.")
      ])
    },
    "skill-interview": {
      "start.0": [or("tough", "Pat nods. “And why did you leave your last job?”")],
      tough: n("You didn’t plan for that question. You left because it was too loud.", [
        c("Say “It was very loud. I work best in a calm place”", "questions", "“Our stockroom is quiet,” says Pat."),
        c("Say “I wanted to try something new”", "questions", "That’s true, too. Pat writes it down."),
        c("Say “I’d rather not talk about that”", "questions", "“That’s okay,” says Pat.")
      ])
    },
    "skill-first-day": {
      "start.0": [or("nowalt", "Walt isn’t here. The woman at the desk says, “Who are you?”")],
      nowalt: n("Nobody told her about you.", [
        c("Say my name and “It’s my first day”", "tour", "She calls Walt. “He’s stuck in traffic. I’ll show you around until he’s here.”"),
        c("Show her the email from Walt", "tour", "“Oh, great! Come on in,” she says. Walt gets there ten minutes later."),
        c("Go home", "tour", "At the door, you bump into Walt. “There you are! I’m so sorry I’m late.”")
      ])
    },
    "skill-directions": {
      "start.0": [or("rushed", "“I just told you!” says Pat, and looks at the clock.")],
      rushed: n("That felt bad. You still only know step one.", [
        c("Say “I got ‘fold.’ What are the other two?”", "remember", "Pat stops. “Sorry. Stack by color. Then onto the cart.”"),
        c("Ask a coworker", "remember", "Lee holds up fingers: fold, stack by color, cart."),
        c("Guess", "fix", "You fold the towels but put every color in one pile.")
      ])
    },
    "skill-early": {
      "start.0": [or("nothing", "Walt looks around. “You know what? There’s nothing else right now.”")],
      nothing: n("There are 20 minutes left, and you have nothing to do.", [
        c("Ask if I can help Lee", "shelf", "“Sure! Lee is facing the cereal shelf,” says Walt."),
        c("Ask if I can learn something new", "copied", "Walt shows you how the shelf labels work."),
        c("Ask if I can go home early", "homeearly", "“Yes, but you’ll be paid for 20 minutes less,” says Walt.")
      ]),
      homeearly: end("You think about it: five dollars, or an early bus. Both are fine, and now you know the cost.")
    },
    "skill-mistake": {
      "start.0": [or("sold", "Morgan looks worried. “Someone just bought two of them for $20 each.”")],
      sold: n("A customer paid $40 for soup.", [
        c("Look for them in the parking lot", "gotthem", "They’re putting bags in the car. “Oh! I didn’t even see that!”"),
        c("Ask Morgan what we can do", "gotthem", "Morgan finds the name on the card and calls them."),
        c("Say “It’s too late now”", "fix", "An hour later, the customer is back, and upset.")
      ]),
      gotthem: end("They get $36 back and tell their friends about the store. You were fast and honest.")
    },
    "skill-coworker": {
      "start.0": [or("sorrycasey", "Casey stops. “Oh. I thought you liked the jokes. I’m sorry.”")],
      sorrycasey: n("Casey means it. You can see it.", [
        c("Say “Thanks. I didn’t like them”", "calm", "Casey holds out a fist. You bump it."),
        c("Say “Okay,” and see what happens tomorrow", "again", "You’re not sure yet.")
      ])
    },
    "skill-customer": {
      "walk.0": [or("fall", "Halfway there, Rosa’s cane slips. She grabs your arm.")],
      fall: n("She didn’t fall, but she’s breathing hard.", [
        c("Ask “Would you like to sit down?”", "aisle", "You bring a chair. After a minute, she says, “All right. Bread!”"),
        c("Hold still until she’s ready", "aisle", "She pats your arm. “Strong arm! Let’s go.”"),
        c("Call for help", "aisle", "Walt comes with a chair and some water. Then you go on to aisle 4.")
      ])
    },
    "skill-paystub": {
      "start.0": [or("nojamie", "The payroll window is closed until Monday.")],
      nojamie: n("It’s Friday, and you have rent to pay.", [
        c("Write it down and leave a note under the door", "found", "On Monday morning, Jamie comes to find you with your timesheet."),
        c("Ask my supervisor", "found", "“I’ll call Jamie at home,” she says. Jamie looks at your timesheet."),
        c("Take a picture of my schedule", "learned", "Now you have proof. On Monday, Jamie shows you how to check your hours.")
      ])
    },
    "skill-posting": {
      "safe.0": [or("again", "The next day, a new account asks the same thing.")],
      again: n("It’s a different name, but it sounds like the same person.", [
        c("Block that one, too", "block", "You also make your account private."),
        c("Show my support person", "told", "She helps you change who can write to you."),
        c("Ask “Who is this?”", "told", "“A fan 😉” That feels bad. You stop writing and show your support person.")
      ])
    },
    /* ── Money, shops and getting around ── */
    "skill-doctor": {
      "plan.0": [or("neither", "The doctor explains. You don’t like either one.")],
      neither: n("One makes you sleepy. The other is a big pill.", [
        c(
          "Say “I don’t like either one. What else is there?”",
          "choose",
          "“We can start with food changes,” says the doctor. You both like that."
        ),
        c("Ask if the big pill comes as a drink", "choose", "“It does!” says the doctor."),
        c("Say “I want to think about it”", "time", "The doctor says, “Of course. Call me tomorrow.”")
      ])
    },
    "skill-missed-stop": {
      "start.0": [or("nostop", "You ring the bell. The bus is on the highway now. It doesn’t stop.")],
      nostop: n("Trees go by. This isn’t your town.", [
        c("Go up and talk to the driver", "help", "“Next stop in five minutes,” says Drew. “Stay on. I’ll bring you back.”"),
        c("Call my trusted person", "called", "“Get off at the next stop and stay there. I’ll look at the map,” she says."),
        c("Take slow breaths and wait for the next stop", "new-stop", "In, out. In, out. The bus stops in the next town.")
      ])
    },
    "skill-high-shelf": {
      "start.0": [or("nobody", "You look around. There’s no worker anywhere.")],
      nobody: n("The aisle is empty.", [
        c("Go to the front desk", "asked", "Casey comes with you. “Sure, I can get that.”"),
        c("Ask a tall shopper", "asked", "“No problem!” he says. Then Casey walks by to see if you need anything else."),
        c("Pick a cereal I can reach", "reach", "You find one with raisins.")
      ])
    },
    "skill-checkout": {
      "start.0": [or("short", "Casey gives you $2.50 and a receipt. That’s not right.")],
      short: n("$20 take away $12.50 is $7.50. You have $2.50.", [
        c("Say “I gave you a twenty”", "change", "Casey looks in the drawer. “You did! Here’s five more.”"),
        c("Show her the receipt", "change", "“It says $7.50. Oh no, sorry!” says Casey."),
        c("Ask someone to check it with me", "helped", "The man behind you counts it with you. Casey gives you five more.")
      ])
    },
    "skill-laundromat": {
      "wait.0": [or("nosoap", "You look in your bag. You forgot the soap.")],
      nosoap: n("The washer is open, and people are waiting.", [
        c("Buy a small box from the machine", "right", "It’s $1. Your clothes wash clean."),
        c("Ask Dana if someone can spare some", "asked", "A woman pours some into your cap. “Happens to me all the time!”"),
        c("Wash them with only water", "water", "They come out wet. They still smell like lunch.")
      ]),
      water: end("You wash them again on Sunday. There’s a note on your bag now: “SOAP!”")
    },
    "skill-elevator": {
      "start.0": [or("bothout", "“The one at the back is broken, too,” says Pat.")],
      bothout: n("There’s no way up today.", [
        c("Ask if the class can come down here", "moved", "Pat calls upstairs. Ten minutes later, everyone comes down."),
        c("Ask to join on my phone", "video", "The leader puts you on the big screen."),
        c("Go home", "sadhome", "You tell Pat why before you go.")
      ]),
      video: end("You can see and hear everything. The library gets the elevator fixed that week, because you asked."),
      sadhome: end("The next day, the library calls. “We’re so sorry. Next week’s class is on the first floor.”", {
        time: "The next day",
        at: "home",
        with: me
      })
    },
    "skill-rideshare": {
      "match.0": [or("detour", "You buckle up. Then the driver turns the wrong way.")],
      detour: n("The app shows a different road.", [
        c("Ask “Why are we going this way?”", "back", "“The bridge is closed. Look,” he says, and shows you on the map."),
        c("Send my trip to a friend", "back", "Your friend can see the car on her phone now. It’s only a detour."),
        c("Ask to get out where there are people", "outstore", "He stops at a gas station.")
      ]),
      outstore: end("You call someone you trust and wait inside. You don’t have to be sure to want to get out.")
    },
    "skill-bus-late": {
      "check.0": [or("angryboss", "Your supervisor writes, “Again? That’s the third time.”")],
      angryboss: n("It isn’t your fault. But it’s true that it’s the third time.", [
        c("Write “I’ll take the earlier bus from now on”", "ride", "“Okay. Thank you,” she writes."),
        c("Write “Can we talk about it today?”", "ride", "“Yes. Come and see me,” she writes."),
        c("Write “It’s not my fault!”", "ride", "She doesn’t write back. You’ll talk when you get there.")
      ])
    },
    /* ── Work tasks ── */
    "skill-food-gloves": {
      "start.0": [or("nogloves", "You wash your hands. The glove box is empty.")],
      nogloves: n("There are ten people in line.", [
        c("Tell Morgan we’re out of gloves", "clean", "Morgan brings a new box from the back."),
        c("Use the tongs until there are more", "clean", "“Smart!” says Morgan. She puts a new box next to you."),
        c("Use my old gloves", "fix", "Morgan says, “Those touched your phone. Please don’t.”")
      ])
    },
    "skill-food-rush": {
      "start.0": [or("noisy", "You breathe. Then the timer, the phone and the fan all go off at once.")],
      noisy: n("It’s too much noise to think.", [
        c("Put in one earplug and look at the first ticket", "calm", "One ticket. One sandwich. You finish the first order."),
        c("Tell Morgan “I need one minute”", "calm", "“Go,” says Morgan. After a minute, you do one order at a time."),
        c("Try to go faster", "fix", "You mix up two orders.")
      ])
    },
    "skill-retail-spill": {
      "stay.0": [or("walks", "She walks right through it. “I’m in a hurry!”")],
      walks: n("Now there are red footprints down the aisle. She’s okay.", [
        c("Tell Casey so we can clean all of it", "told", "You find footprints all the way to the bread."),
        c("Put my cart across the aisle", "warn", "Nobody can walk through now."),
        c("Shout at her", "warn", "She shouts back. Casey puts a cart across the aisle.")
      ])
    },
    "skill-retail-dates": {
      "rotate.0": [or("many", "Behind it, there are nine more old ones.")],
      many: n("Ten cartons are too old. That’s a lot of milk.", [
        c("Take them all out and tell Casey", "pulled", "“Someone skipped this for a week,” says Casey. “Good thing you looked.”"),
        c("Ask Casey to look before I move them", "asked", "Casey counts them and writes it down."),
        c("Push them to the back", "sick", "You don’t want to make trouble.")
      ]),
      sick: end("The next day, a customer brings back sour milk. You tell Casey about the others, and you pull them together.", {
        time: "The next day"
      })
    },
    "skill-cust-wet-floor": {
      "start.0": [or("nosign", "The sign isn’t in the closet.")],
      nosign: n("You can’t find it, and the floor needs mopping now.", [
        c("Ask Walt where it is", "sign", "“Room 6! I left it there,” says Walt. You put it up."),
        c("Put two chairs across the hall", "sign", "Nobody can walk through. Then Walt brings the sign."),
        c("Mop without it", "fix", "Someone walks through and slips a little.")
      ])
    },
    "skill-office-phone": {
      "greet.0": [or("fastcaller", "The caller talks very fast. You only get the first name.")],
      fastcaller: n("You wrote “Bill.” That’s all.", [
        c("Say “Please say the number slowly. I’m writing it down”", "message", "“Sure. Five… five… five…” You read it back."),
        c("Ask them to send an email", "message", "“That’s easier for me, too,” says Bill."),
        c("Say “Okay” and hang up", "billwho", "Pat asks, “Bill who?”")
      ]),
      billwho: end("You look at the last number on the phone and write it down for Pat. Next time, you’ll ask for it slowly.")
    },
    "skill-office-mail": {
      "bin.0": [or("deskfull", "The person at the front desk says, “I have no room. Take it back.”")],
      deskfull: n("You’re holding a very big box.", [
        c("Ask Pat where it should go", "note", "“Under my desk, with a note,” says Pat."),
        c("Take it to the person’s office", "note", "“Oh, my new chair!” they say."),
        c("Leave it in the hall", "floor", "Someone trips on it.")
      ])
    },
    "skill-office-copier": {
      "screen.0": [or("inkhand", "The paper comes out. Now your hands are black with ink.")],
      inkhand: n("There’s ink on your hands and 50 white pages to copy.", [
        c("Wash my hands first", "cleared", "Soap and warm water. Then you make your copies."),
        c("Ask Pat to press the buttons", "cleared", "Pat laughs. “That machine gets everyone.”"),
        c("Go on with the copies", "smudge", "Every page has a thumbprint on it.")
      ]),
      smudge: end("You make them all again with clean hands. Pat keeps one page with your thumb on it, as a joke.")
    },
    "skill-land-gear": {
      "gear.0": [or("hidden", "You pick them up and start. CLUNK! The mower stops.")],
      hidden: n("Something was hiding in the tall grass.", [
        c("Turn it off and call Drew", "clear", "Drew pulls out a dog bowl. “Good. You didn’t reach in.”"),
        c("Reach under to pull it out", "stopfinger", "“STOP!” yells Drew."),
        c("Start it again", "rock", "Something flies out and hits the fence.")
      ]),
      stopfinger: end("Your hand was an inch from the blade. Drew shows you: off, wait, then use a stick. You both sit down for a minute.")
    },
    "skill-land-bees": {
      "start.0": [or("kids", "You step back. Three kids are running toward the bush.")],
      kids: n("They don’t see the nest.", [
        c("Call “Stop! Bees!”", "away", "They stop and run the other way. Then you get Drew."),
        c("Stand in the way and hold up my hands", "away", "“There’s a nest,” you say. They walk around. Drew marks the bush."),
        c("Get Drew first", "stungkid", "When you come back, one of them is crying.")
      ]),
      stungkid: end("Drew puts ice on the sting and calls the boy’s mom. Next time, you can shout first and then get Drew.")
    },
    /* ── Rights and coworkers ── */
    "skill-rights-break": {
      "start.0": [or("notnow", "“Not now,” says Drew. “We’re behind.”")],
      notnow: n("You’re hungry, and it’s been more than six hours.", [
        c("Say “It’s the rule. I need my 30 minutes now”", "asked", "Drew stops. “You’re right. Go. I’ll cover you.”"),
        c("Write down the time I asked", "coach", "You write “2:10, asked for my break.” You show your job coach."),
        c("Wait", "fix", "You get very hungry and tired.")
      ])
    },
    "skill-rights-paystub": {
      "check.0": [or("nextmonth", "“You’re right,” says Pat. “We’ll put it on next month’s check.”")],
      nextmonth: n("That’s four hours of pay. You need it for food this week.", [
        c("Say “I need it now. Can you pay it this week?”", "fixed", "Pat makes a phone call. “Friday. Is that okay?”"),
        c("Ask for it in writing", "explained", "Pat writes: “4 hours owed.” You keep the paper."),
        c("Say okay, and ask my job coach", "coach", "“They should pay you sooner,” says your coach. You call together.")
      ])
    },
    "skill-rights-accommodation": {
      "start.0": [or("nophones", "“Headphones aren’t allowed here,” says Pat. “I’m sorry.”")],
      nophones: n("It’s still too loud to think.", [
        c("Ask “What else could we try?”", "ask", "“Hmm. A desk by the window? Write down what would help,” says Pat."),
        c(
          "Say “It’s for my disability. Can you ask someone?”",
          "ask",
          "“Oh. That’s different. Yes,” says Pat. “Please write it down for me.”"
        ),
        c("Say “Never mind”", "nothing", "You go back to your desk. Pat says, “You can always tell me what you need.”")
      ])
    },
    "skill-rights-unfair": {
      "start.0": [or("shrug", "“He jokes with everyone,” says Drew. “Don’t take it so hard.”")],
      shrug: n("It didn’t feel like a joke.", [
        c("Say “It’s about how I talk. That’s not okay”", "tell", "Drew puts down his phone. “You’re right. Tell me everything.”"),
        c("Ask who else I can talk to", "coach", "“The office upstairs,” says Drew. Your job coach goes with you."),
        c("Write it down for next time", "notes", "You write the days and what was said.")
      ])
    },
    "skill-co-smalltalk": {
      "start.0": [or("sadlee", "Lee’s smile goes away. “My dog died on Saturday.”")],
      sadlee: n("You didn’t know. This isn’t small talk anymore.", [
        c("Say “I’m so sorry”", "sadend", "“Thanks,” says Lee. “He was a good dog.”"),
        c("Ask “What was his name?”", "sadend", "“Bear,” says Lee, and shows you a picture."),
        c("Talk about my movie", "sadquiet", "Lee nods, but isn’t listening.")
      ]),
      sadend: end("You didn’t have to fix it. You were kind for one minute, and Lee will remember that."),
      sadquiet: end("At lunch, you say, “I’m sorry about your dog.” It’s not too late. Lee says, “Thank you.”", { time: "At lunch" })
    },
    "skill-co-lunch": {
      "start.0": [or("private", "Riley says, “Sorry, we’re talking about something private.”")],
      private: n("That stings a little.", [
        c("Say “No problem” and sit at the next table", "another", "Your sandwich is good. Ten minutes later, Lee waves you over."),
        c("Ask “Maybe tomorrow?”", "tomorrow", "“Yes! Tomorrow,” says Lee."),
        c("Think they’re talking about me", "worry", "Your sandwich tastes like nothing.")
      ]),
      tomorrow: end("The next day, there’s an empty chair, and Lee pats it. “We saved it for you.”", { time: "The next day" }),
      worry: end("That afternoon, Lee says, “Riley’s mom is sick. That’s what it was.” It wasn’t about you at all.")
    },
    "skill-co-microwave": {
      "start.0": [or("forgot", "You wait. The microwave beeps. Riley has gone back to work and forgotten the food.")],
      forgot: n("Your lunch break is 30 minutes. Ten are gone.", [
        c("Put Riley’s food on the counter with a napkin on it", "wait", "You heat your soup."),
        c("Go and tell Riley", "wait", "“Oh! Thanks!” says Riley, and runs to get it. It’s your turn."),
        c("Eat my soup cold", "cold", "Cold soup. Not great.")
      ]),
      cold: end("Riley says, “You could have just moved it!” Now you know that it’s okay here.")
    },
    "skill-co-feedback": {
      "fixed.0": [or("toomuch", "Drew tells you six things. You can’t remember them all.")],
      toomuch: n("Six new things in one minute.", [
        c("Ask “Which one is the most important?”", "torn", "“The top shelf,” says Drew. “The rest can wait.”"),
        c("Ask him to write them down", "torn", "Drew writes a list and tapes it to your cart."),
        c("Nod", "torn", "You remember one of them. It’s a start.")
      ])
    },
    /* ── Emergencies ── */
    "skill-call-911": {
      "start.0": [or("nowords", "“911, what is your emergency?” Your mouth is dry. No words come out.")],
      nowords: n("“Hello? Are you there?” says the voice.", [
        c("Say one word: “Help”", "address", "“Okay. I’m here. What is the address of your emergency?”"),
        c(
          "Stay on the line and tap the phone",
          "address",
          "“I hear you. I’m sending someone to where your phone is. Can you tell me the address?”"
        ),
        c("Hang up and send a text to 911", "textit", "You type: “My roommate fell. Not waking up. 12 Oak Street.”")
      ]),
      textit: end("“We got your text. Help is on the way.” Texting 911 works in many places. Find out if it works in yours.")
    },
    "skill-fire-alarm": {
      "exit.0": [or("smoke", "You open the door to the stairs. There’s smoke.")],
      smoke: n("You can’t go that way.", [
        c("Close the door and use the other stairs", "stairs", "The hall at the back is clear. You walk out with Pat."),
        c("Go back, close the office door and call 911", "rescue", "You tell them the floor and the room."),
        c("Hold my breath and run through", "stairs", "Pat grabs your sleeve. “No! This way!” You take the other stairs.")
      ]),
      rescue: end("You wait at the window, with a coat along the bottom of the door. Firefighters come and walk you out.")
    },
    "skill-storm": {
      "inside.0": [or("deadflash", "The flashlight is dead. Then the lights go out.")],
      deadflash: n("It’s dark, and the thunder is loud.", [
        c("Use the light on my phone", "ready", "You keep it low so that it lasts."),
        c("Sit with Jordan in the hall", "ready", "No windows here. Jordan has a small lamp."),
        c("Go out to buy batteries", "tree", "You get as far as the door. Lightning hits close by. You stay in.")
      ])
    },
    /* ── Health ── */
    "skill-telehealth": {
      "start.0": [or("frozen", "The picture freezes. The doctor’s mouth is open.")],
      frozen: n("You can’t hear her, and she can’t hear you.", [
        c("Hang up and join again", "ready", "There she is. “Hello again! How have you been feeling?”"),
        c("Call the clinic on the phone", "ready", "“Let’s talk on the phone, then,” says the doctor."),
        c("Wait", "ready", "Five minutes go by. Then your phone rings. It’s the doctor.")
      ])
    },
    "skill-refill": {
      "call.0": [or("dayoff", "“Your doctor’s office is closed until Monday,” says the pharmacy.")],
      dayoff: n("You have three pills. Monday is four days away.", [
        c("Ask “What can I do for the day in between?”", "request", "“We can give you three more to hold you over,” they say."),
        c("Call the doctor’s night line", "doctor", "A nurse sends it in ten minutes later."),
        c("Take half a pill each day", "halfpill", "You think about it. Then you call to ask.")
      ]),
      halfpill: end("“Please don’t cut them,” says the pharmacist. “We’ll give you enough until Monday.” Asking first was right.")
    },
    "skill-dentist": {
      "start.0": [or("notsee", "The dentist is looking at the screen. She doesn’t see your hand.")],
      notsee: n("It still hurts.", [
        c("Make a loud sound", "sound", "She stops at once. “I’m so sorry. What is it?”"),
        c("Tap her arm", "hand", "She stops and asks what’s wrong."),
        c("Hold on until she looks", "fix", "It keeps hurting.")
      ])
    },
    "skill-show-pain": {
      "start.0": [or("wrongspot", "“Your back?” says the nurse. No, that’s not it.")],
      wrongspot: n("She wrote down the wrong place.", [
        c("Shake my head and point again", "point", "“Oh! Your stomach. Thank you,” she says."),
        c("Say “No. Here”", "point", "“Got it. Stomach,” says the nurse."),
        c("Let it go", "fix", "She starts to ask about your back.")
      ])
    },
    "skill-eye-visit": {
      "puff.0": [or("noride", "“You’ll need a ride home,” says Priya. You came on the bus by yourself.")],
      noride: n("The drops would make it hard to read the bus signs.", [
        c("Call someone to pick me up", "home", "“I’ll be there in an hour,” says your sister."),
        c("Do the drops on another day", "later", "Priya finds a day when your sister can come."),
        c(
          "Say “I’ll be fine on the bus”",
          "later",
          "“I’m not happy with that,” says Priya. “Let’s pick a day when you have someone with you.”"
        )
      ])
    },
    "skill-blood-test": {
      "ready.0": [or("twice", "It pinches. “I’m sorry,” says Casey. “I missed. I need to try again.”")],
      twice: n("You were brave, and now it’s going to happen again.", [
        c("Say “Okay. The other arm, please”", "done", "This time it works. Two seconds."),
        c(
          "Ask for someone else to do it",
          "hand",
          "“Of course,” says Casey. Someone new comes. “Want my hand?” asks your support person. You take it."
        ),
        c("Say “No more today”", "notoday", "“Okay,” says Casey. “You can say that.”")
      ])
    },
    "skill-vaccine": {
      "why.0": [or("outof", "Mei looks in the fridge. “Oh. We just gave the last one.”")],
      outof: n("You were ready, and they’re out.", [
        c("Ask when there will be more", "think", "“Thursday,” says Mei. She puts your name on one."),
        c("Ask if another pharmacy has it", "think", "Mei calls. “They have it on Elm Street until six.”"),
        c("Say “Good, I didn’t want it anyway”", "think", "Mei laughs. “You can think about it until Thursday.”")
      ])
    },
    "skill-calm-plan-work": {
      "start.0": [or("doesntread", "Walt puts the card in his pocket. “Later. I need those boxes.”")],
      doesntread: n("He didn’t read it. Your hands get tighter.", [
        c("Say “Now. I need a break now”", "card", "Walt looks at you, takes out the card, and reads it. “Go. I’m sorry.”"),
        c("Put on my headphones and walk", "walk", "You go outside. You tell Walt about it after."),
        c("Go on with the boxes", "build", "It gets bigger. You drop a box.")
      ])
    },
    "skill-calm-plan-people": {
      "start.0": [or("both", "Pat steps back. But Jamie steps closer. “What’s wrong? What’s wrong?”")],
      both: n("One of them heard you. One didn’t.", [
        c("Hold up my card to Jamie", "read", "Jamie reads it out loud. “Give space. Don’t touch.”"),
        c("Say “You, too, Jamie. Please”", "space", "“Oh!” says Jamie, and sits down on the other side of the room."),
        c("Go to the hall", "away", "Jamie follows you, still talking.")
      ])
    },
    /* ── Friends, dating and family ── */
    "skill-new-friend": {
      "start.0": [or("nocoffee", "“I don’t like coffee,” says Lee.")],
      nocoffee: n("Is that a no? You can’t tell.", [
        c("Ask “What do you like?”", "invite", "“Tea! And cake,” says Lee. You go to the café together."),
        c("Say “That’s okay. See you next week”", "invite", "The next week, Lee asks you: “Tea?”"),
        c("Think Lee doesn’t like me", "invite", "You feel sad. The next week, Lee says, “I meant I like tea!”")
      ])
    },
    "skill-ask-out": {
      "start.0": [or("maybe", "Dana looks surprised. “Can I think about it?”")],
      maybe: n("You don’t know what the answer will be. Waiting is hard.", [
        c("Say “Sure. Take your time”", "daysays", "Two days later, Dana says, “I’d love to see a movie.”", {
          or: [or("asked", "Two days later, Dana says, “I thought about it. No, but thank you.”")]
        }),
        c("Ask again tonight", "asked", "“If I have to answer now, it’s no,” says Dana."),
        c("Say “Never mind!” and leave", "normal", "The next day, you both say hi like always.")
      ]),
      daysays: end("Saturday at seven. You gave Dana time, so her yes was a real yes.")
    },
    "skill-first-date": {
      "public.0": [or("notthem", "You get to the café. The person who waves at you doesn’t look like the pictures at all.")],
      notthem: n("“I used an old photo,” they say. You feel strange about it.", [
        c("Say “I don’t feel good about this. I’m going home”", "home", "They look down. “Okay. I’m sorry.”"),
        c(
          "Text my friend, and stay for one drink",
          "meet",
          "Your friend writes, “I’m close by if you need me.” You sit down near the door."
        ),
        c("Ask “Why didn’t you tell me?”", "meet", "“I was scared you wouldn’t come,” they say. You think about it, and you sit down.")
      ])
    },
    "skill-friend-upset": {
      "start.0": [or("notready", "“I don’t want to talk about it,” says Riley, and walks away.")],
      notready: n("You said sorry, and Riley is still hurt.", [
        c("Give Riley some time", "space", "Two days later, Riley calls. “Okay. I’m ready.”"),
        c("Send one message: “I’m sorry. I’m here when you want to talk”", "listen", "That night, Riley calls. “I waited for an hour.”"),
        c("Follow Riley and explain", "listen", "“I said not now!” You stop. Later, Riley says, “I waited for an hour.”")
      ])
    },
    "skill-ask-kiss": {
      "hand.0": [or("nokiss", "Sofia says, “Not tonight. But I like holding your hand.”")],
      nokiss: n("It’s a no to the kiss. It’s not a no to you.", [
        c("Say “Okay. I like it, too”", "kind", "She squeezes your hand. “See you on Friday?”"),
        c("Say “Good night” and go home", "night", "Sofia waves from the door."),
        c("Ask “Why not?”", "push", "Sofia lets go of your hand.")
      ])
    },
    "skill-change-mind": {
      "start.0": [or("butyou", "“But you said yes,” says Andre. His arm is still there.")],
      butyou: n("You said stop, and he hasn’t stopped.", [
        c("Stand up and say “I said stop”", "stops", "Andre puts his hands up. “You’re right. I’m sorry.”"),
        c("Say “I want you to go home”", "home", "Andre gets his coat. You lock the door."),
        c("Call someone I trust", "home", "“Put me on speaker,” says your sister. “Andre? Time to go.” He goes.")
      ])
    },
    "skill-hear-no": {
      "okay.2": [or("needtime", "Lee thinks. “Not right now. Maybe later.”")],
      needtime: n("Two noes in one day.", [
        c("Say “Okay” and give Lee space", "self", "You go home and put on your favorite song."),
        c("Call a friend", "friend", "“That took guts. Want to get pizza?”")
      ])
    },
    "skill-dating-app": {
      "start.0": [or("nocafe", "Sky writes, “No. My house or nothing.”")],
      nocafe: n("Someone who likes you would want you to feel safe.", [
        c("Write “Then no” and stop", "no", "You close the app. That was easy to answer."),
        c("Show Taylor", "taylor", "“That’s a big red flag,” says Taylor."),
        c("Say okay, so I don’t lose Sky", "stop", "You put on your shoes. Your stomach feels tight.")
      ])
    },
    "skill-jealous": {
      "alone.0": [or("defend", "“So I can’t talk to anyone now?” says Nia.")],
      defend: n("That isn’t what you said. She sounds hurt.", [
        c("Say “You can. I only want to tell you how I felt”", "talk", "Nia takes a breath. “Okay. Tell me again.”"),
        c("Say “Let’s talk tomorrow”", "calm", "You both need some time."),
        c("Say “Yes! No more Sam!”", "rule", "Nia frowns. “You don’t get to pick my friends.”")
      ])
    },
    "skill-break-up": {
      "tell.0": [or("relief", "Jordan is quiet. Then Jordan says, “I’ve been thinking the same thing.”")],
      relief: n("You didn’t expect that. You feel sad and light at the same time.", [
        c("Say “I still want to be your friend”", "kind", "“Me too. Not right away, but yes,” says Jordan."),
        c("Hug, if we both want to", "kind", "“Can I have a hug?” asks Jordan. You nod."),
        c("Say “Then let’s try again!”", "back", "Jordan smiles. But you still don’t want to date.")
      ])
    },
    "skill-broken-up": {
      "start.0": [or("nomorgan", "Morgan doesn’t pick up.")],
      nomorgan: n("The room is very quiet.", [
        c("Call someone else on my list", "sit", "Your sister comes over with ice cream. You don’t talk about it much."),
        c("Leave Morgan a message", "morgan", "An hour later, there’s a knock. “I came as soon as I heard.”"),
        c("Put on my sad songs", "cry", "You cry for a long time. Then you’re tired.")
      ])
    },
    "skill-good-partner": {
      "tell.0": [or("alsorobin", "Robin is quiet. “That happened to me once, too.”")],
      alsorobin: n("You never knew that about Robin.", [
        c("Ask “What did you do?”", "scared", "“I called a free phone line. They were kind,” says Robin."),
        c("Say “I don’t know what to do”", "small", "“You don’t have to know today,” says Robin. “What do you want?”")
      ])
    },
    "skill-family-no": {
      "sad.0": [or("hangup", "“You always say that,” says Rosa. She hangs up.")],
      hangup: n("You didn’t do anything wrong. It still hurts.", [
        c("Wait a day and call her", "next", "“I was in a bad mood,” says Rosa. “Next week. Bring your friend!”"),
        c("Go and see my friends, like I planned", "firm", "On Monday, she calls you. “How was your Sunday?”"),
        c("Cancel my plans and go to Rosa", "wentrosa", "Rosa is happy. You think about your friends all through dinner.")
      ]),
      wentrosa: end("The rice was good, and you missed your friends. Next time, you can say no and still love her.")
    },
    "skill-long-visit": {
      "friday.0": [or("pushes", "“Come on. I’m your brother,” says Jordan.")],
      pushes: n("You love him, and you still need Friday.", [
        c("Say “Yes, and I still need Friday”", "done", "Jordan sighs. “All right. Friday.”"),
        c("Help him look up a bus", "done", "There’s one at noon. You pack sandwiches together."),
        c("Give in", "deal", "“Okay, Sunday. But quiet after 8,” you say. “Deal.”")
      ])
    },
    "skill-aging-parent": {
      "tell.0": [or("mad", "“I don’t need help!” she says. “I’m the mother here.”")],
      mad: n("She sounds mad. Maybe she’s scared.", [
        c("Say “I know. You taught me to cook”", "help", "Her face gets softer. “I did, didn’t I?” She squeezes your hand."),
        c(
          "Say “Can we get a stove that turns itself off?”",
          "doctor",
          "“They make those?” she asks. You write it down for the doctor, too."
        ),
        c("Go outside and call my sister", "sister", "“That’s the third time this month,” she says.")
      ])
    },
    "skill-takes-over": {
      "talk.0": [or("sigh", "Priya sighs. “I just want to help you!”")],
      sigh: n("She does mean well.", [
        c("Say “I know. Waiting is how you can help”", "wait", "Priya counts to five. You both laugh."),
        c("Say “Help me when I ask”", "ask", "Priya says, “Okay. You tell me when.”"),
        c("Say “Forget it”", "plan", "On the bus, you practice the words for next time.")
      ])
    },
    "skill-holiday": {
      "start.2": [or("roomtaken", "The back room is full of coats, and two kids are playing in there.")],
      roomtaken: n("Your quiet place isn’t quiet.", [
        c("Ask Taylor to clear it for me", "room", "“Out, you two!” says Taylor. It’s dark and quiet now."),
        c("Sit in the car with my music", "room", "Taylor gives you the keys. It’s cold, and it’s perfect."),
        c("Ask to go home now", "home", "Taylor gets the coats. No one is mad.")
      ])
    },
    "skill-more-say": {
      "worry.0": [or("stillno", "She reads the plan. “It’s good. But no,” she says.")],
      stillno: n("You did everything she asked for.", [
        c("Ask Dana to help us talk", "dana", "Dana says, “Let’s hear from both of you.”"),
        c("Ask “What would make it a yes?”", "try", "She thinks. “If I walk ten steps behind you the first time.”"),
        c("Go by myself anyway", "went", "You take your phone, your map and your card. You go.")
      ]),
      went: end("You buy milk and come home. She was scared the whole time. You talk about it with Dana, all three of you.", {
        time: "An hour later",
        at: "home",
        with: ["Lena"]
      })
    },
    "skill-meet-roommate": {
      "sleep.0": [or("nohead", "“I don’t like headphones,” says Omar. “They hurt my ears.”")],
      nohead: n("You go to bed at 9. He likes loud games until midnight.", [
        c("Ask if he could play in the other room", "deal", "“With the door closed? Sure,” says Omar."),
        c("Say “I need a quiet home”", "quiet", "“Then I’m not your guy,” says Omar. You shake hands."),
        c("Say “I’ll get used to it”", "think", "At home, you think about it. Every night until midnight?")
      ])
    },
    "skill-new-rules": {
      "why.0": [or("noanswer", "“A rule is a rule,” says Pat.")],
      noanswer: n("That isn’t a reason.", [
        c("Ask for a house meeting", "meeting", "Pat says, “Tuesday after dinner.”"),
        c("Ask “Who can change it?”", "meeting", "“All of us, at a meeting,” says Pat. “Tuesday.”"),
        c("Read my rights paper", "snack", "It says you can get food at any time. You show Pat. “Oh,” says Pat.")
      ])
    },
    /* ── Bullying and safety ── */
    "skill-bully-work": {
      "drew.0": [or("slow", "On Friday, nothing has changed. Drew says, “I haven’t had time.”")],
      slow: n(
        "They did it again today.",
        [
          c("Say “It has to stop today”", "next", "Drew stands up. “You’re right.” He goes to talk to them right now."),
          c("Go to Drew’s boss with my coach", "coach", "Your coach goes with you to the office."),
          c("Ask to work away from them until it’s fixed", "spot", "Drew moves them, not you.")
        ],
        { time: "On Friday" }
      )
    },
    "skill-bully-not-believed": {
      "dana.0": [or("away", "“I want to help you do this,” says Dana. “But I’m only here until noon.”")],
      away: n("It’s 11:30.", [
        c("Start the report now", "both", "You tell it, and Dana writes it down. You finish at five to twelve."),
        c("Ask who can help after noon", "both", "Dana walks you to someone she trusts and stays until you’re ready."),
        c("Call my family, too", "family", "They call the program that same day.")
      ])
    },
    "skill-bully-online": {
      "saved.0": [or("newname", "It’s quiet for a day. Then a new name writes the same words.")],
      newname: n("Blocking didn’t stop it. It’s not your fault.", [
        c("Tell the program staff", "staff", "The staff know this person. They will talk with them."),
        c("Show someone I trust", "jordan", "They read all of them with you."),
        c("Let only friends write to me", "blocked", "You change one setting. Now it’s quiet.")
      ])
    },
    "skill-bully-bus": {
      "driver.0": [or("nohelp", "“Just sit down, okay?” says the driver. He looks tired.")],
      nohelp: n("He didn’t help. That isn’t right.", [
        c("Stay up front and call someone I trust", "people", "They stay on the phone and meet you at your stop."),
        c("Sit with Walt", "walt", "Walt moves his bag so you can sit."),
        c(
          "Write down the bus number and the time",
          "people",
          "You get off by the busy store. Later, you call the bus company with a staff person."
        )
      ])
    },
    "skill-staff-mean": {
      "rosa.1": [or("sameperson", "Rosa looks at the schedule. “It says the same person tonight. That can’t happen.”")],
      sameperson: n("You don’t want to be alone with that person.", [
        c("Say “I’m not safe with them”", "stay", "“You won’t be. I’m staying,” says Rosa. She makes the call right there."),
        c("Ask to sleep somewhere else tonight", "tonight", "Rosa calls the manager. Someone else will come, and Rosa waits until they do.")
      ])
    },
    /* ── Police and first responders ── */
    "skill-officer-question": {
      "still.0": [or("notclear", "“What do you mean, you don’t know?” says the officer. He sounds annoyed.")],
      notclear: n("You told the truth. Your hands start to move by themselves.", [
        c(
          "Say “I have a disability. My hands move when I’m nervous”",
          "card",
          "The officer steps back. “Okay. Thanks for telling me. Do you have a card?”"
        ),
        c("Say it again, slowly: “I did not see it”", "done", "“Okay. Thanks. Have a good day.”"),
        c("Ask “Am I free to go?”", "free", "The officer says, “Yes. Have a good day.”")
      ])
    },
    "skill-lost-officer": {
      "card.0": [or("nopickup", "It rings and rings. Your support person doesn’t pick up.")],
      nopickup: n("“Is there anyone else?” asks the officer.", [
        c("Point to the second number on my card", "ride", "Your sister picks up on the first ring."),
        c("Ask the officer to look up my address", "ride", "“That’s only six blocks from here,” says the officer."),
        c("Ask to sit down and try again", "sit", "You sit on the bench. The officer stays close.")
      ])
    },
    "skill-saw-crash": {
      "officer.0": [or("different", "“That’s not what the other driver said,” says the officer.")],
      different: n("You know what you saw.", [
        c("Say “This is what I saw”", "told", "The officer writes it down, just as you said it."),
        c("Say “I’m sure about the red car. I’m not sure about the light”", "told", "“That’s very helpful,” says the officer."),
        c("Change my answer", "told", "“Tell me what you saw, not what you think I want,” says the officer. You tell the truth.")
      ])
    },
    "skill-helper-home": {
      "badge.0": [or("many", "You open the door. There are four people in big coats, and a radio is buzzing.")],
      many: n("It’s too many people and too much noise.", [
        c("Hold up my hand: one person, please", "talk", "Mei nods. The others go down the steps. She turns off the radio."),
        c("Put on my headphones and show my card", "talk", "Mei reads it and talks more softly."),
        c("Close the door and call someone", "call", "They stay on the phone with you.")
      ])
    },
    /* ── More job tracks ── */
    "skill-lib-shelve": {
      "ask.0": [or("computer", "You scan it. The computer says, “Not found.”")],
      computer: n("The book isn’t in the system at all.", [
        c("Tell Jordan", "learn", "“An old one! Let’s add it together,” says Jordan."),
        c("Try typing the title", "learn", "There it is! The sticker was wrong, and you fixed it."),
        c("Put it on the “not sure” shelf", "fine", "Jordan looks at it after lunch.")
      ])
    },
    "skill-lib-loud": {
      "start.0": [or("cant", "“I can’t hang up. It’s the hospital,” says Alex. There are tears in his eyes.")],
      cant: n("Now you see why he’s loud.", [
        c("Walk him to the phone room", "done", "You hold the door. He says “thank you” without a sound."),
        c("Bring him a chair and get Jordan", "jordan", "Jordan stays close to Alex and asks the others to wait."),
        c("Say “The rule is quiet voices”", "room", "He gets up. You show him the phone room.")
      ])
    },
    "skill-lib-story": {
      "rows.0": [or("nograndma", "Nobody says, “She’s mine.”")],
      nograndma: n("A little girl is crying, and nobody comes.", [
        c("Stay close and wave to Priya", "grown", "Priya asks her name and calls it out. Her dad runs in from the hall."),
        c("Sit on the floor next to her", "grown", "“I’m waiting for your dad, too,” you say. He comes around the corner."),
        c("Pick her up", "grown", "Priya says softly, “Let’s not pick up kids we don’t know.” Her dad comes.")
      ])
    },
    "skill-laun-pocket": {
      "envelope.0": [or("notomar", "“That’s not mine,” says Omar. “I don’t carry cash.”")],
      notomar: n("It was in the pocket of tag 18. Whose is it?", [
        c("Take it to Rosa", "boss", "“It’s his son’s jacket!” says Rosa. She calls Omar’s house."),
        c("Ask “Did someone else wear it?”", "omar", "“Oh! My son did. He’s been looking for that!” Omar laughs."),
        c("Keep it, then", "learn", "“Not yet,” says Rosa. “We hold it for 30 days and write it down.”")
      ])
    },
    "skill-laun-machine": {
      "start.0": [or("wontstop", "You press it. Bang, bang, bang. It doesn’t stop!")],
      wontstop: n("The machine is moving toward the wall.", [
        c("Stand back and call Rosa", "rosa", "Rosa runs over and pulls the big switch on the wall. It stops."),
        c("Ask people to move away from it", "rosa", "A mother picks up her little boy. Rosa turns off the power."),
        c("Hold it with my hands", "rosa", "“Hands off!” calls Rosa. She pulls the big switch.")
      ])
    },
    "skill-gard-water": {
      "list.0": [or("nohose", "You turn the tap. Nothing comes out.")],
      nohose: n("The ferns look thirsty.", [
        c("Follow the hose to look for a bend", "ferns", "It was under a cart. Whoosh!"),
        c("Tell Ray", "ferns", "“They’re fixing the pipe,” says Ray. He fills two cans from the rain barrel."),
        c("Skip the ferns", "ray", "Ray finds them dry. “Next time, tell me.”")
      ])
    },
    "skill-gard-load": {
      "cart.0": [or("nofit", "The bags don’t fit in Drew’s small car.")],
      nofit: n("Two bags are in, and two are on the ground.", [
        c("Ask Ray if we deliver", "safe", "“For $5, tomorrow,” says Ray. Drew likes that."),
        c("Ask Drew if two can wait here", "safe", "“I’ll come back after lunch,” says Drew. You write his name on them."),
        c("Push harder", "rest", "A bag breaks. Soil everywhere! You both laugh, and you get the broom.")
      ])
    },
    "skill-gard-ask": {
      "tag.0": [or("wants", "“But I love it,” says Lena. “I’ll take it anyway.”")],
      wants: n("It may not grow in her yard.", [
        c("Say “It might not grow, but it’s up to you”", "show", "“Thank you for telling me. I’ll put it by the window,” says Lena."),
        c("Show her one that looks like it and likes shade", "ferns", "“Oh, even prettier!” says Lena."),
        c("Say “You can’t buy that one”", "ray", "Lena looks confused. Ray comes over. “It needs four hours of sun. But it’s your garden!”")
      ])
    },
    "skill-hosp-tray": {
      "back.0": [or("wrongname", "“George,” says the man. The card says Walt.")],
      wrongname: n("The name doesn’t match.", [
        c("Stop and ask the nurse", "nurse", "“They changed beds this morning,” says the nurse. “Walt is by the window.”"),
        c("Look at his wristband", "name", "It says Walt! “I like to be called George today,” he says and winks."),
        c("Give it to him anyway", "check", "You put it down. You’re not sure it’s right.")
      ])
    },
    "skill-hosp-sad": {
      "kind.0": [or("alonewish", "Rosa shakes her head. “Please just go.”")],
      alonewish: n("She wants to be alone. It isn’t about you.", [
        c("Say “Okay” softly, and tell the nurse", "nurse", "The nurse says, “I’m glad you told me.”"),
        c("Leave the water where she can reach it", "soup", "You close the door softly. Later, the cup is empty."),
        c("Stay anyway", "nurse", "She turns to the wall. You go and tell the nurse.")
      ])
    },
    "skill-recy-gear": {
      "start.0": [or("nosize", "Kwame looks in the box. “Only extra large today.”")],
      nosize: n("Your fingers swim in them. Big gloves can get caught.", [
        c("Say “These aren’t safe for me”", "swap", "“You’re right,” says Kwame. “Stack boxes until I get your size.”"),
        c("Ask if someone else has my size", "new", "Andre has a spare pair. They fit."),
        c("Wear them anyway", "none", "A finger gets stuck in the belt cover. Kwame stops you.")
      ])
    },
    "skill-recy-stop": {
      "start.0": [or("mistake", "The belt stops. Andre looks at you. “I was only fixing my sleeve!”")],
      mistake: n("Everyone is looking. You stopped the line, and he was fine.", [
        c("Say “I thought you were stuck”", "okay", "“If I had been, you’d have saved my arm,” says Andre."),
        c("Say sorry to Kwame", "practice", "“Never say sorry for that button,” says Kwame. “Want to practice with it?”"),
        c("Feel bad and say nothing", "okay", "Kwame comes over. “Good stop. Every time. I mean it.”")
      ])
    },
    "skill-recy-needle": {
      "stop.0": [or("two", "Kwame picks it up. Then you see another one.")],
      two: n("There’s a second needle under a box.", [
        c("Point and say “There’s one more”", "kwame", "“Great eye,” says Kwame."),
        c("Ask to stop the line for a full check", "warn", "Everyone steps back. They find a whole bag of them."),
        c("Move the box to see", "kwame", "“Don’t! Let me,” says Kwame.")
      ])
    },
    "skill-more-hours": {
      "talk.0": [or("weekends", "Walt says, “I do have hours. But they’re all on Sundays.”")],
      weekends: n("Sunday is the day you see your family.", [
        c("Ask for one Sunday a month", "yes", "“That works,” says Walt. “And I’ll look for a weekday.”"),
        c("Say “No, thank you. Please tell me if something else opens”", "maybe", "“I will,” says Walt. He writes it down."),
        c("Say yes to every Sunday", "allsundays", "You miss dinner the first week. And the second.")
      ]),
      allsundays: end("After a month, you ask Walt to change it. You can say yes and then find out that it doesn’t work.", {
        time: "A month later"
      })
    },
    "skill-ask-raise": {
      "list.0": [or("noraise", "“You’ve earned it,” says Pat. “But I can’t. Nobody gets one this year.”")],
      noraise: n("It’s a no, and it isn’t about you.", [
        c("Ask for something else, like a day off", "half", "“That I can do,” says Pat. “One more paid day.”"),
        c("Ask when I can ask again", "review", "“March,” says Pat. You put it in your calendar."),
        c("Say “Then I’ll look for a new job”", "review", "Pat nods. “I’d understand. But ask me again in March.”")
      ])
    },
    "skill-new-task": {
      "learn.0": [or("burned", "The first burger is black. Smoke goes up.")],
      burned: n("Your first try is burned.", [
        c("Laugh and try again", "slow", "“My first ten were like that,” says Morgan. “One burger at a time.”"),
        c("Say “I’d like to watch for a while”", "watch", "You watch for a day. You make a list of steps."),
        c("Say “I’m going back to the dishes”", "no", "“Okay! You’re the best at it,” says Morgan.")
      ])
    },
    "skill-give-notice": {
      "tell.0": [or("stay", "Pat says, “What if I pay you a dollar more? Please stay.”")],
      stay: n("You like Pat. You also want the new job.", [
        c("Say “Thank you, but I’ve decided”", "reference", "“They’re lucky,” says Pat. “I’ll say good things about you.”"),
        c("Ask for one day to think", "thinkstay", "You make a list with your job coach that night."),
        c("Say yes, because Pat looks sad", "thinkstay", "At home, your stomach feels tight. You call your job coach.")
      ]),
      thinkstay: end("Two lists: stay and go. The “go” list is longer. You call Pat in the morning and tell the truth kindly.")
    },
    "skill-start-over": {
      "one.0": [or("notus", "“Thank you for coming in,” says the library a week later. “We picked someone else.”")],
      notus: n(
        "You had a good talk with them. It hurts.",
        [
          c(
            "Ask what I could do better next time",
            "fit",
            "“You were great. The other person had worked in a library,” they say. Robin has an idea about that."
          ),
          c("Tell Robin how I feel", "feel", "Robin says, “This part is hard for everyone.”"),
          c("Take the rest of the day off", "break", "Robin says, “A break is okay. How about Monday?”")
        ],
        { time: "A week later" }
      )
    },
    /* ── Bank, thrift store, train and rides ── */
    "skill-bank-open": {
      "kinds.0": [or("minimum", "“You need $25 to start,” says Omar. You have $10.")],
      minimum: n("You’re $15 short.", [
        c("Ask if there’s one that needs less", "card", "“There’s one that starts at $5,” says Omar."),
        c("Come back on payday", "later", "Omar gives you a paper to take home and keeps your form."),
        c("Borrow $15 from the man in line", "later", "“Please don’t borrow from people you don’t know,” says Omar. “Come back on Friday.”")
      ])
    },
    "skill-bank-cash": {
      "count.0": [or("fifty", "You count together. It’s $50. You were wrong.")],
      fifty: n("You were so sure that it was $60.", [
        c("Say “I’m sorry. I counted wrong”", "done", "“Better to ask,” says Lena. She gives you a receipt for $50."),
        c("Ask her to count one more time", "balance", "$50 again. Lena doesn’t mind. She writes it down for you."),
        c(
          "Say “You took my ten dollars!”",
          "leave",
          "Lena calls her boss, and they look at the camera. On the bus, you find $10 in your coat."
        )
      ])
    },
    "skill-bank-fee": {
      "ask.0": [or("nofeeoff", "“I’m sorry,” says Omar. “I took one off for you in June.”")],
      nofeeoff: n("So the $35 is gone.", [
        c("Ask how to stop it from happening again", "no", "Omar changes your card. Now it stops when the money is gone."),
        c("Ask for a message when I’m low", "alert", "Omar turns on a message for when you have less than $25."),
        c("Ask for a different account", "no", "“This one never has that fee,” says Omar. He helps you change.")
      ])
    },
    "skill-bank-lost": {
      "call.0": [or("nocash", "“It’ll take ten days,” she says. You have $4 in your pocket.")],
      nocash: n("Ten days without a card is a long time.", [
        c("Ask how I can get cash until then", "pick", "“Come to the bank with your ID,” she says."),
        c("Ask if it can come faster", "mail", "“Two days, for free, since you called right away,” she says."),
        c("Say okay, and worry about it later", "pick", "At dinner, you tell Taylor. You go to the bank together in the morning.")
      ])
    },
    "skill-thrift-damage": {
      "plug.0": [or("flicker", "The cord is fine. But the light goes on, off, on, off.")],
      flicker: n("It works. Sort of.", [
        c("Try a new bulb", "good", "Andre finds one. Now it shines, bright and steady."),
        c("Ask if it can cost less", "good", "“Three dollars,” says Andre. “And here’s a new bulb.”"),
        c("Leave it", "tell", "You tell Andre. He takes it off the shelf to look at it.")
      ])
    },
    "skill-thrift-room": {
      "free.0": [or("noone", "“I can’t leave the desk,” says your support person’s message. “I’m stuck outside, parking.”")],
      noone: n("Your arms are in the shirt, and the buttons are in the back.", [
        c("Wait. I’m not in a hurry", "help", "Five minutes later: “I’m here!” They come in when you say it’s okay."),
        c("Take it off and pick another one", "zip", "Mei finds one with a zipper."),
        c("Ask Mei to help through the curtain", "zip", "“I’m not allowed to,” says Mei. “But I have one with a zipper!”")
      ])
    },
    "skill-thrift-give": {
      "clean.0": [or("toofull", "“I’m sorry. We’re full until Monday,” says Omar.")],
      toofull: n("You carried that bag all the way here.", [
        c("Ask if I can leave my name on it", "receipt", "“Okay, just this one,” says Omar. He writes down what you gave."),
        c("Ask who else takes clothes", "done", "“The church on Pine Street,” says Omar. They’re very happy to have them."),
        c("Leave it outside the door", "rained", "It rains all night.")
      ]),
      rained: end("On Monday, Omar has to throw them out. You had good clothes to give. Next time, call first.", { time: "On Monday" })
    },
    "skill-train-ticket": {
      "window.0": [or("oldcard", "Kwame looks at it. “This ran out in May.”")],
      oldcard: n("So today it’s full price: $12. You have $10.", [
        c("Ask if there’s another way", "half", "“Do you have the letter? Yes? That works, too,” says Kwame."),
        c("Buy one way, and get money in Lakeview", "round", "Your friend in Lakeview gives you $2 for the way back."),
        c("Ask how to get a new card", "card", "Kwame gives you the form. “It’s free.”")
      ])
    },
    "skill-train-platform": {
      "ask.0": [or("packed", "It says Lakeview. But it’s so full that people are standing by the doors.")],
      packed: n("You don’t like to be that close to people.", [
        c("Walk to the last car", "right", "There are six empty seats. Everyone gets on at the front."),
        c("Take the next one", "together", "The woman says, “It’s in 20 minutes, and it’s never full.” She waits with you."),
        c("Get on and hold the rail", "right", "At the next stop, half of them get off.")
      ])
    },
    "skill-train-late": {
      "start.0": [or("canceled", "Then the board changes: “CANCELED.”")],
      canceled: n("There’s no train at all.", [
        c(
          "Ask someone in a uniform",
          "corner",
          "“There’s a bus from the front door in 15 minutes. It’s free,” they say. You wait in the quiet corner."
        ),
        c("Call Jordan", "notoday", "“Go home, then! How about Saturday?” says Jordan."),
        c("Ask for my money back", "notoday", "The window gives you all of it. You call Jordan and pick Saturday.")
      ])
    },
    "skill-train-loud": {
      "wall.0": [or("quietfull", "The quiet room is locked. A sign says, “Ask for the key.”")],
      quietfull: n("Another train is coming.", [
        c("Ask Lena for the key", "quiet", "“Of course. Come with me,” says Lena."),
        c("Turn to the wall and cover my ears", "breathe", "The train goes by. It’s over in ten seconds."),
        c("Go outside until my train is here", "first", "Lena comes to get you. “Your train’s here. You can get on first.”")
      ])
    },
    "skill-ride-book": {
      "window.0": [or("wrongback", "“Yes at 11:30, no ramp,” says Pat. But you need the ramp.")],
      wrongback: n("Pat read it back, and one part is wrong.", [
        c("Say “I need the ramp both ways”", "both", "“Good thing I read it back,” says Pat. “Ramp, both ways.”"),
        c("Say “Yes” and hope", "noramp", "The next day, the van home has steps."),
        c("Ask Pat to send it to me in writing", "both", "You read the message. Then you call back and fix the ramp.")
      ]),
      noramp: end("Another van comes an hour later. Next time, you’ll stop Pat when something isn’t right.", {
        time: "The next day",
        at: "clinic",
        with: me
      })
    },
    "skill-ride-wait": {
      "door.0": [or("wrongvan", "A van stops. The driver says, “Ride for Morgan?”")],
      wrongvan: n("That’s not your name.", [
        c("Say “No. My name is on the 9:00 list”", "made", "“You’re next. Two minutes,” he says. Your van is right behind him."),
        c("Tell Morgan", "made", "“My ride! I forgot!” says Morgan, and runs. Then yours comes."),
        c("Get in anyway", "tell", "Halfway there, you see it’s the wrong way. You call the doctor to say you’ll be late.")
      ])
    },
    "skill-ride-noshow": {
      "call.0": [or("another", "Forty minutes go by. No van, and no call.")],
      another: n("It’s getting dark. The clinic closes in 20 minutes.", [
        c("Call Pat again", "wait", "“He’s one street away,” says Pat. “I’m watching him on the map.”"),
        c("Tell the person at the desk", "wait", "“I won’t lock up until you’re picked up,” she says."),
        c("Call someone I trust", "friend", "They say, “Stay inside. I’m on my way.”")
      ])
    },
    /* ── Online ── */
    "skill-password-friend": {
      "again.0": [or("sulks", "“Fine,” says Jordan, and looks at the wall.")],
      sulks: n("Jordan is upset. You still said the right thing.", [
        c("Give it a minute, then ask to play together", "together", "“…Okay,” says Jordan. You take turns."),
        c("Say “I’d say the same to anyone”", "offer", "Jordan shrugs. “I guess that’s fair.”"),
        c("Tell Jordan the password after all", "shared", "Jordan types it in and signs in.")
      ])
    },
    "skill-code-call": {
      "think.0": [or("realbank", "“We did see something,” says the bank. “Someone tried to sign in ten minutes ago.”")],
      realbank: n("So someone has your password.", [
        c("Change my password with the bank on the phone", "check", "It takes three minutes. “You’re safe now,” they say."),
        c("Ask someone I trust to sit with me while I do it", "told", "They look the other way when you type it."),
        c("Do it later", "bank", "“Please don’t wait,” says the bank. They lock the account until you’re ready.")
      ])
    },
    "skill-ai-voice": {
      "start.0": [or("notpick", "Ty doesn’t pick up. Your phone rings again. “Why did you hang up? Hurry!”")],
      notpick: n("It sounds so much like Ty.", [
        c("Hang up and call Ty’s mom", "real", "“Ty? He’s right here, eating soup,” she says."),
        c("Ask something only Ty knows", "ask", "“What do you call my dog?” The voice says, “There’s no time for that!”"),
        c("Go to the store", "store", "The cashier asks if someone called you for these.")
      ])
    },
    "skill-free-trial": {
      "remind.0": [or("hiddencancel", "You look for “Cancel.” It isn’t there.")],
      hiddencancel: n("There’s “Pause” and “Get more,” but no “Cancel.”", [
        c("Search for how to cancel it", "done", "It’s on their website, not in the app. Done."),
        c("Ask someone to look with me", "helped", "It was under three menus. You find it together."),
        c("Press “Pause”", "cancel", "A week later, $12.99 is gone. You find the real “Cancel” and stop it.")
      ])
    },
    "skill-in-game": {
      "bought.0": [or("norefund", "They write back: “Sorry. No money back for gems.”")],
      norefund: n("Four dollars and 99 cents, gone.", [
        c("Turn on “Ask before buying”", "lock", "Now your phone asks for a password before it buys anything."),
        c("Ask someone to help me write again", "refund", "You write, “It was a mistake, and I didn’t use them.” This time they say yes."),
        c("Use the gems. I paid for them", "fun", "You get a dragon. It’s a good dragon. And you turn on “Ask before buying.”")
      ])
    },
    "skill-wrong-charge": {
      "email.0": [or("stillpay", "“You signed up for a year,” says the app. “It stops in June.”")],
      stillpay: n("That’s four more months.", [
        c("Ask Dana if they can do that", "dana", "Dana reads the small print. “They can. But let’s ask them anyway.”"),
        c("Write and ask them to stop it now", "ask", "You write two polite sentences."),
        c("Use it until June", "watch", "You pick a comedy. You put a note in your calendar for June 1.")
      ])
    },
    "skill-photo-ask": {
      "start.0": [or("yesbut", "“Ha! Okay,” says Nia. “But only for our friends. Not everyone.”")],
      yesbut: n("Your page is open to everyone.", [
        c("Send it to our group chat", "other", "Everyone sends hearts. Nia, too."),
        c("Change who can see it, and then post", "other", "You pick “Friends only.” You show Nia first."),
        c("Post it like always", "posted", "A stranger writes a joke about it. Then Nia sees it.")
      ])
    },
    "skill-photo-of-me": {
      "tell.0": [or("copied", "Alex takes it down. But someone else has already shared it.")],
      copied: n("It’s on another page now.", [
        c("Report it there, too", "report", "The app says it will look at it today."),
        c("Ask Alex to help me get it down", "gone", "Alex writes to them. “I started this. Please delete it.” They do."),
        c("Turn off my phone for a while", "rest", "You take a walk. Then you ask for help.")
      ])
    },
    "skill-location": {
      "trim.0": [or("forgotoff", "Two weeks later, Taylor says, “I can still see your dot, you know.”")],
      forgotoff: n("You meant to share it for one hour.", [
        c("Turn it off now", "off", "“Thanks for telling me,” you say. The dot goes away."),
        c("Say “You can keep it. I trust you”", "plan", "“Only if you’re sure,” says Taylor."),
        c("Check who else can see it", "off", "Nobody else. You turn it off for everyone.")
      ])
    }
  });
})();
if (typeof module === "object" && module.exports) module.exports = storyPathsMore;
