/** letter-builder.js — Build a short letter from pictures and sentence starters (roadmap items 160 and 166). It never sends anything. */
const letterKit = (() => {
  "use strict";
  const TEXT = 160;
  /** One person to write to, frozen: who they are, how to greet them, the problems and the wishes to pick from. */
  const w = (id, name, pic, hello, problems, wants) =>
    Object.freeze({ id, name, pic, hello, problems: Object.freeze(problems), wants: Object.freeze(wants) });
  const who = Object.freeze([
    w(
      "landlord",
      "My landlord",
      "🏢",
      "Hello,",
      [
        ["🚰", "The sink in my kitchen leaks."],
        ["🌡️", "The heat does not work."],
        ["🔑", "The lock on my door is broken."],
        ["🔊", "It is very loud next door at night."]
      ],
      [
        ["🔧", "Please fix it this week."],
        ["📅", "Please tell me what day you will come."],
        ["✉️", "Please write back so I know you got this."]
      ]
    ),
    w(
      "boss",
      "My boss",
      "💼",
      "Hi,",
      [
        ["📅", "I would like to change my hours."],
        ["🎧", "It is hard for me to work when it is loud."],
        ["📝", "I forget long directions."],
        ["🩺", "I have a doctor’s visit."]
      ],
      [
        ["🕐", "May I have Friday off?"],
        ["🎧", "May I wear headphones at work?"],
        ["📋", "Please give me directions in writing."],
        ["💬", "May we talk for ten minutes this week?"]
      ]
    ),
    w(
      "program",
      "My program or agency",
      "🏠",
      "Hello,",
      [
        ["😕", "I don’t like how my days are planned."],
        ["🧑‍🤝‍🧑", "I want to choose who supports me."],
        ["🚐", "My ride is often late."],
        ["🔒", "Someone goes into my room without asking."]
      ],
      [
        ["📅", "I want to help plan my week."],
        ["🗣️", "I want a meeting about this."],
        ["🙋", "I want to know how to make a complaint."],
        ["🚪", "Please knock and wait for me to say yes."]
      ]
    ),
    w(
      "town",
      "A town leader",
      "🏛️",
      "Dear town leader,",
      [
        ["🚌", "The bus does not come on Sundays."],
        ["🛣️", "The sidewalk on my street is broken."],
        ["🚦", "The crossing light is too fast for me."],
        ["🚪", "The library door is hard to open."]
      ],
      [
        ["🔧", "Please fix it, so everyone can use it."],
        ["🗣️", "I would like to speak at a meeting."],
        ["✉️", "Please tell me what you plan to do."]
      ]
    ),
    w(
      "doctor",
      "My doctor’s office",
      "🩺",
      "Hello,",
      [
        ["📄", "I don’t understand the letter you sent."],
        ["⏳", "I need more time at my visits."],
        ["💊", "I have a question about my medicine."]
      ],
      [
        ["🖼️", "Please send it in easy words or pictures."],
        ["📅", "Please book a longer visit for me."],
        ["📞", "Please call me and my support person."]
      ]
    )
  ]);
  const thanks = Object.freeze([
    ["🙏", "Thank you for your time."],
    ["😊", "Thank you for your help."],
    ["👂", "Thank you for listening."]
  ]);
  /** Text made safe and cut to size; anything that isn't text becomes empty. */
  const text = v =>
    typeof v === "string"
      ? v
          .replace(/[\u0000-\u001f<>]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, TEXT)
      : "";
  /** Ends own words with a full stop, so every mix reads as sentences. */
  const sentence = v => {
    const t = text(v);
    return t ? t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? "" : ".") : "";
  };
  /** Match the recipient to the list of example lines. */
  const recipient = parts => who.find(x => x.id === parts.who) || who[0];
  /** Only lines picked for this person, in their original order, then any words the writer adds. */
  const lines = (list, picked, own) => [...list.map(x => x[1]).filter(t => (picked || []).includes(t)), sentence(own)].filter(Boolean);
  /** Requests are independent of the optional reason. */
  const requests = parts => lines(recipient(parts).wants, parts.wants, parts.ownWant);
  /** Use this same selection in the preview, speech, clipboard and printout. */
  function letter(parts) {
    const to = recipient(parts);
    return [
      to.hello,
      parts.hideReason ? "" : lines(to.problems, parts.problems, parts.ownProblem).join(" "),
      requests(parts).join(" "),
      thanks.some(t => t[1] === parts.thanks) ? parts.thanks : "",
      text(parts.name).slice(0, 40)
    ].filter(Boolean);
  }
  /** This pretend reply only confirms receipt. The writer chooses which outstanding request, if any, to repeat. */
  const unanswered = parts => requests(parts).filter(t => t !== "Please write back so I know you got this.");
  /** A follow-up can repeat only one unanswered line from this draft. */
  function followUp(parts, request) {
    if (!unanswered(parts).includes(request)) return [];
    return [recipient(parts).hello, "Thanks for writing back. I still have this request.", request];
  }
  return { TEXT, who, thanks, sentence, letter, requests, unanswered, followUp };
})();
if (typeof module === "object" && module.exports) module.exports = letterKit;
