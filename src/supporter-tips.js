/** supporter-tips.js — Using PracticeWorld with someone, in ten minutes (roadmap item 188). Tips for before, during and after each kind
 * of activity, and eight ready-made plans. One idea runs through all of it: the person chooses, and can stop. */
const supporterTips = (() => {
  "use strict";
  const tip = (id, name, pic, before, during, after) => Object.freeze({ id, name, pic, before, during, after });
  const tips = Object.freeze([
    tip(
      "stories",
      "Stories",
      "📖",
      "Ask which story sounds useful today. Two choices are plenty.",
      "Let them pick the answer, even one you wouldn’t pick. The story shows what happens next.",
      "Ask, “Has that ever happened to you?” Then listen."
    ),
    tip(
      "trips",
      "Picture trips",
      "🗺️",
      "Let them pick a trip. Open Choose a round so they can start with the part they want.",
      "Wait while they choose. If a choice doesn’t fit, the picture stays and the words explain why. Give them time to try again.",
      "Ask, “Want to try one part together for real, like finding the bus stop?” They can say no."
    ),
    tip(
      "day",
      "My day",
      "🗓️",
      "Build the day together. They put things in order, and they can leave things out.",
      "Point to the picture, not to the person. Wait before you help.",
      "Ask what was the best part. Move or drop what didn’t work."
    ),
    tip(
      "games",
      "Games",
      "🎲",
      "Ask if they want to play alone, with you, or just watch.",
      "Play badly sometimes. Don’t point out the answer.",
      "Stop while it’s still fun. No one has to finish."
    ),
    tip(
      "town",
      "Places in town",
      "🏙️",
      "Pick a place they’re really going to visit this week.",
      "Let them walk around and look. Exploring counts.",
      "Go to the real place soon, and let them lead the way."
    ),
    tip(
      "talk",
      "Talk board and AAC",
      "💬",
      "Have the board open before they need it. Use it yourself, too.",
      "Point to words while you talk. Never make them say it again out loud.",
      "Ask which words are missing, and add them."
    ),
    tip(
      "work",
      "Jobs and pay",
      "💼",
      "Start with what they like, not with which jobs are open.",
      "Let mistakes happen here. It’s the safest place to make one.",
      "Write down one thing they did well, in their words, for an interview."
    ),
    tip(
      "money",
      "Money and shopping",
      "💵",
      "Use prices from stores they know.",
      "Give them time to count. Don’t reach for the money.",
      "Next time you shop, hand them the wallet and step back."
    ),
    tip(
      "phone",
      "Phone and internet",
      "📱",
      "Say that anyone can be tricked, you included.",
      "Ask, “What feels strange about this message?”",
      "Agree on one person to show a strange message to."
    ),
    tip(
      "health",
      "Health and calm",
      "🩺",
      "Pick a quiet time. Ask before you look at anything private.",
      "Answer questions with plain words. “I don’t know. Let’s ask the nurse” is fine.",
      "Ask what they want to tell the doctor themselves. Write it down together."
    ),
    tip(
      "make",
      "Art, music and cooking",
      "🎨",
      "Set things up, then sit back.",
      "Say what you see: “You used a lot of blue.” Don’t fix it.",
      "Ask where it should go: on the wall, to a friend, or in the bin."
    )
  ]);
  /** One ready-made plan for supporters, frozen: its routines, goals, stories and a talk to try. */
  const plan = (id, title, about, pic, scene, routines, goals, stories, talk) =>
    Object.freeze({ id, title, about, pic, scene, routines, goals, stories, talk });
  const plans = Object.freeze([
    plan(
      "new-job",
      "Getting ready for a new job",
      "Plan a calm first day. Open At work and try “Start my shift” to practice asking for help.",
      "💼",
      "office",
      ["get-dressed", "pack-lunch", "ready-work", "bus"],
      ["first-day", "ask-help-work"],
      ["skill-first-day", "skill-directions", "skill-coworker"],
      "What are you looking forward to? What are you worried about?"
    ),
    plan(
      "first-bus",
      "First bus trip",
      "Plan the stop and fare. Open Out and about. Try “Cross the street” or “Take the elevator” before “Ride the bus”.",
      "🚌",
      "street",
      ["bus"],
      ["ride-bus"],
      ["skill-missed-stop", "skill-bus-late", "skill-lost-place"],
      "Who would you call if you got lost? Is the number on your phone?"
    ),
    plan(
      "doctor",
      "A doctor’s visit",
      "Open Health and safety and try “Check in for a visit”. Practice asking a question or saying stop.",
      "🩺",
      "office",
      ["doctor"],
      ["doctor"],
      ["skill-doctor", "skill-show-pain"],
      "What do you want to tell the doctor? Do you want me in the room?"
    ),
    plan(
      "own-money",
      "Handling my own money",
      "Make a shopping list. Open Money and try “At the checkout” to practice paying and checking a receipt.",
      "💵",
      "store",
      ["grocery", "bank"],
      ["groceries", "pay-checkout"],
      ["skill-checkout", "skill-wrong-charge", "skill-gift-card-scam"],
      "What do you want to save for?"
    ),
    plan(
      "make-friend",
      "Making a friend",
      "Open People and try “Join a group”. Practice saying hello, hearing no or asking for space.",
      "🧑‍🤝‍🧑",
      "park",
      ["call-friend"],
      ["make-friends"],
      ["skill-new-friend", "skill-plan-invite", "skill-plan-yes-no"],
      "Who do you like spending time with? What could you do together?"
    ),
    plan(
      "move-out",
      "Moving to my own place",
      "Talk about chores, neighbors and rent. Open Out and about and try “At the laundromat”.",
      "🏠",
      "home",
      ["laundry", "dishes", "trash"],
      ["live-own"],
      ["skill-apt-rent", "skill-rent-day", "skill-roommate"],
      "What would you want in your own place? What help would you still want?"
    ),
    plan(
      "hard-week",
      "A hard week",
      "Fewer things to do, more things that help.",
      "🌧️",
      "home",
      ["breathe", "walk", "free-time"],
      ["calm"],
      ["skill-calm-plan-people", "skill-friend-upset"],
      "What helps when it’s hard? Who do you want near you? If someone may be in danger, call or text 988, or call 911."
    ),
    plan(
      "speak-up",
      "Speaking up",
      "My meeting, my choices, my rights.",
      "📣",
      "office",
      ["break"],
      ["my-rights"],
      ["skill-more-say", "skill-takes-over", "skill-rights-accommodation"],
      "What do you want to change? Who should hear it first?"
    )
  ]);
  /** Ten minutes, start to finish. */
  const ten = Object.freeze([
    ["1 minute", "Ask if now is a good time. No is a fine answer."],
    ["1 minute", "Offer two choices. Let them hold the device."],
    ["6 minutes", "Sit beside them, not across. Wait. Follow their lead."],
    ["1 minute", "Ask, “More, or done?” Stop when they say so."],
    ["1 minute", "Say one true thing you noticed. Skip “good job” for everything."]
  ]);
  const find = id => plans.find(p => p.id === id) || null;
  /** What a plan would add: only what isn't there yet, and never more than ten goals. */
  function diff(p, hasRoutine, goals, max = 10) {
    return {
      routines: p.routines.filter(id => !hasRoutine(id)),
      goals: p.goals.filter(id => !goals.includes(id)).slice(0, Math.max(0, max - goals.length))
    };
  }
  return { tips, plans, ten, find, diff };
})();
if (typeof module === "object" && module.exports) module.exports = supporterTips;
