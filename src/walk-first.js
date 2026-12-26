/**
 * walk-first.js — Twenty-six staff courses offer a picture trip to walk through first, making every choice yourself. When someone comes
 * back, one question links what just happened to the way they support people. It is an offer: no course waits for it, and the answer
 * isn't asked for or kept. The trip stays in English, like the whole player side.
 * To add one: the course's id, the trip's tile (doors.js) and what opens it, and, if one round fits best, its number from 0.
 * Both lines need a row in staff-lang-walk.js. Nobody is asked to act out a disability, so My talker is broken isn't here.
 */
const walkFirst = (() => {
  "use strict";
  const trip = (tile, title, open, ask, about, round) => Object.freeze({ tile, title, open, ask, about, round });
  const courses = Object.freeze({
    "doctor-visits": trip(
      "check-in",
      "Check in for a visit",
      "openCheckIn",
      "Who did Dana talk to at the desk?",
      "She talked to you. When you go with someone, stand to the side, so that people talk to them."
    ),
    "job-coach": trip(
      "first-shift",
      "Start my shift",
      "openFirstShift",
      "How did it feel to ask Sofia to show you?",
      "Everyone asks at a new job. Give the person time to ask their boss themselves.",
      1
    ),
    "personal-care": trip(
      "haircut",
      "A haircut my way",
      "openHaircut",
      "How could you tell Tomas to stop?",
      "A word, a raised hand or a card can mean stop. Before you help someone wash or dress, agree on a signal. Stop as soon as they use it.",
      1
    ),
    mealtime: trip(
      "order-counter",
      "Order at the counter",
      "openOrder",
      "What would you like Morgan to do while you decide?",
      "Read the dining plan before you go out. Give the person time to ask questions and choose food that fits their plan."
    ),
    "money-help": trip(
      "pay-checkout",
      "At the checkout",
      "openPayCheckout",
      "What did you need while other people waited?",
      "Maybe only time. Stand beside the person, and let them pay."
    ),
    scams: trip(
      "strange-call",
      "A strange call",
      "openStrangeCall",
      "What did you want to hear after you told someone?",
      "Say that first, before you ask any questions.",
      2
    ),
    "stepping-back": trip(
      "elevator",
      "Take the elevator",
      "openElevator",
      "When might someone have pressed a button for you?",
      "Leave the choice with the person. Ask before you reach for a button."
    ),
    transport: trip(
      "ride-bus",
      "Ride the bus",
      "openRideBus",
      "What told you your stop was next?",
      "Look or listen for the next stop together. Let the rider decide when to ring the bell."
    ),
    teaching: trip(
      "laundromat",
      "At the laundromat",
      "openLaundryTrip",
      "Which step would you have wanted someone to show you?",
      "Each person has a different one. Ask, and show only that step."
    ),
    inclusion: trip(
      "join-in",
      "Join a group",
      "openJoinIn",
      "Did you watch first, or go right over?",
      "Both are ways to join in. Ask the person which one they want today."
    ),
    relationships: trip(
      "join-in",
      "Join a group",
      "openJoinIn",
      "Which answer to the hug was right?",
      "All three. And tomorrow the same person may give a different one.",
      2
    ),
    "social-media": trip(
      "should-answer",
      "Should I answer?",
      "openShouldAnswer",
      "What did you want to decide about your picture?",
      "If it gets posted, who sees it and when it comes down. The people you support decide that about theirs.",
      2
    ),
    decisions: trip(
      "plan-meeting",
      "At my plan meeting",
      "openPlanMeeting",
      "What would help you before you sign something?",
      "It may be time, easy words or someone to read it with. Ask the person what helps them.",
      2
    ),
    deescalation: trip(
      "loud-work",
      "Too loud at work",
      "openLoudWork",
      "What helps you when it’s too much?",
      "It may be quiet, with nobody asking questions. On a calm day, ask the person what helps them. Do that first when it’s too much.",
      2
    ),
    sensory: trip(
      "loud-work",
      "Too loud at work",
      "openLoudWork",
      "What would you want Pat to ask you?",
      "Ask what is too much, and believe the answer. Someone else may not notice it at all."
    ),
    "support-plan": trip(
      "plan-meeting",
      "At my plan meeting",
      "openPlanMeeting",
      "What would you want Drew to do at your next meeting?",
      "Before the meeting, ask the person what they would like to say. At the meeting, let them answer first."
    ),
    communication: trip(
      "interview-day",
      "The day of my interview",
      "openInterviewDay",
      "What would have made Pat’s first question easier?",
      "Ask one thing at a time. Then wait, and let the person answer in their own way.",
      1
    ),
    boundaries: trip(
      "lend-money",
      "Can I borrow some money?",
      "openLendMoney",
      "How could you answer Alex if you were working as support staff?",
      "In the activity, Alex is your friend. At work, don’t lend or borrow money. Ask what else might help.",
      1
    ),
    "assistive-tech": trip(
      "lost-phone",
      "Where is my phone?",
      "openLostPhone",
      "What could help you get home without your phone?",
      "A phone may hold someone’s words as well as numbers. Ask what they want to use if it’s lost. Try it together.",
      1
    ),
    "tech-help": trip(
      "share-screen",
      "Can they see my screen?",
      "openShareScreen",
      "What would you like someone to do when they see a private message of yours?",
      "Maybe look away, and not ask about it. Do the same when you help with someone’s phone.",
      1
    ),
    "person-centered": trip(
      "fair-day",
      "A day at the fair",
      "openFairDay",
      "What would you like a friend to do when you’re tired and they want to stay?",
      "Two people can want different things. Ask each person what they want before you plan for the group.",
      2
    ),
    privacy: trip(
      "my-door",
      "Someone’s at my door",
      "openMyDoor",
      "What do you want someone to do after they knock?",
      "A knock is a question. Wait for the answer, and take “not now” as one, too.",
      1
    ),
    mobility: trip(
      "let-me-try",
      "Let me try first",
      "openLetMeTry",
      "How would you want someone to offer you help?",
      "Maybe with a question, and time to answer. Ask before you touch a person, and before you touch their wheelchair, walker or cane.",
      1
    ),
    "staff-changes": trip(
      "other-helper",
      "I need a different helper",
      "openOtherHelper",
      "What would you want to ask someone before they help you?",
      "Ask the person what they want to know. If they’d like to, let them meet a new worker before the first day.",
      2
    ),
    "fire-safety": trip(
      "smoke-alarm",
      "The smoke alarm",
      "openSmokeAlarm",
      "What would make it easier to leave right away?",
      "It helps to have gone that way before. Practice it with the person, at their pace, and agree on a place to meet.",
      1
    ),
    "emergency-prep": trip(
      "elevator",
      "Take the elevator",
      "openElevator",
      "What helped you while you waited for help?",
      "A clear next step, and knowing that someone was coming. Say both out loud.",
      2
    )
  });
  return { courses, for: id => (Object.hasOwn(courses, id) ? courses[id] : null) };
})();
if (typeof module === "object" && module.exports) module.exports = walkFirst;
