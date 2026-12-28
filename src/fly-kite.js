/**
 * fly-kite.js — Sunday in the park with Nia and the red kite from the fair. A good spot and some wind, a stranger whose string
 * crosses yours, and thunder. Three choices are not safe, and they only get a reason: power lines, more time with thunder about,
 * and a picnic roof in a storm. Everything else is fine.
 */
const flyKiteTrip = (() => {
  "use strict";
  const rounds = ["Up it goes", "Crossed strings", "Thunder"];
  /** The spot from round 1, the field or the hill, is where the other rounds happen too. */
  const start = (round = 0, spot = "field") => ({ round, step: ["spot", "cross", "pack"][round], spot });
  const waitInside = "Stay inside for at least half an hour after the last thunder.";

  /** What isn't safe, and why. The choice stays open, so the player can pick again. */
  const unsafe = {
    spot: {
      wires: "Not near power lines. If the kite gets caught in them, the string can carry electricity to you. Look for open sky."
    },
    thunder: { more: "If you hear thunder, lightning can reach you. Go inside right away." },
    shelter: {
      roof: "A picnic roof is open on the sides. Go into a building like the café or a car with a metal roof and the windows up."
    }
  };

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, spot, how, ending }) {
    switch (step) {
      case "spot":
        return {
          words: "It’s Sunday. You and Nia take the red kite from the fair to the park. Where do you want to fly it?",
          choices: [
            ["field", "Open field", "Go to the open field"],
            ["hill", "The hill", "Go up the path to the hill"],
            ["wires", "Wires", "Fly it near the power lines"]
          ],
          message: "Where should we fly it?"
        };
      case "wind":
        return {
          words:
            { field: "The field is wide, with open sky. ", hill: "You go up the path. You can see the whole park from up here. " }[spot] +
            "But the leaves hardly move. Is there enough wind?",
          choices: [
            ["wait", "Wait", "Wait for more wind"],
            ["snack", "A snack", "Have a snack while we wait"],
            ["try", "Try now", "Try it now anyway"]
          ],
          message: "Let’s wait for the wind."
        };
      case "launch":
        return {
          words:
            {
              wait: "You watch the grass and wait. ",
              snack: "Nia has apple slices, and you share them. ",
              try: "You try. The kite flops down twice. That’s OK. "
            }[how] + "Then the trees start to sway. Here comes the wind! Nia holds up the kite. “Ready?”",
          choices: [
            ["now", "Now!", "Say “Now!”"],
            ["count", "Count", "Count to three together"],
            ["nod", "Nod", "Nod to Nia"]
          ],
          message: "Now!"
        };
      case "up":
        return {
          words:
            { now: "“Now!” ", count: "“One, two, three!” ", nod: "You nod. " }[how] +
            "Nia lets go. The kite jumps up and pulls on the string. What now?",
          choices: [
            ["more", "More string", "Let out more string"],
            ["hold", "Hold", "Keep it right there"],
            ["tug", "Small tugs", "Give it small tugs"]
          ],
          message: "Look, it’s flying!"
        };
      case "cross":
        return {
          words: "Another kite comes close, a green one. Its string crosses yours, and the two strings twist together.",
          choices: [
            ["call", "Call out", "Call out: “Our strings are crossed!”"],
            ["wave", "Wave", "Wave and point at the strings"],
            ["go", "Go over", "Go over to the other person"]
          ],
          message: "Our strings are crossed!"
        };
      case "meet":
        return {
          words:
            { call: "The man hears you and looks up. ", wave: "The man sees you and waves back. ", go: "You go over to him. " }[how] +
            "“Oh no, sorry!” he says. “I’m Walt. How do we fix this?”",
          choices: [
            ["down", "Both down", "Bring both kites down slowly together"],
            ["still", "Hold still", "Hold my string still while Walt untwists them"],
            ["nia", "Ask Nia", "Ask Nia to help Walt"]
          ],
          message: "Let’s bring them down slowly."
        };
      case "after":
        return {
          words:
            {
              down: "You both bring them down, slowly. ",
              still: "You hold still. Walt untwists them, one turn at a time. ",
              nia: "Nia and Walt untwist them together. "
            }[how] + "The strings come apart, and both kites go back up. “Want to fly side by side?” asks Walt.",
          choices: [
            ["space", "Yes", "Say yes, with more space between us"],
            ["no", "No thanks", "Say no thanks and move over"],
            ["higher", "Race you!", "Say: “Let’s see whose goes higher!”"]
          ],
          message: "No thanks. I’ll move over here."
        };
      case "pack":
        return {
          words: "The wind dies down. You bring in the kite. The string is everywhere. How do you want to pack it?",
          choices: [
            ["reel", "Wind it up", "Wind the string onto the reel"],
            ["bundle", "Bundle it", "Bundle it all up and fix it at home"],
            ["help", "Nia helps", "Ask Nia to hold the kite while I wind"]
          ],
          message: "Can you hold the kite?"
        };
      case "thunder":
        return {
          words:
            {
              reel: "You wind the string onto the reel. ",
              bundle: "You bundle it up to sort out at home. ",
              help: "Nia holds the kite while you wind the string. "
            }[how] + "It’s all packed. Then you hear thunder in the distance.",
          choices: [
            ["inside", "Go in", "Go inside now"],
            ["more", "More time", "Stay outside five more minutes"],
            ["ask", "Ask Nia", "Ask Nia to come inside with me now"]
          ],
          message: "I heard thunder. Let’s go in now."
        };
      case "shelter":
        return {
          words: (how === "ask" ? "“I’m coming with you,” says Nia. " : "You and Nia set off together. ") + "Where can you go right now?",
          choices: [
            ["cafe", "Café", "Go into the café"],
            ["car", "Nia’s car", "Get into Nia’s car with its metal roof and close the windows"],
            ["roof", "Picnic roof", "Wait under the picnic roof"]
          ],
          message: "Let’s go inside."
        };
      case "done":
        return {
          words: {
            more: "Up and up it goes. Now the red kite is a small dot over the park. Nia cheers.",
            hold: "It dances in one place, and its long tail waves. You can feel the wind on the string.",
            tug: "Each little tug lifts it higher. “You’re good at this!” says Nia.",
            space: "You move apart a little. Two kites, red and green, fly side by side.",
            no: "“Sure, no problem,” says Walt. You find your own patch of sky.",
            higher: "Walt laughs. Both kites climb and climb. Nobody can tell whose is higher.",
            cafe: "You’re inside the café. Nia buys two hot chocolates. " + waitInside,
            car: "You’re in Nia’s car with the windows up. The kite is on the back seat. " + waitInside
          }[ending]
        };
    }
  }

  /** Each step leads on, except a choice that isn't safe. That one keeps the step and says why. */
  function choose(state, id) {
    const { step, round, spot } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length, spot) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    if (unsafe[step]?.[id]) return { state, note: unsafe[step][id] };
    const next = { spot: "wind", wind: "launch", launch: "up", cross: "meet", meet: "after", pack: "thunder", thunder: "shelter" }[step];
    if (step === "spot") return go(next, { spot: id });
    return next ? go(next, { how: id }) : go("done", { ending: id });
  }
  /** What goes along to the next round. */
  const carries = ({ spot }) => [spot];
  return { rounds, unsafe, start, view, choose, carries };
})();
if (typeof module === "object" && module.exports) module.exports = flyKiteTrip;
