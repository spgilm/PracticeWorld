/** work-supports.js — Changes people ask for at work, each with words to say (roadmap item 166). Ideas are like those of the Job Accommodation Network (askjan.org). Not telling is a fine choice. */
const workSupports = (() => {
  "use strict";
  const groups = Object.freeze([
    ["learn", "Learning the job"],
    ["focus", "Noise and focus"],
    ["time", "Time and breaks"],
    ["body", "My body"],
    ["people", "People"]
  ]);
  const s = (id, group, pic, name, say, why) => Object.freeze({ id, group, pic, name, say, why });
  const list = Object.freeze([
    s("written", "learn", "📋", "Written steps", "Could I have the steps in writing?", "Then I can check them on my own."),
    s("pictures", "learn", "🖼️", "A picture list", "Could I use a list with pictures?", "I work faster when I can see each step."),
    s("show", "learn", "👀", "Show me first", "Could you show me one time first?", "I learn best when I watch."),
    s("coach", "learn", "🧑‍🏫", "A job coach", "Could my job coach come for the first weeks?", "Then I learn it right the first time."),
    s("one", "learn", "1️⃣", "One thing at a time", "Could I get one job at a time?", "I do each one well that way."),
    s("headphones", "focus", "🎧", "Headphones", "Could I wear headphones?", "I make fewer mistakes when it’s quiet."),
    s("spot", "focus", "🪑", "A quieter spot", "Could I work in a quieter spot?", "I can focus there."),
    s("lights", "focus", "💡", "Softer lights", "Could I turn off the light over my desk?", "Bright lights give me a headache."),
    s("same", "focus", "🔁", "The same tasks each day", "Could my tasks stay the same each day?", "I’m at my best when I know the plan."),
    s("warn", "time", "🔔", "A heads-up before a change", "Could you tell me before things change?", "Then I’m ready for it."),
    s("breaks", "time", "☕", "Short breaks", "Could I have a few short breaks?", "I come back ready to work."),
    s("start", "time", "🕙", "A later start", "Could I start at 10?", "My bus gets here at 9:45."),
    s("hours", "time", "📅", "The same hours each week", "Could my hours be the same each week?", "Then I can plan my rides."),
    s("timer", "time", "⏲️", "A timer", "Could I use a timer on my phone?", "It helps me come back from a break on time."),
    s("sit", "body", "💺", "A chair", "Could I sit for some of my shift?", "My legs hurt when I stand all day."),
    s("cart", "body", "🛒", "A cart for heavy things", "Could I use a cart?", "Then I can move more, and I’m safe."),
    s("bathroom", "body", "🚻", "Bathroom breaks when I need them", "Could I go to the bathroom when I need to?", "It’s for my health."),
    s(
      "oneperson",
      "people",
      "🙋",
      "One person to ask",
      "Could I have one person to go to with questions?",
      "Then I always know who to ask."
    ),
    s("text", "people", "💬", "Messages in writing", "Could you text or email me?", "I remember it better when I can read it."),
    s("checkin", "people", "🗓️", "A weekly check-in", "Could we talk for five minutes each week?", "Then we fix small things early.")
  ]);
  const tellWho = Object.freeze(["My supervisor", "The person who hires people (human resources)"]),
    tellWhen = Object.freeze([
      "Before the interview, if I need help there",
      "When I get the job",
      "When something gets hard",
      "Never, if I don’t need a change"
    ]);
  /** The words to say, from the supports someone picked. */
  function request(ids) {
    const picked = list.filter(x => ids.includes(x.id)).slice(0, 3);
    return picked.length
      ? [
          "I’d like to talk about something that would help me do my job well.",
          ...picked.map(x => x.say + " " + x.why),
          "What do you think?"
        ]
      : [];
  }
  return { groups, list, tellWho, tellWhen, request, link: "https://askjan.org" };
})();
if (typeof module === "object" && module.exports) module.exports = workSupports;
