/**
 * practice-paths.js — Another way the first step can go in "Practice real situations" and role practice (roadmap items 216–227).
 * The other person is busy, unsure or has a rule wrong, and there is one more step before the story goes on. Added by story-paths.js.
 */
const practicePaths = (() => {
  "use strict";
  /** @param {number} index The choice at the start that can also go this way. @param {string} says What happens. @param {string} text The new step.
   * @param {...string[]} choices [label, next step, what happens then]. */
  const way = (index, says, text, ...choices) => ({
    another: { text, choices: choices.map(([label, next, feedback]) => ({ label, next, feedback })) },
    ["start." + index]: [{ next: "another", feedback: says }]
  });
  return {
    "practice-join": way(
      0,
      "Sam is telling a story and doesn’t hear you.",
      "Alex looks up at you. There is an empty chair next to Alex.",
      ["Wave and sit down", "talk", "Alex moves a bag. “Hi! We’re talking about the movie,” says Sam."],
      ["Wait for Sam to finish", "listen", "Sam laughs, then turns to you. “Oh, hi! Did you see it, too?”"]
    ),
    "practice-change": way(
      0,
      "There is no answer. The message says “not seen.”",
      "It is 1:30. Alex may be on the way already.",
      ["Call Alex", "reply", "“I’m on the bus!” says Alex. “I have to leave the café by three.”"],
      ["Put my phone away and hope for the best", "late", "At 2:10, Alex sees your message and asks where you are."]
    ),
    "practice-privacy": way(
      0,
      "“Come on,” your friend writes. “Taylor already told me part of it.”",
      "You don’t know if that is true.",
      ["“Then Taylor can tell you the rest.”", "pressure", "“You’re no fun,” your friend writes."],
      ["Ask Taylor if it’s true", "answer", "Taylor writes, “No! Please keep it between us.”"]
    ),
    "practice-borrow": way(
      0,
      "Jordan isn’t wearing them. “I lent them to Casey,” says Jordan.",
      "You never said that Casey could use them.",
      ["“Please get them back now. I need them.”", "request", "“Sorry! Give me five minutes,” says Jordan."],
      ["Ask Casey myself", "message", "“I left them at the desk,” says Casey."]
    ),
    "practice-conflict": way(
      0,
      "“It felt angry to me,” says Sam.",
      "Nobody can hear your voice in a text. Sam still feels bad.",
      ["“I’m sorry it felt that way. I liked the idea.”", "clear", "“Oh! Okay,” says Sam. “Thanks for telling me.”"],
      ["“I need some time. Can we talk after class?”", "time", "“Sure,” says Sam. “After class is good.”"]
    ),
    "practice-invite": way(
      0,
      "Casey says, “Maybe,” and keeps looking at the phone.",
      "“Maybe” can mean yes, no or later.",
      ["“No pressure. Is it a yes or a no for today?”", "no", "“It’s a no today. I’m tired,” says Casey."],
      ["“I’ll be at that table. Come if you want to.”", "later", "Casey doesn’t come. At four o’clock, Casey waves goodbye."]
    ),
    "practice-timetable": way(
      1,
      "The hall is closed. A sign says “Wet floor.”",
      "Room 21 is on the other side. It is 9:57.",
      ["Ask the cleaner for another way", "change", "“Go around by the library,” says the cleaner. You get to room 21."],
      ["Wait next to the sign", "start-fix", "The floor is still wet at 10:05. Science has started."]
    ),
    "practice-budget": way(
      1,
      "You count your money. You have a five-dollar bill and four quarters.",
      "You need $6. Is that enough?",
      ["Yes. Four quarters make one dollar", "change", "$5 and $1 make $6. You can pay for the wrap and the fruit."],
      ["Ask a partner to count with me", "start-help", "You count it together. It is $6."]
    ),
    "practice-directions": way(
      0,
      "One page says 1804 for the first steam train. Another page says 1825.",
      "Both pages sound sure. Which date is right?",
      [
        "Ask the librarian about the two dates",
        "change",
        "“1804 was the first steam train. 1825 was the first public steam railway.” Now you have two facts."
      ],
      ["Leave the facts out", "start-fix", "The teacher asks where the facts are."]
    ),
    "practice-deadline": way(
      2,
      "On Thursday, the fire alarm rings after 10 minutes. Everyone goes outside.",
      "You still need 20 minutes to finish the draft.",
      ["Ask the teacher for 20 minutes after lunch", "change", "The teacher says yes. You finish the draft on Thursday."],
      ["Do the rest on Friday morning", "start-fix", "You have 20 minutes for 35 minutes of work."]
    ),
    "practice-notice": way(
      1,
      "“No, we’re meeting at the front door,” says a friend.",
      "The notice says the gym. Your friend sounds very sure.",
      ["Read the notice together", "change", "“Oh, you’re right. It’s the gym,” says your friend."],
      ["Go to the front door with my friend", "start-fix", "You wait. Nobody else is at the front door."]
    ),
    "practice-access": way(
      1,
      "“Everyone has to talk in front of the class,” says a substitute teacher.",
      "Your instructions say that a poster is welcome.",
      ["Show the instructions", "change", "“You’re right. A poster is fine,” says the substitute."],
      ["Say nothing, and stay home that day", "start-fix", "Nobody knows what you needed."]
    ),
    "practice-interview": way(
      1,
      "Alex writes something down and doesn’t look up.",
      "You can’t tell if Alex liked your answer.",
      ["Go on, and give one example", "change", "“Good, that’s clear,” says Alex. “I was just writing it down.”"],
      ["“Would you like to hear more?”", "change", "“Yes, please,” says Alex. “Tell me how you did it.”"],
      ["Stop talking", "start-fix", "Alex waits. It is quiet for a while."]
    ),
    "practice-order": way(
      2,
      "There is only one notebook left on the shelf.",
      "Order 16 needs two notebooks. The customer is waiting.",
      ["Ask a coworker to look in the back", "change", "Your coworker brings one more notebook. The bag matches order 16."],
      ["Put in one notebook and say nothing", "start-fix", "The customer looks in the bag. “I ordered two.”"]
    ),
    "practice-shift": way(
      2,
      "“I really need someone,” says your supervisor. “Can you find another ride?”",
      "Your supervisor looks tired. The last ride still leaves at 2:15.",
      ["“I can’t stay late. Could I start earlier?”", "change", "“That could work,” says your supervisor."],
      ["“Okay, I’ll find a way.”", "start-fix", "You said yes, and you have no ride home at three."]
    ),
    "practice-stock": way(
      2,
      "A shopper’s cart is in front of the shelf.",
      "She is reading a label. You can’t reach the shelf.",
      ["“Excuse me. May I get to the shelf?”", "change", "“Sure!” She moves her cart. You put 5 boxes on the shelf."],
      ["Count the spaces with a coworker while I wait", "start-help", "You both count five spaces."]
    ),
    "practice-priority": way(
      2,
      "“It only takes five minutes,” says your coworker. “Please?”",
      "It is 10:52. Three bags are still open.",
      ["“I can help you at 11. I have to finish these first.”", "change", "“Okay. See you at 11.” You pack the last bags."],
      ["Go and help for five minutes", "start-fix", "It takes fifteen minutes. The bags aren’t ready."]
    ),
    "practice-handoff": way(
      0,
      "“The log says 12,” says the worker. “So I have to make 12?”",
      "They asked for 12. 9 are done.",
      ["“9 are done. These 3 are left.”", "change", "“Got it. Three,” says the worker, and puts them aside."],
      ["“Yes, 12.”", "start-fix", "The worker gets out 12 new boxes."]
    ),
    "practice-appointment": way(
      0,
      "“Thursday is full,” says the receptionist. “Please hold.”",
      "Music plays. You have been waiting for four minutes.",
      ["Stay on the phone", "early", "“Thank you for waiting. Someone canceled. Can you come on Thursday at 1?”"],
      ["Hang up, and check for another ride", "ride", "The next ride is Friday."]
    ),
    "practice-return": way(
      0,
      "“Did you drop it?” asks the clerk.",
      "You didn’t. It was cracked when you opened the box.",
      ["“No. It was cracked in the box. Here is my receipt.”", "desk", "“Thanks. I have to ask everyone,” says the clerk."],
      ["Go home, and write to the store", "call", "The store answers in a chat. They ask for your receipt number."]
    ),
    "practice-neighbor": way(
      1,
      "There is no answer. The music gets louder.",
      "It is 11 at night, and you are tired.",
      ["Message the front desk", "desk", "Staff ask what you can hear."],
      ["Wait ten minutes, then text once more", "neighbor", "“Sorry! I just saw this. Is it the music or the TV?”"]
    ),
    "student-work": way(
      0,
      "“I have no time right now,” says the manager, and walks away.",
      "A coworker is folding napkins at the next table.",
      ["Ask the coworker", "cue", "“Here, use my picture,” says the coworker. It shows each step."],
      ["Guess what comes next", "repair", "Two tables now have cups but no napkins. You can still ask."]
    ),
    "student-bus": way(
      0,
      "“One minute, please,” says the worker. She is helping someone else.",
      "People are walking to the new stop. Your bus comes in five minutes.",
      ["Wait, and hold up my route card", "ask", "She sees your card. “Over there,” she says."],
      ["Follow the crowd", "repair", "People split up. They may need different buses."]
    ),
    "student-photo": way(
      0,
      "Your friend laughs. “I look funny! Who will see it?”",
      "Everyone can see your page. Your friend may not know that.",
      ["“Everyone can see it. Is that okay?”", "ask", "Your friend stops laughing and thinks about it."],
      ["“Only a few people.” Then post it", "repair", "That wasn’t true. A stranger writes a comment two minutes later."]
    ),
    "student-break": way(
      0,
      "Nobody sees your card. They are all looking at the speaker.",
      "The music is still loud. A helper is standing by the door.",
      ["Walk to the helper and show the card", "pause", "“Of course,” says the helper, and opens the door to a quiet room."],
      ["Tap a friend and point to the speaker", "music", "Your friend turns it down a little."]
    ),
    "staff-work": way(
      1,
      "Jo shakes their head. “Go away,” they say.",
      "A customer is waiting for the table. Jo is looking at the cups.",
      ["Step back, and leave the checklist where Jo can reach it", "cue", "A minute later, Jo pulls the checklist closer."],
      ["Finish the table, so the customer can sit down", "repair", "The customer sits down. Jo puts the napkins away and watches you."]
    ),
    "staff-bus": way(
      0,
      "“I don’t have time for that machine,” says the worker.",
      "Lee has stopped typing. The next bus comes in four minutes.",
      [
        "“It takes ten seconds. Lee, please ask again.”",
        "direct",
        "Lee presses play. “Where is bus 8?” The worker points down the platform."
      ],
      ["Ask for Lee this time, to catch the bus", "repair", "You get the answer and start walking. Lee doesn’t follow."]
    ),
    "staff-photo": way(
      1,
      "“It’s just one picture,” says the coworker. “Everybody else said yes.”",
      "The phone is already up. The person is still turned away.",
      [
        "Stand in front of the camera, and ask the person in private",
        "ask",
        "The coworker lowers the phone. You find the form in the office."
      ],
      ["Let it go. You can cut the person out later", "repair", "The person’s shoulder is in the picture. So is their face, in a mirror."]
    ),
    "staff-break": way(
      1,
      "Sam doesn’t move. The way to the quiet room goes past the speaker.",
      "The card is still up. Walking past the speaker would hurt.",
      ["Turn the music off first", "pause", "The room goes quiet. Sam gets up and walks to the quiet space."],
      ["Take Sam’s arm and walk past it quickly", "repair", "Sam pulls the arm away."]
    )
  };
})();
if (typeof module === "object" && module.exports) module.exports = practicePaths;
