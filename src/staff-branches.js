/**
 * staff-branches.js — Another way each Staff academy scenario can go (roadmap items 221–225). The person says no, a
 * coworker disagrees, or nobody picks up the phone. Each entry adds one response and one step.
 * Every line needs a row in staff-lang-branches.js.
 */
const staffBranches = (() => {
  "use strict";
  /** [response, what that means, [label, next, feedback], [label, next, feedback]] */
  const list = {
    behavior: [
      "Drew keeps pacing. He doesn’t look at you.",
      "He may need more time before he can answer.",
      ["Stay a few steps away and say nothing for a minute", "space", "After a minute, Drew stops and points to the remote."],
      ["Ask him again, a little louder", "fix", "Drew yells, too. The room gets louder."]
    ],
    incidents: [
      "Taylor pulls her hand back. “It’s nothing. Don’t tell anyone.”",
      "She doesn’t want a fuss, and she is still bleeding.",
      [
        "Let her clean it herself, and tell her why you have to report it",
        "report",
        "“Fine,” Taylor says. You hand her a bandage. Your supervisor asks for an incident report."
      ],
      ["Promise not to tell", "fix", "The next shift notices the bandage. Now you have made a promise you can’t keep."]
    ],
    medication: [
      "Nobody picks up. It’s eight at night.",
      "Robin’s dose is due now, and you still don’t know which number is right.",
      [
        "Call the on-call nurse or the pharmacy’s night line, and wait for an answer",
        "asked",
        "The nurse calls back in ten minutes. The dose changed, and she updates the record."
      ],
      ["Give one tablet, because less sounds safer", "fix", "You guessed. Now you’re not sure which dose was right."]
    ],
    boundaries: [
      "“But you’re my friend,” says Casey, and looks down.",
      "Casey feels pushed away.",
      [
        "“I like our time together. I also want to help you see your friends more.”",
        "kind",
        "Casey thinks about it. “Can we call Nia tonight?”"
      ],
      ["Say yes, so that Casey isn’t sad", "fix", "Casey sees your personal photos and messages you at night."]
    ],
    mealtime: [
      "“I’m not a baby,” says Walt, and pulls the plate back.",
      "Walt is an adult, and people are watching.",
      ["Ask him quietly how he would like to do it", "pace", "Walt cuts it up himself while you talk. Then he starts to eat, very fast."],
      ["Let it go, so that he isn’t embarrassed", "fix", "Walt coughs hard after a big bite."]
    ],
    falls: [
      "“Leave me alone. I can walk,” says Rosa.",
      "She wants to do it by herself, and the hall is dark.",
      [
        "Walk ahead of her, turn on the light and clear the way",
        "safe",
        "Rosa walks by herself, with the light on. “Thank you,” she says."
      ],
      ["Go back to the kitchen", "fix", "Rosa trips on the basket and sits down hard."]
    ],
    skin: [
      "“Don’t look at me,” says Lee.",
      "This is private, and he didn’t choose who helps him today.",
      [
        "Cover him, say sorry and ask how he would like to do this",
        "ask",
        "“Tell me first, then look,” Lee says. He lets you see the spot. It hurts a little."
      ],
      ["Ask if he would like someone else to help", "nurse", "Lee picks Dana. She helps him and calls the nurse with him."]
    ],
    lifting: [
      "“We don’t have time for that,” says your coworker.",
      "Your coworker is already bending down to lift.",
      [
        "“I won’t lift by hand. Please help me find the battery.”",
        "wait",
        "Your coworker sighs and looks in the closet. You tell Drew why he has to wait."
      ],
      ["Give in", "fix", "Your back twists, and Drew slides. You get him back onto the bed."]
    ],
    hydration: [
      "Walt shakes his head at all of them.",
      "He still hasn’t had anything to drink.",
      ["Sit down with your own cup, and offer again in ten minutes", "offer", "Walt watches you drink. Then he reaches for the ice pop."],
      ["Write “refused” and move on", "fix", "An hour later, Walt is dizzy when he stands up."]
    ],
    "mental-health": [
      "“Go away,” says Taylor, and pulls up the blanket.",
      "She said no to talking. That doesn’t mean she is fine.",
      ["“Okay. I’ll bring tea at three. You don’t have to talk.”", "talk", "At three, Taylor sits up. “Everything is heavy,” she says."],
      ["Leave it there and tell no one", "fix", "The next week, she stops eating breakfast, too."]
    ],
    pain: [
      "Lena pushes the board away.",
      "She can’t use the board right now.",
      [
        "Touch your own ear, then your jaw, then your head, and watch her face",
        "show",
        "When you touch your jaw, Lena stops and looks at you."
      ],
      ["Check her plan for how she shows pain", "plan", "The plan says, “Hits her face when her teeth hurt.” You call the nurse."]
    ],
    families: [
      "“What worries me? You do!” says Rosa. “The staff change every month.”",
      "She is angry about something real.",
      [
        "“You’re right. That must be hard. What should I know about Nia?”",
        "listen",
        "Rosa is quiet for a moment. “She got lost once, when she was twelve.”"
      ],
      ["Explain why your agency is short of staff", "fix", "Rosa calls your supervisor. Nia is upset that you two are fighting."]
    ],
    "assistive-tech": [
      "“Nothing,” Lee says. “Everybody always takes it away.”",
      "He has heard “no” many times.",
      [
        "“I don’t want to take it away. Show me what you like to cook.”",
        "ask",
        "Lee makes eggs. “I forget the stove at the end,” he says. “Something that beeps would help.”"
      ],
      ["Write down that he isn’t interested", "fix", "Lee stops cooking. He eats cereal for dinner."]
    ],
    "stepping-back": [
      "You count to ten. Alex is still looking at you.",
      "He may be stuck, or he may be waiting for you to do it.",
      ["Point to his list", "wait", "Alex runs his finger down the list. He turns off the coffee machine."],
      ["Turn off the machine for him", "fix", "Alex steps back. He waits for you to do the next step, too."]
    ],
    "faith-culture": [
      "Nobody can drive her. Prayer starts in 40 minutes.",
      "You have the keys to the van, and the store is open until nine.",
      ["Call your supervisor and ask to take Amina first", "ride", "“Go. The groceries can wait,” says your supervisor."],
      ["Tell Amina, “Maybe next week.”", "fix", "Amina goes to her room and closes the door."]
    ],
    "social-media": [
      "“Can you post it on your page, too?” asks Robin. “More people will see it!”",
      "Robin says yes. Your agency’s rule still says no.",
      ["Tell Robin about the rule, and help him share it himself", "ask", "“Okay. Then help me with mine,” Robin says."],
      ["Post it, because he said yes", "fix", "A neighbor comments, “Is that Robin from the group home?”"]
    ],
    "working-alone": [
      "Jamie doesn’t pick up. The office line is busy.",
      "You don’t know if Jamie is okay.",
      [
        "Drive to a bright place close by and call the on-call number",
        "call",
        "The on-call supervisor picks up. Then Jamie texts, “I’m okay. My door is locked.”"
      ],
      ["Go in to check on him", "fix", "The man steps in front of you and yells."]
    ],
    "money-help": [
      "Alex turns away. “I don’t like counting in front of people,” he says.",
      "The line behind you is getting longer.",
      ["Step aside with him, and count in a quiet spot", "count", "It takes two minutes there. Alex pays."],
      ["Pay for him so it goes faster", "fix", "He looks at the floor. Nobody takes the receipt."]
    ],
    scams: [
      "“It’s nothing,” says Casey. She puts the phone in her pocket.",
      "She may think that you’ll be angry.",
      [
        "“You’re not in trouble. I’m here if you want to call your bank.”",
        "told",
        "A minute later, she takes out her card. “Can you sit with me?”"
      ],
      ["Say nothing more about it", "fix", "She goes to her room and closes the door."]
    ],
    "tech-help": [
      "“No, you do it,” says Andre. “I always break it.”",
      "He has heard that before from someone. He still wants to read his email.",
      [
        "“Would you like me to open just the sign-in page for you?”",
        "steps",
        "“Yes, just that.” You open it and give it back. Andre takes it from there."
      ],
      [
        "Do it for him, and look through his messages to find the problem",
        "fix",
        "You open a message from his sister. Andre reaches for his phone."
      ]
    ],
    "fire-safety": [
      "“No,” says Harjit. “It stays in there.”",
      "The noise may really hurt him. And he still needs an alarm.",
      ["“What is it like when it goes off?”", "told", "“Like a drill in my head,” he says. He opens the drawer."],
      ["Say that it’s the rule, and hang it up", "fix", "He waits until you’re gone. Then he takes it down."]
    ],
    "staff-changes": [
      "Rosa says, “Okay,” and goes on watching TV.",
      "You don’t know if she understood.",
      ["Show her on the calendar, and ask what she heard", "told", "She points to Friday. “Your last day,” she says. “Was it me?”"],
      ["Decide that she’s fine, and say no more", "fix", "On Thursday, another worker mentions it. Rosa starts to cry."]
    ],
    couples: [
      "“We don’t have secrets,” says Omar. He waits for an answer.",
      "Omar looks worried. He isn’t leaving.",
      ["Say, “I can see you’re worried. Let’s ask Nia together”", "asked", "Omar nods. You knock on her door."],
      ["Give him a small hint", "fix", "He guesses the rest. Nia hears it through the wall."]
    ],
    "personal-care": [
      "“Never,” says Ray. He closes the door.",
      "It’s the third day in a row. You’re a little worried about his skin.",
      ["Ask through the door what’s bothering him", "asked", "“It’s cold in there,” he says. You turn on the heater."],
      ["Say that there’s no dinner without a shower", "fix", "That’s a threat. Ray throws a towel at the door."]
    ],
    "doctor-visits": [
      "Nia looks at you, too. She doesn’t say anything.",
      "The nurse is waiting. Nia’s notes are in her bag.",
      ["Ask Nia if she wants to use her notes", "asked", "She gets them out and puts her finger on the first line."],
      ["Say it for her, to save time", "fix", "The nurse types your words. Nia pulls her sleeve over her hand."]
    ],
    "support-plan": [
      "“I don’t know,” says Omar. “Something else.”",
      "It’s Tuesday at four. The van leaves in ten minutes.",
      ["Stay home with him and look at some ideas", "asked", "He stops at a picture. “Film club? At the library?”"],
      ["Say, “Then we go bowling”", "fix", "He goes. He doesn’t say a word all evening."]
    ],
    "person-centered": [
      "“I don’t know,” says Rosa. “Just not now.”",
      "“Not now” is an answer, too.",
      [
        "Put her plate in the fridge and check with her in an hour",
        "ask",
        "In an hour, Rosa says she is hungry. You note the time she chose."
      ],
      ["Decide for her, since she doesn’t know", "fix", "Rosa pushes the plate away and looks upset."]
    ],
    communication: [
      "Dana’s device goes dark. The battery is dead.",
      "She still has something to say, and there are people in line.",
      ["Ask for a menu, and let Dana point", "wait", "Dana takes the menu and starts to look for what she wants."],
      ["Order for her, so the line can move", "fix", "Dana shakes her head. She wanted something new."]
    ],
    teaching: [
      "Walt looks at the scoop, and then at you. “I can’t,” he says.",
      "He did this step last week. Today it feels hard.",
      ["Say “Let’s do this one together,” and hold out the scoop", "gesture", "Walt takes the scoop. You keep your hands on the counter."],
      ["Say “That’s okay, I’ll do it”", "fix", "The coffee is made, but Walt didn't practice the step."]
    ],
    "job-coach": [
      "“I’m too busy to train anyone,” says the coworker.",
      "Not everyone wants to be the person who helps.",
      [
        "Ask the supervisor who likes to show people things",
        "natural",
        "The supervisor points to Dana. Dana shows Alex where the labels are."
      ],
      ["Go back to answering every question yourself", "fix", "Alex does well when you're there but struggles when you leave."]
    ],
    documentation: [
      "“Why does it say that?” asks Sam. He is reading over your shoulder.",
      "The note is about him, and he wants to know.",
      ["Read it to him, and ask if anything is missing", "fact", "“That’s right,” says Sam. “I said ‘No thanks.’”"],
      ["Close it, and write something shorter later: “Sam was difficult.”", "fix", "That is an opinion. It doesn't say what happened."]
    ],
    reporting: [
      "“Then I won’t tell you anything,” the person says, and turns away.",
      "You have seen a bruise and heard “he.” That is already enough to report.",
      [
        "“You don’t have to say more. I’ll stay with you, and I’ll get help.”",
        "safe",
        "The person lets you sit down. You make sure that nobody can hurt them tonight."
      ],
      ["“Okay, I promise I won’t tell.”", "fix", "Promising secrecy may stop them from trusting you later."]
    ],
    mobility: [
      "“Let’s just go home,” says Lee. “It’s always like this.”",
      "He is tired of blocked ramps. So would you be.",
      [
        "“That’s not okay. Do you want me to get someone, or would you rather go?”",
        "ask",
        "Lee looks at the poster. “Get someone,” he says. “I want to see it.”"
      ],
      ["Push him up the steps before he changes his mind", "fix", "Lee says, “Stop! Don’t move my chair without asking.”"]
    ],
    trauma: [
      "Riley keeps crying. She doesn’t seem to hear you.",
      "Words may be too much for her right now.",
      ["Sit down on the floor, not too close, and breathe slowly", "calm", "After three minutes, Riley breathes with you."],
      ["Put your hand on her back to comfort her", "fix", "Riley yells “No!” and covers her face."]
    ],
    privacy: [
      "“I’m only asking because I care,” says the neighbor. He waits.",
      "He may mean well. It is still Sam’s information.",
      ["“That’s kind. You can ask Sam how he’s doing.”", "sam", "“Oh. Hi, Sam,” says the neighbor. “How are you?”"],
      ["Tell him just a little, so he stops asking", "fix", "Sam looks down and stops talking."]
    ],
    seizure: [
      "A crowd comes close. “Put something in his mouth!” a man shouts.",
      "That is an old myth, and it can hurt him.",
      [
        "“No. Nothing in his mouth. Please step back and give us space.”",
        "side",
        "They step back. You keep your eyes on Jordan and on the clock."
      ],
      ["Let the man hold Jordan’s arms", "fix", "Jordan’s arm hits yours hard. Holding him isn’t safe."]
    ],
    "emergency-prep": [
      "The kit is there, but the flashlight has no batteries, and the list is from three years ago.",
      "Nobody has checked the kit in a long time.",
      [
        "Use your phone light, and call your supervisor for the right numbers",
        "kit",
        "Your supervisor reads them to you. Lee writes them down."
      ],
      ["Put it back and wait for the power", "fix", "Two hours later, the battery is at 15 percent and the house is getting cold."]
    ],
    deescalation: [
      "“NO! It took my money!” Alex shouts.",
      "Now you know what is wrong. He is scared about his money.",
      [
        "“I see. We’ll get it back. Let’s find someone together.”",
        "break",
        "Alex stops hitting the scanner. He looks around for someone in a vest."
      ],
      ["Tell him to lower his voice", "fix", "Alex pulls away and shouts. People stare."]
    ],
    relationships: [
      "Taylor looks at the coworker. “She says I’m not allowed.”",
      "Two staff are telling her two different things.",
      ["“You’re an adult. It’s your choice. I’ll talk to her later.”", "plan", "Taylor smiles. “Okay. So what time is the bus?”"],
      ["Say nothing in front of the coworker", "fix", "Taylor stops talking and goes to her room."]
    ],
    culture: [
      "“I don’t want to be a problem,” says Morgan.",
      "She may have been told that before.",
      [
        "“You’re not a problem. This is your home, too. What time is good?”",
        "ask",
        "Morgan shows you the sunset time on her phone and names a few foods."
      ],
      ["“Great, then we’ll all eat at six”", "fix", "Morgan looks hurt and goes quiet."]
    ],
    aging: [
      "“Nothing is different!” says Rosa. She sounds angry.",
      "She may be scared. She may also not see it herself.",
      [
        "Pack your own lunch next to her, and write down which steps she needs help with",
        "plan",
        "Rosa packs, step by step. You see where she stops."
      ],
      ["Write “Rosa is confused”", "repair", "“Confused” is a guess. It doesn’t say what you saw."]
    ],
    autism: [
      "Dana types, “No.” She types it again. “No no no.”",
      "The plan broke, and that hurts.",
      ["Say “The café is closed. We will still eat lunch,” and wait", "plan", "After a while, Dana types a question."],
      ["Tell her to calm down and pick another place", "repair", "Two orders at once are too much right now."]
    ],
    sensory: [
      "Alex shuts his eyes. He doesn’t look at the exit.",
      "It is too loud for him to answer.",
      [
        "Hold up his picture card for “break” and walk slowly toward the door",
        "plan",
        "Alex opens one eye, sees the card and comes along."
      ],
      ["Pull him by the sleeve", "repair", "Touch can make it louder for him, not better."]
    ],
    decisions: [
      "“You pick,” says Pat.",
      "Pat may be tired of choosing, or may not know what the choices mean.",
      ["“I can help you compare, and then you pick.”", "plan", "Pat pulls his chair closer. “Okay. Show me the bus times, too.”"],
      ["Pick the shift that is easiest for staff", "repair", "That choice works for staff. Nobody asked what works for Pat."]
    ],
    alternatives: [
      "“I’m just bad with money,” says Lee. “Everyone says so.”",
      "That is a label, not a reason.",
      ["“You paid eleven bills on time. What was different about this one?”", "plan", "Lee thinks. “It came on another day,” he says."],
      ["Agree, and let the relative take over", "repair", "One late bill doesn’t mean Lee can’t run his own life."]
    ],
    inclusion: [
      "“I don’t know how to talk to him,” whispers the host.",
      "She is nervous, and Sam can hear her.",
      [
        "“Talk to him like anyone else. He’ll tell you what he needs.”",
        "plan",
        "“Hi, Sam. What do you like to read?” she asks. Sam holds up a comic."
      ],
      ["Answer for Sam, so it isn’t awkward", "repair", "Now the host talks to you, not to Sam."]
    ],
    transport: [
      "“I don’t want a belt at all,” says Drew.",
      "He may choose many things. The van still can’t move without belts.",
      ["“I hear you. We can’t drive without it. What part hurts?”", "plan", "Drew points to his neck. “Here. It cuts.”"],
      ["Drive slowly without it, just to work", "repair", "A slow, short trip can still end in a crash."]
    ],
    infection: [
      "You look in the closet. There is no soap anywhere in the house.",
      "Walt is hungry, and your hands touched the trash.",
      [
        "Ask Walt to come to the store with you, and buy soap first",
        "plan",
        "Walt picks the lemon kind. He knows where the second sink is, too."
      ],
      ["Wipe your hands on a towel. It’s only bread", "repair", "A towel moves germs around. It doesn’t take them away."]
    ],
    evv: [
      "You look for the paper log. It isn’t in the folder.",
      "You need to write down the real time now, while you remember it.",
      [
        "Text your supervisor the exact time, and ask what to do next",
        "plan",
        "“Got it: 3:40,” writes your supervisor. “I’ll send you the form.”"
      ],
      ["Remember it, and fill it in on Friday", "repair", "On Friday, you aren’t sure anymore. You write down the scheduled time."]
    ],
    grief: [
      "“No,” says Morgan. “She’s coming on Tuesday.”",
      "She heard you. It is too big to take in all at once.",
      [
        "“I know you want her to come. She died. I’m so sorry.” Then sit with her.",
        "plan",
        "Morgan leans on you. “We listened to music,” she says after a while."
      ],
      ["“Okay, maybe on Tuesday”", "repair", "On Tuesday, Morgan waits by the window with her coat on."]
    ]
  };
  /** Courses where the second choice is the one that can go another way. The others use the first. */
  const second = ["autism", "decisions", "inclusion", "infection", "grief"];
  /** Changes for story-paths.js, by scenario id. */
  const paths = Object.fromEntries(
    Object.entries(list).map(([course, [feedback, text, ...choices]]) => [
      "academy-" + course,
      {
        ["start." + (second.includes(course) ? 1 : 0)]: [{ next: "another", feedback }],
        another: { text, choices: choices.map(([label, next, said]) => ({ label, next, feedback: said })) }
      }
    ])
  );
  return Object.freeze({ paths });
})();
if (typeof module === "object" && module.exports) module.exports = staffBranches;
