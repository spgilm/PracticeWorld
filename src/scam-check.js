/**
 * scam-check.js — Real or scam? (roadmap item 133). Thirty made-up messages. A trick shows at least two clues; a real
 * one shows none. "Not sure" is always a good answer. All names and companies are invented.
 */
const scamCheck = (() => {
  "use strict";
  const clues = Object.freeze({
    hurry: "It says to hurry.",
    prize: "It says you won something.",
    giftcard: "It asks for gift cards.",
    link: "It has a strange link.",
    secret: "It asks you to keep a secret.",
    code: "It asks for a code or password.",
    money: "It asks for money or a fee.",
    scare: "It tries to scare you.",
    unknown: "You don’t know who sent it.",
    good: "It sounds too good to be true.",
    account: "It asks for your bank or card number.",
    lookalike: "The name is spelled a little wrong."
  });
  const kinds = Object.freeze({ mail: "Letter", email: "Email", text: "Text", call: "Phone call", popup: "Pop-up" });
  /** One message to sort, frozen: who it is from, what it says, and its clues. With clues it is a scam; without, it is real. */
  const m = (id, kind, from, text, ...found) =>
    Object.freeze({ id, kind, from, text, clues: Object.freeze(found), answer: found.length ? "scam" : "ok" });
  const messages = Object.freeze([
    m(
      "won-tv",
      "text",
      "A number I don’t know",
      "You WON a new TV! Tap here in 10 minutes: free-tv-winn.example",
      "prize",
      "hurry",
      "link",
      "unknown"
    ),
    m("dentist", "text", "Bright Smile Dental", "Reminder: your visit is Tuesday at 2:00. Reply C if you need to change it."),
    m(
      "bank-locked",
      "email",
      "Harbor Bnak",
      "Your account is LOCKED. Send us your password now to open it.",
      "code",
      "scare",
      "lookalike",
      "hurry"
    ),
    m("library-hold", "email", "Town Library", "The book you asked for is here. We will hold it for 7 days."),
    m(
      "grandson",
      "call",
      "A crying voice",
      "It’s me! I’m in jail. Send gift cards and don’t tell Mom!",
      "giftcard",
      "secret",
      "hurry",
      "scare"
    ),
    m("bus-change", "text", "City Bus", "Bus 12 will be 10 minutes late today because of road work."),
    m("virus", "popup", "WARNING!!!", "Your computer has 5 viruses! Call this number right now!", "scare", "hurry", "unknown"),
    m("job-shift", "text", "Walt (my boss)", "Can you work Saturday from 10 to 2? It’s okay to say no."),
    m(
      "package-fee",
      "text",
      "A number I don’t know",
      "Your package is waiting. Pay $1.99 here: post-ofice-pay.example",
      "money",
      "link",
      "lookalike",
      "unknown"
    ),
    m("electric-bill", "mail", "City Electric", "Your bill for May is $42.75. It is due on June 15."),
    m("work-home", "email", "Easy Money Jobs", "Make $900 a day at home! First, send $50 to start.", "good", "money", "unknown"),
    m("pharmacy", "text", "Main Street Pharmacy", "Your order is ready to pick up. We are open until 8."),
    m(
      "ssn",
      "call",
      "A man with an angry voice",
      "This is the government. Give me your number, or police will come today.",
      "scare",
      "hurry",
      "code"
    ),
    m("friend-lunch", "text", "Nia", "Lunch on Friday? I’m thinking tacos."),
    m(
      "dating-money",
      "text",
      "Sky, from an app",
      "I love you so much. I need $300 for my sick dog. Please don’t tell your family.",
      "money",
      "secret"
    ),
    m("center-closed", "email", "Community Center", "We are closed on Monday for the holiday. Music class is on Tuesday."),
    m("free-phone", "popup", "You are visitor 1,000,000", "Click for your FREE phone! Only 3 left!", "prize", "hurry", "good"),
    m("rent-notice", "mail", "Maple Apartments", "We will check the smoke alarms on Thursday between 9 and 12."),
    m(
      "benefits-call",
      "call",
      "A woman I don’t know",
      "I can get you more benefits. I just need your card number and PIN.",
      "account",
      "code",
      "unknown",
      "good"
    ),
    m("mom-call", "text", "Mom", "Call me when you’re home. Nothing’s wrong!"),
    m(
      "streaming",
      "email",
      "StreamFunn",
      "Your card did not work. Type your card number here: stream-funn.example",
      "account",
      "link",
      "lookalike"
    ),
    m("doctor-form", "mail", "Dr. Lee’s office", "Here is a form to fill out before your visit. Bring it with you."),
    m("charity", "call", "Help Puppies Fund", "Give us $100 in gift cards today, or the puppies won’t eat.", "giftcard", "scare", "hurry"),
    m("coop-coupon", "mail", "Corner Market", "This week: apples are $1 a pound. No card needed."),
    m(
      "boss-fake",
      "text",
      "“Your boss” from a new number",
      "I’m in a meeting. Buy 4 gift cards and send me the codes. Fast!",
      "giftcard",
      "code",
      "hurry",
      "unknown"
    ),
    m("coach", "email", "Robin, my job coach", "Here are my notes from today. Next time, let’s practice the interview."),
    m("lottery", "mail", "World Lottery Club", "You have won $2,000,000! Send $25 so we can mail your check.", "prize", "money", "good"),
    m("school", "text", "Adult Learning Center", "Your cooking class starts at 5:30 today, not 6:00."),
    m(
      "tech-help",
      "call",
      "“Computer Help Team”",
      "We saw a problem on your computer. Let us in, and pay $80.",
      "money",
      "scare",
      "unknown"
    ),
    m("vote-day", "mail", "Town Hall", "The road in front of your home will be closed on May 9.")
  ]);
  const choices = Object.freeze([
    ["ok", "Looks OK"],
    ["ask", "Not sure. Ask someone"],
    ["scam", "Scam"]
  ]);
  /** @returns {{ok:boolean,message:string,clues:string[]}} ok is always true for "ask". */
  function check(message, pick) {
    const found = message.clues.map(c => clues[c]);
    if (pick === "ask")
      return {
        ok: true,
        clues: found,
        message:
          message.answer === "scam"
            ? "Good choice. It was a trick, and asking would have kept you safe."
            : "Good choice. This one is real, and it never hurts to ask."
      };
    if (pick === message.answer)
      return {
        ok: true,
        clues: found,
        message:
          pick === "scam"
            ? "Yes, this is a scam. Don’t answer. Delete it."
            : "Yes, this one looks OK. It doesn’t ask for money, codes or secrets."
      };
    return {
      ok: false,
      clues: found,
      message:
        message.answer === "scam"
          ? "This one is a trick. Many smart people get fooled by it. Look at the clues."
          : "This one is real. It’s good to be careful, though."
    };
  }
  const tricked = Object.freeze([
    "Stop. Don’t send anything else.",
    "Tell someone you trust right away.",
    "Call your bank with the number on your card.",
    "Change your password if you shared it.",
    "Report it at reportfraud.ftc.gov, or ask someone to help you."
  ]);
  const find = id => messages.find(x => x.id === id);
  return { clues, kinds, messages, choices, check, tricked, find };
})();
if (typeof module === "object" && module.exports) module.exports = scamCheck;
