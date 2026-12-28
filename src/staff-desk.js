/** staff-desk.js — Facts, notes and roles: seven hands-on tasks for staff (roadmap items 427, 429, 430, 432, 436, 437, 448 and 449).
 * `sort` puts one line at a time where it belongs; `pick` fixes a note line by line; `plan` changes a plan and keeps every version.
 * Nothing here is scored or saved. People and situations are made up. Translations: staff-lang-support.js. */
const staffDesk = (() => {
  "use strict";
  /** Lines: [text, the group it belongs to, why]. */
  const sort = (id, setting, person, title, about, groups, lines, done, sheet) => ({
    kind: "sort",
    id,
    setting,
    person,
    title,
    about,
    groups,
    lines,
    done,
    ...(sheet ? { sheet } : {})
  });
  /** Steps: [what happens, [[words, what it leads to, good?], …], the line it adds]. */
  const steps = (kind, id, setting, person, title, about, list, done, first) => ({
    kind,
    id,
    setting,
    person,
    title,
    about,
    /** Each step of a desk task: the question, the ways to answer with why (and which is good), and the line it adds. */
    steps: list.map(([ask, ways, line]) => ({
      ask,
      ways: ways.map(([label, why, good]) => ({ label, why, ...(good ? { good: true } : {}) })),
      line
    })),
    done,
    ...(first ? { first } : {})
  });
  const tasks = Object.freeze([
    sort(
      "seen",
      "kitchen",
      "Rosa",
      "Saw it, was told it, or guessed it?",
      "Seven lines from one day with Rosa. Which ones belong in a note as facts?",
      ["I saw or heard it", "Someone told me", "It’s a guess"],
      [
        ["Rosa left half of her lunch.", 0, "You can see half a lunch."],
        ["Rosa didn’t eat because she is sad.", 2, "You can’t see why. Write what she did and said."],
        ["Dana says that Rosa slept badly.", 1, "Good to know. Write down who told you."],
        ["Rosa said, “My tooth hurts.”", 0, "Her own words, in quotes."],
        ["Rosa was difficult all day.", 2, "“Difficult” is an opinion. What did she do?"],
        ["Her sister said on the phone that Rosa hates soup.", 1, "It may be true. It still came from her sister, not from Rosa."],
        ["At 1:10, Rosa put her hand on her cheek.", 0, "A time, and what she did."]
      ],
      "Put the facts together: half a lunch, a hand on her cheek, “My tooth hurts.” Now someone can call the dentist."
    ),
    sort(
      "roles",
      "kitchen",
      "Walt",
      "Is this mine to do?",
      "Seven things come up in one shift with Walt. Who does what?",
      ["I do this now", "I call the nurse or my supervisor", "Walt decides"],
      [
        ["“Can you cut this pill in half?” asks Walt.", 1, "A nurse or pharmacist has to say if that pill can be cut."],
        ["Walt wants to wear his green hat to church.", 2, "It’s his hat, and his head."],
        ["There’s water on the kitchen floor.", 0, "Dry it now. If it comes back, tell your supervisor."],
        ["Walt’s brother asks for Walt’s bank papers.", 1, "Don’t hand them over. Walt has a say, and your agency has rules for this."],
        ["Walt wants to stop using his walker.", 1, "Ask him why, and listen. Then the nurse or a therapist looks at it with him."],
        ["Walt wants the window open. You feel cold.", 2, "It’s his home. You can put on a sweater."],
        ["Walt’s sandwich isn’t cut the way his dining plan says.", 0, "The plan already says how. Cut it before he eats."]
      ],
      "When you don’t know whose job it is, say, “I’ll find out,” and call."
    ),
    sort(
      "around",
      "home",
      "Andre",
      "What could change around him?",
      "On Tuesdays, Andre gets up in the middle of dinner and leaves. The team wrote down what they saw. What could change?",
      ["The place", "How we talk", "What he likes"],
      [
        ["The dishwasher runs during dinner.", 0, "Run it later, and see what happens."],
        ["Three people ask him questions while he eats.", 1, "One person, one question."],
        ["Tuesday is fish night.", 2, "Ask what he would like to eat."],
        ["His chair is by the door. People squeeze past him.", 0, "Ask if he wants a different seat."],
        ["When he stands up, someone says, “Sit down!”", 1, "Try, “Are you done, or do you want more?”"],
        ["He comes back when there’s music.", 2, "Ask if he wants music at dinner."]
      ],
      "None of this says why Andre leaves. Change one thing, ask him, and look again."
    ),
    sort(
      "after-fall",
      "home",
      "Walt",
      "After a fall: what comes when?",
      "Walt slipped on a rug and hit his head. He seems confused.",
      ["Right now", "Before I go home", "Someone else decides"],
      [
        ["Stay with Walt and ask where it hurts", 0, "The person comes first."],
        ["Call 911", 0, "A hit to the head and confusion can’t wait."],
        ["Write what I saw and heard, with times", 1, "Today, while you still remember it."],
        ["Decide what the injury is", 2, "That’s for the medical team. You tell them what you saw."],
        ["Note where the rug was, then take it away", 1, "The next fall is the one you can prevent."],
        ["Decide if Walt gets a new walker", 2, "A therapist looks at that with Walt. You can ask for the visit."]
      ],
      "Care first, then the supervisor, then the facts on paper. If you think someone was neglected or hurt on purpose, your state may say that you have to report it yourself."
    ),
    sort(
      "handover",
      "office",
      "Lee",
      "Hand over the shift",
      "Your shift ends in ten minutes. Sort what you know about Lee’s day. Then read your handoff before you say it.",
      ["I saw or heard it", "Someone told me", "Still open"],
      [
        ["Lee ate all of his lunch.", 0, "You were there."],
        ["Lee’s ride comes at 4:30, says Dana.", 1, "Say that it’s from Dana."],
        ["Nobody has called the dentist back.", 2, "Someone has to do it. Say who."],
        ["“I want to call my friend tonight,” said Lee.", 0, "Pass on his words, not only the tasks."],
        ["The pharmacy said that the new cream comes tomorrow.", 1, "Write who you talked to and when."],
        [
          "Lee has a scratch on his left hand. Nobody knows how he got it.",
          2,
          "Say both: what you see, and that nobody knows how. It goes in a report, too."
        ]
      ],
      "Now the next person knows what is sure, what isn’t, and what to do first.",
      true
    ),
    steps(
      "pick",
      "late-note",
      "office",
      "Pat",
      "Fix a note the honest way",
      "Notes have mistakes. What matters is that everyone can see what changed.",
      [
        [
          "You wrote, “Walt fell at 4:15.” It was 5:14. What do you do?",
          [
            [
              "Draw one line through it, so it can still be read. Add 5:14, today’s date and my initials",
              "Anyone can see what changed, when, and who did it.",
              true
            ],
            ["Cover it with white tape", "A hidden mistake can look like a lie."],
            ["Throw the page away and write a new one", "The first page is part of the record."]
          ],
          "5:14 PM: Walt fell in the hall. (I first wrote 4:15. Corrected today.)"
        ],
        [
          "You left something out yesterday. Walt said, “The rug moved.”",
          [
            ["Squeeze it into yesterday’s note", "That’s backdating. It looks as if you wrote it yesterday."],
            ["Write a late entry with today’s date", "It says when it happened and when you wrote it.", true],
            ["Leave it. It’s too late", "Late and honest is better than missing."]
          ],
          "Late entry, written today about yesterday: Walt said, “The rug moved.”"
        ],
        [
          "Pat saw the fall, too. “Can you write my part?” asks Pat.",
          [
            ["“You saw it, so you write it. I’ll wait.”", "Each person writes what that person saw.", true],
            ["Write it and sign for Pat", "Nobody signs for anyone else."],
            ["Write it as if I saw it", "You didn’t see it."]
          ],
          "Pat wrote a separate note about what Pat saw."
        ]
      ],
      "Agencies and computer systems each have their own steps. The idea stays the same: nothing is hidden."
    ),
    steps(
      "plan",
      "versions",
      "kitchen",
      "Lena",
      "Change a plan, keep the old one",
      "Lena is learning to make lunch. Plans change when the person changes them. Nothing gets erased here.",
      [
        [
          "On her board, Lena taps “friend” and “eat.”",
          [
            ["Ask, “Do you want to make lunch for a friend?”", "Lena taps “yes.” Now it’s her goal.", true],
            ["Keep the plan. The team already agreed to it", "Lena stops coming to the kitchen. You can still ask."]
          ],
          "On Fridays, Lena makes lunch for Omar."
        ],
        [
          "Lena does every step but one. She can’t open the jar.",
          [
            ["Try a jar opener together", "Same goal. Only the way to help changes.", true],
            ["Open the jar for her every time", "That works today. It also means that she needs you each time."]
          ],
          "Same goal, with a jar opener."
        ],
        [
          "In May, Lena taps “stop.”",
          [
            ["Take the plan down and throw it away", "Stopping is fine. Keep the page, so that you can see what worked."],
            ["Ask what she wants to stop: Fridays, cooking or the help", "She taps “Friday.” She wants to pick the day.", true]
          ],
          "Lena picks the day, and who comes."
        ]
      ],
      "The old versions stay. They show who asked for each change, and why.",
      "Lena makes her own sandwich on weekdays."
    )
  ]);
  const find = id => tasks.find(t => t.id === id) || null;
  /** The lines of a finished sorting task, by group. */
  const grouped = task => task.groups.map((name, g) => ({ name, lines: task.lines.filter(l => l[1] === g).map(l => l[0]) }));
  return { tasks, find, grouped };
})();
if (typeof module === "object" && module.exports) module.exports = staffDesk;
