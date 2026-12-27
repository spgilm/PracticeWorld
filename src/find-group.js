/**
 * find-group.js — Choose a place to meet at a museum, find friends again, and decide what a worker may announce. A text can
 * show that Nia remembered the other place, or fail to send. Rosa can hand over to Lee. After exploring together, everyone gets
 * the same new meeting time or stays together, and the announcement can still be called off at the microphone.
 */
const findGroupTrip = (() => {
  "use strict";
  const rounds = ["Our meeting place", "Where did they go?", "The hall is closed"];
  const places = { whale: "the blue whale", clock: "the big clock" };
  const landmarks = [
    ["whale", "Whale", "The blue whale"],
    ["clock", "Clock", "The big clock"]
  ];
  const desk = ["desk", "Desk", "Ask the worker at the museum desk"];
  const quiet = ["quiet", "Quietly", "Ask the worker to find my friends without an announcement"];
  const wait = ["wait", "Just wait", "Wait at the desk without sending a message"];
  const announcement = ["Would the group", "from the fossil room", "please come to", "the front desk?"];
  /** A direct visit has a complete plan of its own. A new outing starts with a fresh choice. */
  const start = (round = 0, spot = "whale", cue = "card") => ({ round, step: ["plan", "apart", "closed"][round], spot, cue });
  const carries = ({ round, spot, cue }) => (round === 2 ? [] : [spot, cue]);

  /** The desk can help even without a phone, a reminder or a spoken request. */
  function view({ step, spot, cue, ending, how }) {
    const place = places[spot],
      other = places[spot === "whale" ? "clock" : "whale"];
    const request = "I can’t find my friends. Can you show me how to get to " + place + "?";
    switch (step) {
      case "plan":
        return {
          words: "You’re at the museum with Nia and Omar. Where will you meet if you lose sight of each other?",
          choices: [...landmarks, ["ask", "Ask Nia", "Ask Nia about the two places"]],
          message: "Can we pick a place to meet if we get separated?"
        };
      case "compare":
        return {
          words: "“The blue whale is near the fossils. The big clock is by the desk. Both are on this floor,” says Nia. Which one?",
          choices: landmarks,
          message: "Let’s meet on this floor."
        };
      case "remember":
        return {
          words: "“We’ll all meet by " + place + ",” says Omar. Want a picture to take with you?",
          choices: [
            ["card", "A card", "Take a picture card"],
            ["photo", "Photo", "Take a photo of the meeting place"],
            ["none", "No thanks", "Go without a picture"]
          ],
          message: "Can I have a picture of " + place + "?"
        };
      case "apart":
        return {
          words: "You look up from the fossils. You can’t see Nia or Omar. You agreed to meet by " + place + ".",
          choices: [["signs", "Signs", "Look for the signs"], desk, ["text", "Text Nia", "Write a message to Nia"]],
          message: request
        };
      case "signs":
        return {
          words:
            { card: "You look at your card. ", photo: "You look at your photo. ", none: "" }[cue] +
            "Which sign points to " +
            place +
            "? You can ask at the desk, too.",
          choices: [...landmarks, desk],
          message: request
        };
      case "desk":
        return {
          words: "“I work here. I’m Rosa,” says the woman at the desk. “What would help?”",
          choices: [
            ["point", "Point", "Point to " + place + " on the map"],
            ["walk", "With me", "Ask Rosa to come with me"],
            ["here", "Wait here", "Ask Rosa to bring my friends here"]
          ],
          message: "We chose " + place + ". Can you come with me?"
        };
      case "text":
        return {
          words: "What do you want to tell Nia? You can put your phone away and go to the desk.",
          choices: [["meet", "Our spot", "I’ll meet you by " + place], ["fossils", "Fossils", "Ask Nia to come to the fossils"], desk],
          message: "I’m by the fossils. Can you meet me here?"
        };
      case "mixup":
        return {
          words: "Nia writes back: “I thought we said " + other + "!” Nobody moves yet.",
          choices: [
            cue === "none"
              ? ["check", "Ask Omar", "Ask Omar which place we said"]
              : ["check", "Send " + cue, "Send Nia my " + cue + " of " + place],
            ["switch", spot === "whale" ? "Clock" : "Whale", "Meet by " + other + " instead"]
          ],
          message: "Let’s pick one place before we move."
        };
      case "failed":
        return {
          words: "Your phone says “Not sent.” There’s no signal by the fossils. You still agreed to meet by " + place + ".",
          choices: [["retry", "Try again", "Send the message again"], desk],
          message: request
        };
      case "handover":
        return {
          words: "“My shift is ending,” says Rosa. “Lee will go with you.”",
          choices: [
            ["tell", "Tell Lee", "Tell Lee where we’re meeting"],
            ["rosa", "Rosa tells", "Let Rosa tell Lee"]
          ],
          message: "We’re meeting by " + place + "."
        };
      case "found":
        return {
          words:
            {
              sign: "You follow the sign to " + place + ".",
              point: "You point to " + place + ". Rosa shows you the way.",
              walk: "Rosa goes with you to " + place + ".",
              here: "You wait at the desk. Rosa brings your friends to you.",
              meet: "You text Nia. You meet by " + place + ".",
              check:
                (cue === "none" ? "Omar writes: “" + place[0].toUpperCase() + place.slice(1) + "!” " : "You send Nia your " + cue + ". ") +
                "“You’re right,” writes Nia. You all meet by " +
                place +
                ".",
              switch: "“OK, " + place + ",” you write. You all meet there.",
              fossils: "You text Nia. Both friends come to the fossils.",
              retry: "This time it sends. Both friends come to the fossils.",
              tell: "You tell Lee: " + place + ". Lee goes with you there.",
              rosa: "Rosa tells Lee where you’re meeting. Lee goes with you to " + place + "."
            }[how] + " You’re together again. What now?",
          choices: [
            ["stay", "Explore", "Look around together"],
            ["rest", "A break", "Take a break together"],
            ["leave", "Go home", "Say I want to go home"]
          ],
          message: "I’m glad I found you. I need a minute."
        };
      case "again":
        return {
          words: "You see the moon rocks together. Now Nia wants the dinosaurs, and Omar wants the planets.",
          choices: [
            ["cue", "Meet at 3", "Split up, and all meet by " + place + " at 3"],
            ["together", "Together", "Stay together, so we need no meeting place"]
          ],
          message: "Let’s all meet by " + place + " at 3."
        };
      case "hold":
        return {
          words: "Rosa picks up the microphone. “Ready?” she asks.",
          choices: [
            ["go", "Go ahead", "Tell Rosa to go ahead"],
            ["cancel", "Wait, no", "Ask Rosa not to say it after all"]
          ],
          message: "Wait. Please don’t say it."
        };
      case "closed":
        return {
          words:
            "Another visit. The hall to " + place + " is closed. You lost your group by the fossils. Rosa offers to use the loudspeaker.",
          choices: [["hear", "See words", "Ask what Rosa would say first"], quiet, wait],
          message: "What would you say? Please leave my name out."
        };
      case "preview":
        return {
          words: "Rosa shows you the words first. “" + announcement.join(" ") + "” Should she say it?",
          choices: [["send", "Say it", "Use the loudspeaker without my name"], quiet, wait],
          message: "Please keep this between us. Can you help me here?"
        };
      case "done":
        return {
          words: {
            card: "You take a card with a picture of " + place + ". Nia and Omar know the plan.",
            photo: "Your phone has a photo of " + place + ". Nia and Omar know the plan.",
            none: "No picture. All three of you agree to meet by " + place + ".",
            stay: "You and your friends go see the moon rocks together.",
            rest: "You take a quiet break together. The exhibits can wait.",
            leave: "“I want to go home.” Your friends walk to the exit with you.",
            send: "Rosa reads the message without your name. Nia and Omar hear it and meet you at the desk.",
            cancel: "Rosa puts the microphone down. “That’s fine.” She asks another worker to look quietly. Nia and Omar come to the desk.",
            cue: "Everyone puts it in their phone or on their card: " + place + " at 3. At 3, all three of you are there.",
            together: "You stay together for the rest of the visit. No new meeting place needed.",
            quiet: "Rosa speaks to another worker in private. He finds your friends. They come to the desk.",
            wait: "Rosa waits with you. No announcement. Nia and Omar see the closed hall and come to the desk."
          }[ending]
        };
    }
  }

  /** A different sign gets a hint. Reading the draft is separate from choosing to have it announced. */
  function choose(state, id) {
    const { round, step, spot } = state;
    const go = (step, extra) => ({ state: { ...state, step, ...extra } });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length, ...carries(state)) };
    const v = view(state);
    if (!v.choices?.some(([key]) => key === id)) return { state, note: v.words };
    switch (step) {
      case "plan":
      case "compare":
        return id === "ask" ? go("compare") : go("remember", { spot: id });
      case "remember":
        return go("done", { ending: id, cue: id });
      case "apart":
        return go(id);
      case "signs":
        if (id === "desk") return go("desk");
        if (id !== spot) return { state, note: "That sign is for " + places[id] + ". Look for " + places[spot] + " or ask at the desk." };
        return go("found", { how: "sign" });
      case "desk":
      case "text":
      case "failed":
        if (id === "desk") return go("desk");
        if (id === "meet") return go("mixup");
        if (id === "fossils") return go("failed");
        if (id === "walk") return go("handover");
        return go("found", { how: id });
      case "mixup":
        return go("found", id === "switch" ? { how: id, spot: spot === "whale" ? "clock" : "whale" } : { how: id });
      case "handover":
        return go("found", { how: id });
      case "found":
        if (id === "stay") return go("again");
        break;
      case "preview":
        if (id === "send") return go("hold");
        break;
      case "hold":
        return go("done", { ending: id === "go" ? "send" : "cancel" });
      case "closed":
        if (id === "hear") return go("preview");
        break;
    }
    return go("done", { ending: id });
  }
  return { rounds, places, announcement, start, carries, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = findGroupTrip;
