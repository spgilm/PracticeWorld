/** my-ride.js — A ride ordered on a phone: finding the right van, saying no to the wrong one, and the way there. */
const myRideTrip = (() => {
  "use strict";
  const rounds = ["Which van is mine?", "Not my ride", "On the way", "The plan changed"];
  /** What the phone shows. The other van is the same color, so the plate is what tells them apart. A plate never breaks over two lines. */
  const mine = { driver: "Riley", plate: "KLM\u00a042" },
    other = "BTR\u00a070";
  const start = (round = 0) => ({ round, step: ["pick", "stop", "loud", "notice"][round] });

  /** `wheels`: the player's character uses a wheelchair, so the van has a ramp and the driver ties the chair down. */
  function view({ step, how, sound, ending }, wheels = false) {
    switch (step) {
      case "pick":
        return {
          words: "Your phone shows a blue van with the plate " + mine.plate + ". Two blue vans are here. Which one is yours?",
          choices: [
            ["mine", mine.plate, "The van with the plate " + mine.plate],
            ["other", other, "The van with the plate " + other]
          ],
          message: "Can you help me find this plate?"
        };
      case "ask":
        return {
          words: mine.plate + ". That’s the plate on your phone. For this ride, you’re Jo. Who is the driver here for?",
          choices: [
            ["who", "Ask", "Ask, who are you here for?"],
            ["card", "My card", "Show my card"],
            ["in", "Get in"]
          ],
          message: "Who are you here for?"
        };
      case "named":
        return {
          words: "“For Jo,” says Riley. The driver says your name. The van, the plate and the driver’s photo all match.",
          choices: [
            ["in", "Get in", wheels ? "Roll up the ramp" : "Get in the back"],
            ["time", "Wait", "Take a little more time"],
            ["skip", "No thanks", "Decide not to get in"]
          ],
          message: "I need a little more time, please."
        };
      case "belt":
        return {
          words: wheels
            ? "Riley ties your chair down with four straps. What’s next?"
            : "You sit in the back. There’s more room for you there. What’s next?",
          choices: [["buckle", "Seat belt", "Put on my seat belt"]],
          message: "Can you help me with my seat belt, please?"
        };
      case "stop":
        return {
          words: "A blue van stops next to you. “Your ride is here! Get in,” says the driver.",
          choices: [
            ["check", "My phone", "Look at my phone"],
            ["who", "Ask", "Ask, who are you here for?"],
            ["no", "No", "Say no, thanks"]
          ],
          message: "Who are you here for?"
        };
      case "checked":
        return {
          words: "Your phone says " + mine.plate + ". This van says " + other + ". It isn’t your ride.",
          choices: [
            ["no", "No", "Say no, thanks"],
            ["inside", "Go inside", "Go into the book shop"]
          ],
          message: "No, thanks. This isn’t my ride."
        };
      case "asked":
        return {
          words: "“For you, of course!” says the driver. He doesn’t say your name.",
          choices: [
            ["check", "My phone", "Look at my phone"],
            ["no", "No", "Say no, thanks"],
            ["inside", "Go inside", "Go into the book shop"]
          ],
          message: "What’s the name on your phone?"
        };
      case "pushy":
        return {
          words: "“Come on, I’m in a hurry!” says the driver. You don’t have to explain, and you don’t have to be polite.",
          choices: [
            ["inside", "Go inside", "Go into the book shop"],
            ["tell", "Tell Ines", "Tell Ines from the book shop"]
          ],
          message: "Someone wants me to get in his van. Can I stay with you?"
        };
      case "loud":
        return {
          words: "Riley is driving you to the library. The music is loud, and it hurts your ears.",
          choices: [
            ["down", "Turn it down", "Ask Riley to turn it down"],
            ["phones", "Headphones", "Put on my headphones"]
          ],
          message: "Can you turn the music down, please?"
        };
      case "private":
        return {
          words:
            (sound === "down" ? "“Sure,” says Riley, and turns it down. " : "You put on your headphones. ") +
            "“Do you live by yourself?” asks Riley.",
          choices: [
            ["keep", "Private", "Say, I’d rather not say"],
            ["talk", "Weather", "Talk about the weather"],
            ["quiet", "Nothing", "Say nothing"]
          ],
          message: "I’d rather not say."
        };
      case "turn":
        return {
          words:
            {
              keep: "“No problem,” says Riley.",
              talk: "“It’s warm today,” you say. Riley says so, too.",
              quiet: "You look out the window. That’s fine."
            }[how] + " Then Riley turns left. You always go right here.",
          choices: [
            ["ask", "Ask why", "Ask why we’re going left"],
            ["share", "Tell Dana", "Send Dana my trip"],
            ["out", "Stop", "Ask Riley to stop"]
          ],
          message: "Why are we going this way?"
        };
      // Round 4 (531, 534, 535): a new pickup door, a van that comes early and a stop at another entrance.
      case "notice":
        return {
          words:
            "Your phone has two notices. Yesterday’s says the front door. Today’s says the side door, on Elm Street. Where do you wait?",
          choices: [
            ["side", "Side door", "Wait at the side door, like today’s notice says"],
            ["front", "Front door", "Wait at the front door"]
          ],
          message: "Is my pickup at the side door today?"
        };
      case "early":
        return {
          words: "At the side door, a blue van with " + mine.plate + " is already here. It came 15 minutes early. You aren’t late.",
          choices: [
            ["who", "Ask", "Ask, who are you here for?"],
            ["rebook", "Rebook", "Call and book a later ride"],
            ["in", "Get in"]
          ],
          message: "Who are you here for?"
        };
      case "early-named":
        return {
          words: "“For Jo,” says Riley. “I’m early. I can wait until your time.”",
          choices: [
            ["in", "Get in", wheels ? "Roll up the ramp" : "Get in the back"],
            ["wait", "Wait", "Finish getting ready while Riley waits"],
            ["rebook", "Rebook", "Call and book a later ride"]
          ],
          message: "Can you wait until my pickup time, please?"
        };
      case "short":
        return {
          words: "Riley stops at the library’s back entrance. You booked the front door.",
          choices: [
            ["front", "Front door", "Ask for the front door I booked"],
            ["back", "Back is fine", "Get out at the back entrance"]
          ],
          message: "I booked the front door. Can you take me there, please?"
        };
      case "done":
        return {
          words: {
            skip: "You stay on the sidewalk. Riley drives away. You can decide about another ride later.",
            buckle: "Click. You’re on your way.",
            inside: "You wait in the book shop, where there are other people. The van drives away. Then Riley comes: " + mine.plate + ".",
            tell: "“Stay here with me,” says Ines. The van drives away. Then Riley comes: " + mine.plate + ".",
            ask: "“The bridge is closed today,” says Riley, and shows you the map. Now you know.",
            share: "Dana can see where you are. “I’ll meet you at the library,” she writes.",
            out: "Riley stops in front of the bank. You get out where there are other people, and call Dana.",
            rebook: "You book a later ride. Riley drives away. Nobody says you were late.",
            front: "“Sure,” says Riley, and drives around. The sign says Library · Front door.",
            back: "You get out at the back. The sign says Library · Back entrance."
          }[ending]
        };
    }
  }
  /** Three things only get a reason: the other plate, getting in before the name, and hurrying someone who waits. */
  function choose(state, id) {
    const { step, round } = state,
      go = (step, extra) => ({ state: { ...state, step, ...extra } }),
      stay = note => ({ state, note }),
      done = ending => go("done", { ending });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return stay(view(state).words);
    switch (step) {
      case "pick":
        return id === "mine" ? go("ask") : stay("That plate says " + other + ". Your phone says " + mine.plate + ".");
      case "ask":
        return id === "in" ? stay("Ask first. Your driver can tell you your name.") : go("named", { how: id });
      case "named":
        if (id === "skip") return done(id);
        return id === "in" ? go("belt") : stay("Take your time. Riley waits for you.");
      case "stop":
      case "checked":
      case "asked":
        return id === "inside" ? done(id) : go({ check: "checked", who: "asked", no: "pushy" }[id]);
      case "loud":
        return go("private", { sound: id });
      case "notice":
        return id === "side" ? go("early") : stay("That was yesterday’s notice. Today’s says the side door, on Elm Street.");
      // The driver check stays: Riley says the name before anyone gets in, even when the van is early.
      case "early":
        if (id === "in") return stay("Ask first. Your driver can tell you your name.");
        return id === "who" ? go("early-named") : done(id);
      case "early-named":
        if (id === "wait") return stay("Take your time. Riley waits until your pickup time.");
        return id === "in" ? go("short") : done(id);
      case "private":
        return go("turn", { how: id });
      default:
        return done(id);
    }
  }
  return { rounds, mine, other, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = myRideTrip;
