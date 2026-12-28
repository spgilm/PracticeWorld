/** Fictional role plays. A reference card stays visible as the situation changes.
 * Each decision has its own response, including ways to pause or seek support.
 * The existing scenario engine validates all links before play. */
const studentSituations = (() => {
  "use strict";
  const end = text => ({ text, end: true });
  const ask = (text, ...responses) => ({ text, choices: responses.map(([label, next, feedback]) => ({ label, next, feedback })) });
  const tracks = [
    { id: "social", title: "Social", art: "talk", goal: "Make plans, set boundaries and work things out." },
    { id: "school", title: "Education", art: "book", goal: "Use schedules, directions, money and study tools." },
    { id: "work", title: "Work", art: "town", goal: "Practice interviews, job tasks and teamwork." }
  ];
  const stories = [];
  /** Adds one practice story for a track, with its card, hint, phrase and steps. */
  function add(track, id, title, card, hint, phrase, nodes) {
    stories.push({
      id: "practice-" + id,
      track,
      title,
      card,
      hint,
      phrase,
      nodes,
      start: "start",
      art: tracks.find(t => t.id === track).art
    });
  }

  add(
    "social",
    "join",
    "Join a conversation",
    "At lunch · Sam and Alex are talking about a movie.",
    "You can ask for a turn or listen. You do not need to make eye contact.",
    "Can I join you?",
    {
      start: ask(
        "You liked the movie too. How do you want to join in?",
        ["Ask to join", "talk", "Sam says, “Sure. We’re talking about the ending.”"],
        ["Listen for a while", "listen", "You hear Alex say they have not seen the ending."]
      ),
      talk: ask(
        "Alex says, “Please don’t tell me how it ends.”",
        ["Talk about the music", "music", "Alex asks which song you liked."],
        ["Start to describe the ending", "repair", "Alex says, “Wait! I want it to be a surprise.”"]
      ),
      listen: ask(
        "Sam asks what you thought.",
        ["Show my favorite song", "music", "You point to the soundtrack. Alex wants to hear it."],
        ["Say I just want to listen", "space", "Sam leaves room for you at the table."]
      ),
      repair: ask(
        "You stop before giving away the ending. What now?",
        ["Sorry. Let’s talk about the songs.", "music", "You change the subject together."],
        ["I’ll listen for now.", "space", "Alex continues without hearing the ending."]
      ),
      music: end("You found something to share without spoiling the movie."),
      space: end("You are part of the group even when you choose to listen.")
    }
  );

  add(
    "social",
    "change",
    "Change a plan with a friend",
    "Saturday · Alex expects you at the café at 2 pm.",
    "Say what changed. Check that the new plan works for both of you.",
    "I can’t make it at two. Would three work?",
    {
      start: ask(
        "You cannot get to the café until 3. What do you do?",
        ["Send a new time", "reply", "Alex replies, “I have to leave by three.”"],
        ["Wait until I arrive", "late", "At 2:10 Alex asks where you are."]
      ),
      late: ask(
        "Alex thought you were coming at 2.",
        ["Explain the delay", "reply", "Alex says there is no time to meet today."],
        ["Cancel today and apologize", "rest", "Alex knows they can leave now."]
      ),
      reply: ask(
        "Alex is free tomorrow. You want to meet but need to check your ride.",
        ["Check my ride first", "confirm", "Your ride is available tomorrow at 2."],
        ["Say I’ll get back to you", "rest", "Alex will wait for a new invitation."]
      ),
      confirm: ask(
        "What message makes the new plan clear?",
        ["Tomorrow at 2 at the café?", "meet", "Alex confirms the time and place."],
        ["Maybe later", "rest", "There is no confirmed meeting yet."]
      ),
      meet: end("Your new plan includes a day, a time and a place."),
      rest: end("Today’s plan is off. You can reach out when you know your schedule.")
    }
  );

  add(
    "social",
    "privacy",
    "A private group message",
    "Group chat · Taylor sent you a message privately.",
    "A private message belongs to the person who sent it. Ask before sharing.",
    "I won’t forward a private message.",
    {
      start: ask(
        "A friend asks for a screenshot of Taylor’s message.",
        ["Keep it private", "pressure", "Your friend says, “Just send it to me.”"],
        ["Ask Taylor for permission", "answer", "Taylor says, “Please keep it between us.”"]
      ),
      pressure: ask(
        "Your friend asks again. What feels right?",
        ["Repeat my boundary", "private", "Your friend changes the subject."],
        ["Mute the chat", "exit", "The messages stop interrupting you."]
      ),
      answer: ask(
        "The group wants to know what Taylor said.",
        ["Suggest asking Taylor directly", "private", "Taylor can choose what to share."],
        ["Share a few lines", "repair", "Taylor sees the post and asks you to remove it."]
      ),
      repair: ask(
        "How can you respond?",
        ["Remove it and tell Taylor", "removed", "You remove the post. Someone may still have a copy."],
        ["Ask a trusted person for help removing it", "removed", "You find the remove option together and tell Taylor."]
      ),
      private: end("Taylor’s words stayed private."),
      exit: end("You stepped away without sharing the message."),
      removed: end("You took action to repair the mistake. Ask first next time.")
    }
  );

  add(
    "social",
    "borrow",
    "Get a borrowed item back",
    "Library · Jordan borrowed your headphones until 1 pm. It is 1 pm.",
    "You decide whether to lend your things. Give a clear return time.",
    "I need my headphones back now.",
    {
      start: ask(
        "You need your headphones for an audio lesson.",
        ["Ask for them back", "request", "Jordan asks for five more minutes."],
        ["Use a message to ask", "message", "Jordan replies, “I left them at the desk.”"]
      ),
      request: ask(
        "Your lesson begins now.",
        ["I need them now.", "back", "Jordan hands them to you."],
        ["Agree on 1:05", "wait", "You start with the written part of the lesson."]
      ),
      message: ask(
        "You cannot see them at the desk.",
        ["Ask Jordan to help find them", "back", "Jordan checks with the librarian and returns them."],
        ["Ask the librarian for help", "back", "You describe the headphones and collect them."]
      ),
      wait: ask(
        "It is 1:05. Jordan is still listening.",
        ["Show the agreed time", "back", "Jordan takes them off and gives them back."],
        ["Ask for support", "supported", "The librarian joins you to work out the return."]
      ),
      back: end("You have your headphones for the lesson."),
      supported: end("You chose help with a boundary. You can decide whether to lend them again.")
    }
  );

  add(
    "social",
    "conflict",
    "Clear up a misunderstanding",
    "Team chat · You wrote “fine” about a project. Sam thinks you are upset.",
    "Text can be hard to interpret. Say what you meant or ask for time.",
    "I meant that the plan works for me.",
    {
      start: ask(
        "Sam asks, “Are you angry with me?”",
        ["Explain what I meant", "clear", "Sam replies, “I wasn’t sure. Thanks.”"],
        ["Ask for time to reply", "time", "Sam agrees to wait until after class."]
      ),
      clear: ask(
        "Sam wants to call about the project. You prefer messages.",
        ["Ask to keep texting", "text", "Sam sends the task list in writing."],
        ["Suggest meeting tomorrow", "meet", "Sam agrees to meet in class."]
      ),
      time: ask(
        "Class is over. What would help?",
        ["Send a longer message", "text", "Sam understands that you agreed with the plan."],
        ["Ask to talk in person", "meet", "You agree on a time and place."]
      ),
      text: end("You clarified your message in writing."),
      meet: end("You made a plan to talk in a way you both agreed to.")
    }
  );

  add(
    "social",
    "invite",
    "Handle a declined invitation",
    "After class · You want to play a game with Casey.",
    "A person can say no without explaining. You can make another plan.",
    "Would you like to play? It’s okay to say no.",
    {
      start: ask(
        "How would you invite Casey?",
        ["Ask about one game", "no", "Casey says, “No thanks, I need some time alone.”"],
        ["Show two game choices", "later", "Casey points to “not today.”"]
      ),
      no: ask(
        "You still want company. What now?",
        ["Ask someone else", "other", "Morgan wants to play a different game."],
        ["Choose a solo activity", "solo", "You give Casey space."]
      ),
      later: ask(
        "You are disappointed.",
        ["Give Casey space", "solo", "You decide to play on your own today."],
        ["Keep asking", "repair", "Casey says, “Please stop asking.”"]
      ),
      repair: ask(
        "How can you respect that answer?",
        ["Stop and step away", "solo", "Casey has space now."],
        ["Apologize and find another partner", "other", "Morgan offers a different game."]
      ),
      other: ask(
        "Morgan suggests cards. Do you want to play?",
        ["Yes, let’s play cards.", "together", "You both agree to the game."],
        ["No thanks, I’ll play on my own.", "solo", "Morgan accepts your answer."]
      ),
      together: end("You found a game both people wanted."),
      solo: end("You made your own choice and respected Casey’s choice.")
    }
  );

  // Continue from the specific social outcome. Keep that outcome as context,
  // then let a new decision change both the conversation and its resolution.
  function follow(id, routes) {
    const nodes = stories.find(s => s.id === "practice-" + id).nodes;
    // For each place a story goes on from: an event happens, two ways to answer, and what each leads to.
    for (const [key, [event, a, replyA, b, replyB, agree, result, alternate, other]] of Object.entries(routes)) {
      const left = key + "-a",
        right = key + "-b";
      nodes[key] = ask(nodes[key].text + " " + event, [a, left, replyA], [b, right, replyB]);
      nodes[left] = ask(
        "What do you want to do next?",
        [agree, left + "-done", result],
        ["Ask for time to decide", right + "-stop", "You choose to pause before deciding."]
      );
      nodes[right] = ask(
        "What works for you now?",
        [alternate, right + "-done", other],
        ["Leave it here for today", right + "-stop", "You end the conversation for now."]
      );
      nodes[left + "-done"] = end("You followed through on your plan.");
      nodes[right + "-done"] = end("You found another way forward.");
      nodes[right + "-stop"] = end("You can return to this later if you want.");
    }
  }
  follow("join", {
    music: [
      "Alex asks to use your phone to hear the song.",
      "Offer to play it myself",
      "The library has a headphones-only sign.",
      "Keep my phone with me",
      "Alex asks for the song title instead.",
      "Offer headphones if we both want to share",
      "You check before sharing equipment.",
      "Write the title",
      "Alex can listen later."
    ],
    space: [
      "Sam asks whether you want to join the movie club.",
      "Ask when it meets",
      "It meets during your usual break.",
      "Say I’m not sure",
      "Sam offers a flyer.",
      "Choose my break",
      "Sam respects your time.",
      "Take the flyer",
      "You have the details without promising to attend."
    ]
  });
  follow("change", {
    meet: [
      "The café sends a notice that it will be closed tomorrow.",
      "Tell Alex right away",
      "Alex suggests the park at 2.",
      "Ask about a different day",
      "Alex is free next Saturday.",
      "Check my ride to the park",
      "Your driver confirms the park at 2.",
      "Confirm Saturday at the café",
      "You both update your plans."
    ],
    rest: [
      "Later you find a ride for Sunday.",
      "Invite Alex for Sunday",
      "Alex can meet at noon.",
      "Ask about an online hangout",
      "Alex offers a video call.",
      "Confirm Sunday at noon",
      "You both know when to meet.",
      "Suggest a voice call instead",
      "Alex agrees to an audio call."
    ]
  });
  follow("privacy", {
    private: [
      "Taylor asks who wanted the message.",
      "Explain privately",
      "Taylor asks if you sent a copy.",
      "Ask what help Taylor wants",
      "Taylor wants to leave the chat.",
      "Say I did not send it",
      "Taylor knows what happened.",
      "Offer to find the leave button",
      "Taylor decides whether to use it."
    ],
    exit: [
      "The next day you see new requests.",
      "Ask a trusted person for help",
      "They offer to review the group settings with you.",
      "Look at the group settings",
      "You find options to leave or mute.",
      "Review who can contact me",
      "You choose who can message you.",
      "Leave the group",
      "You leave without forwarding anything."
    ],
    removed: [
      "Taylor asks who saw the post.",
      "Explain what I know",
      "You can see the group members but not who saved it.",
      "Offer help",
      "Taylor asks for help reporting a copy.",
      "Say I don’t know who saved it",
      "Taylor gets an honest answer.",
      "Find the report option together",
      "Taylor chooses whether to report."
    ]
  });
  follow("borrow", {
    back: [
      "Jordan asks to borrow them tomorrow.",
      "Ask about timing",
      "Jordan needs them during your lesson.",
      "Decline for tomorrow",
      "Jordan asks where to find another pair.",
      "Offer a different time",
      "You keep your lesson time free.",
      "Point to the loan desk",
      "Jordan can ask for a pair there."
    ],
    supported: [
      "Jordan returns them, but one side has no sound.",
      "Tell the librarian",
      "The librarian offers a loan pair.",
      "Tell Jordan what I noticed",
      "Jordan suggests checking the connection.",
      "Try the loan pair",
      "You can hear your lesson.",
      "Check the plug",
      "Both sides work after you reconnect it."
    ]
  });
  follow("conflict", {
    text: [
      "Sam lists you as the presenter. You wanted to design slides.",
      "Explain my preference",
      "Sam likes presenting.",
      "Ask to divide the presentation",
      "Sam suggests recording part of it.",
      "Offer to make slides while Sam presents",
      "You agree on roles.",
      "Offer a recorded introduction",
      "Sam adds the recording to the plan."
    ],
    meet: [
      "At the meeting, Sam interrupts before you finish.",
      "Ask to finish",
      "Sam stops to listen.",
      "Show my written points",
      "Sam reads them and asks which task you want.",
      "Explain my idea",
      "Sam repeats the idea back to check.",
      "Point to my preferred task",
      "Sam records your choice."
    ]
  });
  follow("invite", {
    together: [
      "Morgan plays by a different rule.",
      "Ask how the rule works",
      "Morgan explains a house rule.",
      "Suggest checking the rules",
      "You find the printed rules.",
      "Try the house rule together",
      "You agree before continuing.",
      "Use the printed rule",
      "Morgan agrees to restart the round."
    ],
    solo: [
      "Someone watches over your shoulder. You want space.",
      "Ask for some room",
      "They step away and ask where they can sit.",
      "Move to a quieter table",
      "You see a sign for individual play.",
      "Point to the next table",
      "You each have space.",
      "Use the individual area",
      "You finish your game in peace."
    ]
  });

  // A task has an initial decision and two different changes in circumstances.
  // Each stage includes a recovery and a supported route. No score or forced retry.
  // End with a fresh application. A student who worked with support gets a
  // different handoff from someone who handled the changed task on their own.
  const transfer = {
    timetable: [
      ["A classmate asks where science is today.", "Room 23", "Room 21", "The notice moved science to room 23."],
      ["A classmate asks where to meet the teacher.", "In the garden", "At the art room", "Your teacher moved science to the garden."]
    ],
    budget: [
      ["You pay $6 for the wrap and water. What change do you expect?", "$1 back", "$2 back", "You spent $5 of your $6."],
      ["You buy the special and water with $6. Any change?", "No change", "$1 back", "Five dollars plus one uses all six."]
    ],
    directions: [
      [
        "You have the title, two facts and a train picture. What remains?",
        "Submit my project",
        "Find a third fact",
        "The last step is to submit."
      ],
      [
        "A partner asks if a printed picture is required.",
        "Explain that a drawing works",
        "Say they must print it",
        "The teacher accepted a drawing."
      ]
    ],
    deadline: [
      ["At 11:45 the upload takes 5 minutes. When will it finish?", "11:50", "12:05", "Five minutes after 11:45 is 11:50, before noon."],
      [
        "You reviewed for 5 minutes before class. How much review is left?",
        "10 minutes",
        "15 minutes",
        "You already did 5 of the 15 minutes."
      ]
    ],
    notice: [
      [
        "The walk to the gym takes 5 minutes. Which departure gets you there by 8:15?",
        "Leave at 8:05",
        "Leave at 8:15",
        "Leaving at 8:05 gets you there at 8:10."
      ],
      ["A family member asks when the class returns.", "At 2", "At 8:15", "The return time on the notice is 2."]
    ],
    access: [
      [
        "A classmate asks to display your poster publicly. You want it kept in class.",
        "Say it is for class only",
        "Agree even though I want privacy",
        "You can choose who sees your work."
      ],
      [
        "You want only the teacher to hear your recording.",
        "Send it to the teacher only",
        "Post it in the class chat",
        "Check who can open the recording before you share."
      ]
    ],
    interview: [
      [
        "Alex asks for one question about the job. You want to know about training.",
        "How will I learn the sorting system?",
        "What is my favorite book?",
        "The first question asks how training works."
      ],
      [
        "Alex asks what will help on your first shift.",
        "Ask for the larger labels again",
        "Say the print size did not matter",
        "The larger labels helped you do the sample task."
      ]
    ],
    order: [
      [
        "Read back the updated order to the customer.",
        "Two notebooks and two pens",
        "Two notebooks and one pen",
        "The extra pen brought the count to two."
      ],
      [
        "Another customer shows ticket 61. What is in their bag?",
        "One notebook and two pens",
        "Two notebooks and one pen",
        "Order 61 has two pens."
      ]
    ],
    shift: [
      [
        "You start at 9:30 and end at 2. How long is that before breaks?",
        "4 hours and 30 minutes",
        "5 hours",
        "9:30 to 1:30 is four hours. Add 30 minutes."
      ],
      ["Your shift ends at 2. How long until your 2:15 ride?", "15 minutes", "45 minutes", "There is a quarter hour between 2 and 2:15."]
    ],
    stock: [
      ["A delivery brings one more box. How many will you have after adding it?", "8 boxes", "9 boxes", "You had seven and added one."],
      [
        "The returns clerk asks how many damaged boxes you found.",
        "One damaged box",
        "Eight damaged boxes",
        "Only the one you replaced was damaged."
      ]
    ],
    priority: [
      [
        "The driver has all the bags. What comes next?",
        "Help sort mail",
        "Pack the same orders again",
        "The plan lists mail after pickups."
      ],
      [
        "You finish your half of the mail. Your coworker is still sorting.",
        "Report my part is done",
        "Report all mail is done",
        "You can confirm your part and check on the rest."
      ]
    ],
    handoff: [
      [
        "Tape arrives. No one has sealed any more kits yet. How many still need tape?",
        "3 kits",
        "0 kits",
        "Receiving tape did not close the three kits."
      ],
      ["The last kit is sealed. What should the log say?", "12 complete", "11 complete", "Eleven completed plus one more makes twelve."]
    ]
  };
  /** Adds a hands-on task story: each stage has a step, a misstep to repair, help to ask for and a check, then an ending done alone or with support. */
  function task(track, id, title, card, hint, phrase, first, independent, supported) {
    const nodes = {};
    /** One stage of a task: what to do, what can go wrong, how to fix it, and the check that it is right. */
    function stage(key, data, next, alternative) {
      const [prompt, action, result, misstep, problem, repair, assist, guide, check, verified] = data;
      const fix = key + "-fix",
        help = key + "-help",
        verify = key + "-check";
      const options = [
        [action, next, result],
        [misstep, fix, problem],
        [assist, help, guide]
      ];
      const offset = (id.length + key.length) % 3;
      nodes[key] = ask(prompt, ...options.slice(offset), ...options.slice(0, offset));
      nodes[fix] = ask("What would you like to do about that?", [repair, verify, check], [assist, help, guide]);
      nodes[help] = ask("How do you want to use that support?", [repair, verify, check], ["Do this step together", alternative, verified]);
      nodes[verify] = ask(
        "How will you finish this step?",
        [action, next, result],
        ["Ask someone to check with me", alternative, verified]
      );
    }
    stage("start", first, "change", "team");
    stage("change", independent, "finish", "review");
    stage("team", supported, "shared", "partner");
    // Four endings of a task (done alone or with support, then shown or shared), each with a question about using it elsewhere.
    for (const [index, key] of ["finish", "review", "shared", "partner"].entries()) {
      const [question, answer, other, reason] = transfer[id][index < 2 ? 0 : 1];
      const options = [
        [answer, key + "-done", reason],
        [other, key + "-retry", "Take another look. " + reason]
      ];
      if ((id.length + index) % 2) options.reverse();
      nodes[key] = ask(question, ...options, ["Ask for a clue", key + "-retry", reason]);
      nodes[key + "-retry"] = ask(
        "How would you like to wrap up?",
        [answer, key + "-done", "You used the new information."],
        ["Review with someone", key + "-support", "You check the last step together."]
      );
      nodes[key + "-support"] = end("You completed the task with support. " + reason);
      nodes[key + "-done"] = end("You reached the end of the task. Next time: " + hint);
    }
    add(track, id, title, card, hint, phrase, nodes);
  }

  task(
    "school",
    "timetable",
    "Find a changed class",
    "Original plan · Art 9:00, room 12. Science 10:00, room 21.",
    "Match the subject, time and room. A new notice can replace the old plan.",
    "Can you mark the new room on my schedule?",
    [
      "It is 9:55. Where is your next class?",
      "Go to room 21",
      "You reach the science door.",
      "Go back to 12",
      "The art teacher says art has ended.",
      "Check the next time",
      "Ask the teacher to point",
      "They point to science at 10.",
      "Science is next in room 21.",
      "You and the teacher walk to science."
    ],
    [
      "A note on room 21 says “Science today in 23.”",
      "Go to room 23",
      "You find science in 23.",
      "Wait outside 21",
      "The door stays locked.",
      "Read today’s notice",
      "Ask at the office",
      "The office confirms 23.",
      "The new room is 23.",
      "You confirm the new room together."
    ],
    [
      "The teacher says the class is meeting in the garden instead. You need directions.",
      "Ask for a map to the garden",
      "You follow the marked route.",
      "Go to art",
      "Room 12 is not the garden.",
      "Check the new location",
      "Ask someone to show the route",
      "A guide points out the garden sign.",
      "The garden is past the main desk.",
      "You arrive at the garden together."
    ]
  );

  task(
    "school",
    "budget",
    "Plan a lunch budget",
    "Menu · Wrap $4, fruit $2, water $1. Budget $6. Prices are final.",
    "Add the prices. Subtract the total from the money you have.",
    "Can we check the total before I pay?",
    [
      "You want a wrap and fruit. How much will you spend?",
      "Set aside $6",
      "The wrap and fruit use all $6.",
      "Set aside $5",
      "You are $1 short.",
      "Add 4 and 2",
      "Use a calculator with a partner",
      "The calculator shows 4 + 2 = 6.",
      "The full order costs $6.",
      "You check the $6 order together."
    ],
    [
      "You decide you also need water. You still have $6 before paying.",
      "Swap fruit for water",
      "The new total is $5. You keep $1.",
      "Buy all three",
      "The total would be $7.",
      "Compare the two extras",
      "Ask about lower-cost combinations",
      "The cashier suggests a wrap and water.",
      "Water costs $1 less than fruit.",
      "The cashier checks the $5 total with you."
    ],
    [
      "Your partner spots a lunch special. The wrap and fruit now cost $5 together.",
      "Add water for $1",
      "The special plus water costs exactly $6.",
      "Plan to keep $2 after the special",
      "Six minus five leaves $1.",
      "Subtract the new price",
      "Ask to see the price sign",
      "It says $5 for both items.",
      "You have $1 available.",
      "You confirm the special and water fit your budget."
    ]
  );

  task(
    "school",
    "directions",
    "Follow a project checklist",
    "Class project · 1 Pick a topic. 2 Add two facts. 3 Add a picture. 4 Submit.",
    "Find the last step you finished. Look at the next number.",
    "Could you show me the next step only?",
    [
      "You chose trains. What comes next?",
      "Find two facts",
      "Your project now has a topic and two facts.",
      "Submit the title",
      "The teacher asks where the facts and picture are.",
      "Find step 2",
      "Ask for an example",
      "A sample shows two facts after the title.",
      "Step 2 asks for two facts.",
      "You add two facts with a partner."
    ],
    [
      "Your first picture shows a boat. The topic is trains.",
      "Choose a train picture",
      "Your picture matches the topic.",
      "Use the boat without checking",
      "The picture does not show the topic.",
      "Compare picture and title",
      "Ask for picture choices",
      "The teacher offers a train and a bicycle.",
      "A train matches the title.",
      "You choose a train together."
    ],
    [
      "Your partner finds a train photo but the printer is out of paper.",
      "Draw a train",
      "The drawing completes step 3.",
      "Skip the picture",
      "Step 3 is still open.",
      "Check what counts as a picture",
      "Ask about another format",
      "The teacher accepts drawings.",
      "A drawing works for step 3.",
      "You add a drawing with support."
    ]
  );

  task(
    "school",
    "deadline",
    "Plan around a deadline",
    "Report due Friday at noon · Draft 30 minutes. Review 15 minutes.",
    "Add the time for both steps and allow time to turn it in.",
    "Can we split this into smaller steps?",
    [
      "You have 30 minutes on Thursday and 20 on Friday morning.",
      "Draft Thursday and review Friday",
      "Both tasks fit before noon.",
      "Do both on Friday morning",
      "You have 20 minutes for 45 minutes of work.",
      "Add the task times",
      "Ask for a planning sheet",
      "The sheet has a box for each day.",
      "You need 45 minutes total.",
      "You agree on a two-day plan."
    ],
    [
      "Friday review starts at 11:30. When will 15 minutes be up?",
      "Finish at 11:45",
      "You have 15 minutes left before noon.",
      "Finish at 12:15",
      "That is after the deadline.",
      "Count forward from 11:30",
      "Use a clock with someone",
      "The minute hand moves from 6 to 9.",
      "A quarter hour ends at 11:45.",
      "You confirm 11:45 together."
    ],
    [
      "Friday review time is cut to 10 minutes. The plan needs 15.",
      "Find five more minutes before noon",
      "You move five minutes to an earlier opening.",
      "Keep the same plan",
      "The review is five minutes short.",
      "Compare 10 with 15",
      "Check with the teacher",
      "They offer five minutes before class.",
      "You need five extra minutes.",
      "Together you schedule the remaining five minutes."
    ]
  );

  task(
    "school",
    "notice",
    "Read a field trip notice",
    "Trip notice · Museum on Tuesday. Meet at the gym at 8:15. Bring lunch. Return at 2.",
    "Look for words that say where to meet and what to bring.",
    "Can you highlight the meeting place?",
    [
      "Where will you meet your class?",
      "At the gym",
      "You mark the meeting place.",
      "At the museum",
      "That is the destination, not the meeting point.",
      "Look for “meet”",
      "Ask a teacher to highlight it",
      "The teacher highlights the gym.",
      "The gym is the meeting point.",
      "You mark the gym together."
    ],
    [
      "Your reminder says 8:50. Compare it with the notice.",
      "Change it to 8:15",
      "Your reminder matches the meeting time.",
      "Keep 8:50",
      "You would be 35 minutes late.",
      "Read the digits after the hour",
      "Ask to hear the time",
      "The teacher says eight fifteen.",
      "The notice says 8:15.",
      "You set the reminder for 8:15 together."
    ],
    [
      "Your classmate thinks food is included. What does the notice say?",
      "Pack lunch",
      "You plan for the meal.",
      "Leave lunch at home",
      "The notice asks you to bring lunch.",
      "Find the word “bring”",
      "Ask about lunch",
      "The teacher confirms everyone needs lunch.",
      "You need to bring lunch.",
      "You and your teacher arrange lunch."
    ]
  );

  task(
    "school",
    "access",
    "Choose a way to present",
    "Book project · Share one main idea and one example. A recording or poster is welcome.",
    "Separate what you need to show from how you show it.",
    "Could I use a different format?",
    [
      "Speaking in front of the group feels difficult.",
      "Plan a poster",
      "You choose a visual format.",
      "Skip the whole project without telling anyone",
      "Your teacher does not know what support you need.",
      "Look at the format choices",
      "Talk over a recording with my teacher",
      "You can use your communication device for audio.",
      "Both formats are allowed.",
      "You plan a recording together."
    ],
    [
      "Your poster shows the main idea, “Friends help each other.” What is missing?",
      "Add a scene where a friend helps",
      "The poster now has an example.",
      "Make the title bigger",
      "The example is still missing.",
      "Check the two requirements",
      "Ask for an example",
      "The teacher suggests a scene from the book.",
      "A scene can show the idea.",
      "You choose an example with your teacher."
    ],
    [
      "Your recording has an example but no main idea.",
      "Add the main idea with AAC",
      "The recording includes both parts.",
      "Record the example twice",
      "The main idea is still missing.",
      "Check the two requirements",
      "Ask for a sentence starter",
      "The teacher offers “This book shows…”",
      "You still need one main idea.",
      "You and the teacher add the main idea."
    ]
  );

  task(
    "work",
    "interview",
    "Practice a job interview",
    "Library assistant · Sort returns, help visitors and work with a team.",
    "Give one example of a skill you have used. School and volunteer examples count.",
    "Can I have a moment to think?",
    [
      "Alex asks, “What experience do you have sorting things?”",
      "Describe sorting class supplies",
      "Alex asks about your method.",
      "Say I have never had a paid job and stop",
      "Alex asks about school or volunteer tasks.",
      "Think of an everyday task",
      "Ask for an example of sorting",
      "Alex mentions grouping books by number.",
      "You can describe a task from class.",
      "You and Alex discuss a classroom sorting job."
    ],
    [
      "Alex asks how you knew supplies were in the right bins.",
      "Explain how I matched labels",
      "Alex hears how you checked your work.",
      "Say I am just good at it",
      "Alex still wants an example.",
      "Think about the labels",
      "Ask to demonstrate",
      "Alex gives you two labeled bins.",
      "Matching names is one way to check.",
      "You show Alex how you match the bins."
    ],
    [
      "Alex offers you a sample task with small print.",
      "Request larger labels",
      "Alex prints a larger set for the task.",
      "Guess at the labels",
      "Two items land in the wrong bin.",
      "Explain what would help",
      "Ask to see another example",
      "Alex shows labels in two sizes.",
      "Larger print makes the labels easier to check.",
      "You try the sample with larger labels together."
    ]
  );

  task(
    "work",
    "order",
    "Fill a customer order",
    "Order 16 · Two notebooks, one pen. Order 61 · One notebook, two pens.",
    "Match the order number before counting each item.",
    "Can you double-check this order with me?",
    [
      "The customer shows ticket 16. What goes in the bag?",
      "Two notebooks and one pen",
      "The bag matches order 16.",
      "One notebook and two pens",
      "That matches ticket 61.",
      "Read the digits from left to right",
      "Ask a coworker to read the ticket",
      "They say sixteen: two notebooks, one pen.",
      "Ticket 16 begins with 1.",
      "You pack order 16 together."
    ],
    [
      "The customer wants one more pen. Changes go through the desk.",
      "Ask the desk to update the ticket",
      "The new ticket lists two pens.",
      "Add a pen without updating the order",
      "The bag and ticket no longer match.",
      "Check the change rule",
      "Call the desk for guidance",
      "They can add an item to the ticket.",
      "The desk must record the extra pen.",
      "You and the clerk confirm the two-pen order."
    ],
    [
      "Your coworker spots a second bag marked 61.",
      "Keep the bags separate",
      "You confirm ticket 16 at pickup.",
      "Combine both bags",
      "The customer ordered only one bag.",
      "Check the numbers",
      "Ask the customer to show the ticket again",
      "They show 16.",
      "Only bag 16 belongs here.",
      "You match bag 16 together."
    ]
  );

  task(
    "work",
    "shift",
    "Respond to a shift change",
    "Schedule · Tuesday 10 am to 2 pm. Your ride home leaves at 2:15.",
    "Compare the proposed time with your ride before agreeing.",
    "I need to check my ride before I agree.",
    [
      "Your supervisor asks you to stay until 3.",
      "Explain the ride conflict",
      "The supervisor offers an earlier start instead.",
      "Agree without checking",
      "Your ride would leave before the shift ends.",
      "Compare 3 with 2:15",
      "Check transport with a support person",
      "They confirm the last ride leaves at 2:15.",
      "You cannot stay until 3 with this ride.",
      "You and your supervisor keep the original hours."
    ],
    [
      "The new offer is 9 to 2. Your first bus arrives at 9:30.",
      "Offer 9:30 instead",
      "The supervisor agrees to 9:30 to 2.",
      "Promise to arrive at 9",
      "The bus arrives 30 minutes too late.",
      "Compare the start and arrival",
      "Ask for the offer in writing",
      "It says 9 am, half an hour before your bus arrives.",
      "9:30 is the first possible start.",
      "You agree together on 9:30 to 2."
    ],
    [
      "The posted schedule still says 10 to 3.",
      "Request a correction to 10 to 2",
      "The posted time now matches your agreement.",
      "Leave the schedule as it is",
      "The next supervisor expects you until 3.",
      "Check the original agreement",
      "Show the schedule to the supervisor",
      "They notice the old time.",
      "The agreed end time is 2.",
      "You check the corrected schedule together."
    ]
  );

  task(
    "work",
    "stock",
    "Restock a shelf",
    "Shelf target · 8 boxes. On shelf · 3 boxes. Stock cart · 6 boxes.",
    "Subtract what is already on the shelf from the target.",
    "Can you show me how many spaces are open?",
    [
      "How many boxes should you move to the shelf?",
      "Move 5 boxes",
      "The shelf has 8. One remains on the cart.",
      "Move all 6 boxes",
      "The shelf would have 9, one too many.",
      "Count the empty spaces",
      "Ask a coworker to count with me",
      "They point to five spaces.",
      "Eight minus three is five.",
      "Together you fill all eight spaces."
    ],
    [
      "A shopper takes two boxes. One box remains on your cart.",
      "Add the last box and report one short",
      "Seven are on the shelf. The team knows one more is needed.",
      "Mark the shelf full",
      "There are only six on the shelf now.",
      "Count after the sale",
      "Ask for a stock check",
      "A coworker confirms six on the shelf and one on the cart.",
      "You can reach seven with this cart.",
      "You both record one more box needed."
    ],
    [
      "A coworker finds a crushed box on the full shelf. Damaged boxes go to the returns bin.",
      "Replace it with the last good box",
      "You place the damaged box in returns. The shelf has eight good boxes.",
      "Hide it behind other boxes",
      "The damaged item is still on sale.",
      "Check the returns rule",
      "Ask where returns go",
      "Your coworker shows the returns bin.",
      "One good box is still on the cart.",
      "You replace the damaged box together."
    ]
  );

  task(
    "work",
    "priority",
    "Handle competing requests",
    "Supervisor’s plan · Finish pickup bags by 11. Sort mail after pickups.",
    "When two tasks conflict, check which comes first and tell the other person.",
    "I’m working on pickups. Which job comes first?",
    [
      "At 10:50 a coworker asks for help sorting mail.",
      "Explain the pickup deadline",
      "Your coworker says the mail can wait.",
      "Stop packing without telling anyone",
      "The pickup bags may be late.",
      "Look at the written order",
      "Check priorities with my supervisor",
      "The supervisor says to finish pickups first.",
      "Pickup bags come first.",
      "Your supervisor helps you finish the bags."
    ],
    [
      "One pickup bag has no name tag. The driver arrives.",
      "Hold that bag and check the list",
      "You find the missing tag before release.",
      "Guess who gets the bag",
      "Two customers have similar orders.",
      "Compare order numbers",
      "Ask the lead for a second check",
      "The lead finds the matching number.",
      "The list has a matching tag.",
      "You label the bag together before release."
    ],
    [
      "The mail cart arrives while your supervisor finishes the last pickup.",
      "Confirm I can switch to mail",
      "Your supervisor hands off the mail task.",
      "Disappear without an update",
      "Your coworker is unsure who is sorting.",
      "Review the handoff",
      "Ask who owns the next task",
      "The supervisor assigns you the mail.",
      "Pickups are covered now.",
      "You and the coworker divide the mail."
    ]
  );

  task(
    "work",
    "handoff",
    "Give a shift handoff",
    "Packing log · 12 kits requested. 9 complete. Waiting for more tape.",
    "Tell the next person what is done, what is left and what is blocking the work.",
    "Nine are done. Three need tape.",
    [
      "The next worker asks how many kits are unfinished.",
      "Report 3 left",
      "The worker puts three kits aside.",
      "Report 9 left",
      "Nine is the number completed.",
      "Subtract the finished kits",
      "Count with my coworker",
      "Together you count three open kits.",
      "Twelve minus nine is three.",
      "You mark three kits unfinished together."
    ],
    [
      "The worker asks why the kits are open.",
      "Explain that tape ran out",
      "The worker requests tape.",
      "Say the job is finished",
      "The three kits are still open.",
      "Check the supply note",
      "Read the log with the worker",
      "It says waiting for tape.",
      "Tape is blocking the last step.",
      "You flag the supply request together."
    ],
    [
      "Your coworker brings tape and finishes two more kits.",
      "Update the log to 11 done and 1 left",
      "The next worker knows one kit remains.",
      "Leave the old total",
      "The log still says three are open.",
      "Add the two new kits",
      "Ask for a recount",
      "You count eleven closed kits.",
      "Only one is still open.",
      "You update the log together."
    ]
  );

  // Everyday community decisions, with a change after the first agreement.
  add(
    "social",
    "appointment",
    "Reschedule an appointment",
    "Appointment card · Thursday 3 pm. The last ride home leaves at 3:15.",
    "Check both arrival and return times. You can request written confirmation.",
    "What earlier appointments do you have?",
    {
      start: ask(
        "Your visit takes 30 minutes. You want time to reach your ride.",
        ["Ask for an earlier time", "early", "The receptionist offers Thursday at 1."],
        ["Check for another ride", "ride", "The next ride is Friday."]
      ),
      early: ask(
        "You have class until 12:45. Travel takes 30 minutes.",
        ["Ask about another day", "friday", "Friday at 10 is available."],
        ["Accept 1 pm", "late", "You could not arrive before 1:15."]
      ),
      late: ask(
        "You notice the overlap before you hang up.",
        ["Explain the conflict", "friday", "The receptionist finds a Friday opening at 10."],
        ["Keep looking later", "hold", "The office asks you to call back."]
      ),
      ride: ask(
        "The office has a Friday opening at 10. Your ride arrives at 9:45.",
        ["Choose Friday", "friday", "You can get there before 10."],
        ["Check my other plans first", "hold", "No new time is booked yet."]
      ),
      friday: end("Friday at 10 works."),
      hold: end("You still need a new time.")
    }
  );
  follow("appointment", {
    friday: [
      "Your confirmation says Thursday at 10.",
      "Point out the wrong day",
      "The receptionist corrects it to Friday.",
      "Ask for another copy",
      "A new card lists Friday at 10.",
      "Read back Friday at 10",
      "The office confirms the appointment.",
      "Show the new card to my driver",
      "Your driver confirms the pickup."
    ],
    hold: [
      "The receptionist asks about the original appointment.",
      "Ask to cancel Thursday",
      "They confirm it is canceled.",
      "Ask when I can call back",
      "The desk opens tomorrow at 9.",
      "Write down the cancellation",
      "You still need to book a new visit.",
      "Set a reminder to call",
      "You plan to check both appointments tomorrow."
    ]
  });
  add(
    "social",
    "return",
    "Return a damaged purchase",
    "Receipt · Lamp $12. Store policy · Return with receipt within 14 days. Purchased 5 days ago.",
    "Describe what happened. Check whether you want a refund or a replacement.",
    "This lamp arrived cracked. What are my options?",
    {
      start: ask(
        "You open the box at home. The lamp is cracked.",
        ["Bring the lamp and receipt", "desk", "The clerk checks the date."],
        ["Contact the store first", "call", "The clerk asks for your receipt number."]
      ),
      call: ask(
        "You cannot find the email. You have the paper receipt.",
        ["Read the number from the paper", "desk", "The number matches the sale."],
        ["Ask to bring it in", "visit", "You bring the receipt to the counter."]
      ),
      visit: ask(
        "The counter is crowded.",
        ["Wait in the quieter line", "desk", "A clerk checks the receipt."],
        ["Ask about returning later", "later", "The clerk writes the opening hours down."]
      ),
      desk: ask(
        "The clerk can replace it or return the money.",
        ["Ask for my $12 back", "refund", "The clerk opens the refund screen."],
        ["Ask for another lamp", "replace", "They check the shelf for the same lamp."]
      ),
      refund: end("You chose a refund."),
      replace: end("You chose a replacement."),
      later: end("You have nine days left in the return window.")
    }
  );
  follow("return", {
    refund: [
      "The screen shows $10.",
      "Show the $12 receipt",
      "The clerk corrects the amount.",
      "Ask for an explanation",
      "The clerk checks the sale and sees a $2 difference.",
      "Confirm the new total",
      "The refund is $12.",
      "Request the corrected receipt",
      "You get a copy showing $12."
    ],
    replace: [
      "Only the display lamp is left.",
      "Ask to inspect it",
      "There is a scratch on its base.",
      "Ask about new stock",
      "A new shipment arrives Friday.",
      "Decline the scratched lamp",
      "The clerk offers a refund.",
      "Request a hold until Friday",
      "A new lamp will be set aside."
    ],
    later: [
      "You can return in two days or next month.",
      "Plan a visit in two days",
      "That is within the return window.",
      "Ask about quieter hours",
      "The clerk recommends tomorrow morning.",
      "Keep the receipt with the box",
      "You have both items ready.",
      "Plan for tomorrow morning",
      "You choose a quieter time."
    ]
  });
  add(
    "social",
    "neighbor",
    "Talk about noise at home",
    "Apartment · Music next door is keeping you awake. The building has a staffed front desk.",
    "You can choose how to communicate. You do not have to approach a neighbor.",
    "The music is keeping me awake. Could you turn it down?",
    {
      start: ask(
        "You want a quieter room. Which option feels comfortable?",
        ["Message the front desk", "desk", "Staff ask what you can hear."],
        ["Text my neighbor", "neighbor", "Your neighbor asks if it is the music or the TV."]
      ),
      desk: ask(
        "What would you tell staff?",
        ["Describe the music and the time", "help", "Staff offer to contact the neighbor."],
        ["Ask for help writing it down", "help", "You describe the sound with support."]
      ),
      neighbor: ask(
        "You hear a loud bass beat.",
        ["Ask to turn down the bass", "quiet", "The bass stops."],
        ["Ask the front desk to help instead", "help", "Staff offer to handle it."]
      ),
      help: end("The desk contacts your neighbor."),
      quiet: end("You can rest now.")
    }
  );
  follow("neighbor", {
    help: [
      "Staff ask whether you want a follow-up call.",
      "Request a text instead",
      "They can message you in ten minutes.",
      "Decline a call",
      "Staff explain how to reach them again.",
      "Confirm text works",
      "You can keep the phone on silent.",
      "Save the desk number",
      "You can contact the desk if the noise returns."
    ],
    quiet: [
      "The next day the neighbor asks about future music.",
      "Discuss quiet hours",
      "They suggest headphones after 9.",
      "Ask to use messages",
      "They agree to text before having guests.",
      "Agree on a time",
      "You both know the plan.",
      "Confirm my preference",
      "You can answer by text."
    ]
  });

  // The first step can go another way (practice-paths.js).
  const node = typeof module !== "undefined";
  return {
    tracks,
    stories: (node ? require("./story-paths.js") : storyPaths).grow(stories, node ? require("./practice-paths.js") : practicePaths)
  };
})();
if (typeof module !== "undefined") module.exports = studentSituations;
