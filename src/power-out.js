/**
 * power-out.js — The lights go out at home one evening. Light to see by, whether it's only your home, who to tell, the fridge,
 * what to do in the dark, and a power line on the sidewalk the next morning. Two choices are not safe, and they only get a reason:
 * candles in the dark, and moving a fallen line with a stick. Everything else is fine.
 */
const powerOutTrip = (() => {
  "use strict";
  const rounds = ["Lights out", "In the dark", "A line is down"];
  const start = (round = 0) => ({ round, step: ["dark", "fridge", "wire"][round] });

  /** What isn't safe, and why. The choice stays open, so the player can pick again. */
  const unsafe = {
    dark: { candle: "Not candles. In the dark they can start a fire. Use a flashlight or your phone’s light." },
    wire: {
      poke: "Never touch a power line, not even with a stick. It can still carry electricity. Stay far back and call for help."
    }
  };

  function view({ step, how, ending }) {
    switch (step) {
      case "dark":
        return {
          words: "You’re home in the evening. Click. The lights go out, and the TV goes quiet. What do you use to see?",
          choices: [
            ["torch", "Flashlight", "Get the flashlight from the drawer"],
            ["phone", "Phone", "Turn on my phone’s light"],
            ["candle", "Candles", "Light some candles"]
          ],
          message: "The power is out."
        };
      case "look":
        return {
          words:
            { torch: "You find the flashlight in the drawer. ", phone: "Your phone lights up the room. " }[how] +
            "Is it only your home, or the whole street?",
          choices: [
            ["window", "Window", "Look out the window"],
            ["omar", "Ask Omar", "Ask Omar next door"],
            ["app", "Power app", "Check the power company’s app"]
          ],
          message: "Is your power out too?"
        };
      case "report":
        return {
          words:
            {
              window: "The street lights are out, and every window is dark. ",
              omar: "Omar opens his door with a flashlight. “Mine’s out too.” ",
              app: "The app shows a map. Your street is red. "
            }[how] + "Who do you tell?",
          choices: [
            ["call", "Call them", "Call the number on my power bill"],
            ["help", "Omar", "Ask Omar to help me call"],
            ["robin", "Robin", "Text Robin, who helps me"]
          ],
          message: "My power is out. Can you help me call?"
        };
      case "fridge":
        return {
          words: "An hour goes by. You’re hungry, and the fridge is dark and quiet. What do you do?",
          choices: [
            ["shelf", "Shelf", "Keep the fridge shut and eat from the shelf"],
            ["quick", "Peek", "Open it fast and take one thing"],
            ["ice", "Ice cream", "Eat the ice cream before it melts"]
          ],
          message: "Let’s keep the fridge shut."
        };
      case "plug":
        return {
          words:
            {
              shelf: "Crackers and peanut butter. A closed fridge stays cold for about four hours. ",
              quick: "You grab the cheese and shut it fast. The less it opens, the longer it stays cold. ",
              ice: "You eat it from the box with a spoon. After that the freezer stays shut. "
            }[how] + "The TV and the toaster were on when the power went out. What about them?",
          choices: [
            ["unplug", "Unplug", "Unplug them, and leave one lamp switched on"],
            ["leave", "Leave them", "Leave them as they are"],
            ["ask", "Ask Robin", "Ask Robin what to do"]
          ],
          message: "What should I unplug?"
        };
      case "pass":
        return {
          words:
            {
              unplug: "The lamp will tell you when the power is back. ",
              leave: "OK. You can switch them off later. ",
              ask: "Robin texts: “Unplug the toaster and the TV. Leave one lamp on so you’ll know.” "
            }[how] + "It’s dark and quiet. What do you do?",
          choices: [
            ["cards", "Cards", "Play cards with Omar by flashlight"],
            ["radio", "Radio", "Listen to my battery radio"],
            ["bed", "Bed", "Go to bed early"]
          ],
          message: "Want to play cards?"
        };
      case "wire":
        return {
          words: "The next morning, the power is still out. Outside, a power line is lying across the sidewalk.",
          choices: [
            ["back", "Stay back", "Stay far back and go around"],
            ["poke", "Move it", "Move it out of the way with a stick"],
            ["warn", "Warn", "Tell people to stay away from it"]
          ],
          message: "Stay away. That wire is down."
        };
      case "tell":
        return {
          words:
            {
              back: "You stay far back. ",
              warn: "“Stay back, that wire is down!” A man walking by turns around. "
            }[how] + "Who should know about it?",
          choices: [
            ["nine", "911", "Call 911"],
            ["power", "Power", "Call the power company"],
            ["store", "Worker", "Ask the store worker to call"]
          ],
          message: "A power line is down on the sidewalk."
        };
      case "back":
        return {
          words:
            {
              nine: "“Thanks for calling. Stay away from it. A crew is coming.” ",
              power: "“Thanks. We’re sending a crew. Please keep away from it.” ",
              store: "The worker calls right away and thanks you. "
            }[how] + "That afternoon, the lights come back on! The fridge hums. What first?",
          choices: [
            ["fridge", "The fridge", "Check that the fridge is cold"],
            ["plug", "Plug in", "Plug things back in, one at a time"],
            ["robin", "Tell Robin", "Text Robin that the power is back"]
          ],
          message: "The power is back!"
        };
      case "done":
        return {
          words: {
            call: "A recording says they know about your street, and a crew is on the way. You did your part.",
            help: "Omar holds the flashlight while you call. “A crew is on the way,” says the recording.",
            robin: "Robin texts back: “Thanks for telling me. Do you need anything?” You write back that you’re OK.",
            cards: "You and Omar play three games by flashlight. Omar wins two.",
            radio: "The radio plays music, and the news says crews are working all night.",
            bed: "You put the flashlight next to your bed, where you can find it, and get ready for sleep.",
            fridge: "It stayed shut most of the time, so everything is still cold.",
            plug: "One by one, the lamp, the TV and the toaster come back.",
            text: "Robin texts back: “Great news! Thanks for letting me know.”"
          }[ending]
        };
    }
  }

  /** Each step leads on, except a choice that isn't safe. That one keeps the step and says why. */
  function choose(state, id) {
    const { step, round } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    if (unsafe[step]?.[id]) return { state, note: unsafe[step][id] };
    const next = { dark: "look", look: "report", fridge: "plug", plug: "pass", wire: "tell", tell: "back" }[step];
    if (next) return go(next, { how: id });
    return go("done", { ending: step === "back" && id === "robin" ? "text" : id });
  }
  return { rounds, unsafe, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = powerOutTrip;
