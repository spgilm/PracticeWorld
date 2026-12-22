/**
 * staff-branches.js — Another way the shorter Staff academy scenarios can go (roadmap items 221–225). The person says no, a
 * coworker disagrees, or nobody picks up the phone. Each entry adds one response to the first choice and one step.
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
    ]
  };
  /** Changes for story-paths.js, by scenario id. */
  const paths = Object.fromEntries(
    Object.entries(list).map(([course, [feedback, text, ...choices]]) => [
      "academy-" + course,
      {
        "start.0": [{ next: "another", feedback }],
        another: { text, choices: choices.map(([label, next, said]) => ({ label, next, feedback: said })) }
      }
    ])
  );
  return Object.freeze({ paths });
})();
if (typeof module === "object" && module.exports) module.exports = staffBranches;
