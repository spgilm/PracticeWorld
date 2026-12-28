/**
 * lost-keys.js — Home from work with no keys. Who has a spare, where to wait, finding a locksmith who says the price first,
 * a quote you can turn down or ask for in writing, Omar to wait with you if you ask, ID both ways with Andre's first, and a
 * price that changes at the door, held to what he said. When the keys never turn up: a new lock, a spare with someone you
 * trust and a way to remember.
 * Four choices only get a reason: climbing in a window, letting a stranger open the door, saying "Just come" before the
 * price, and hiding a spare under the mat.
 */
const lostKeysTrip = (() => {
  "use strict";
  const rounds = ["At the door", "A locksmith", "New keys"];
  const start = (round = 0) => ({ round, step: ["bag", "call", "tell"][round] });

  /** What isn't safe, and why. The choice stays open, so the player can pick again. */
  const unsafe = {
    bag: { window: "Don’t climb in through a window. You could fall and get hurt, and a neighbor might think someone is breaking in." },
    who: { man: "Don’t let a stranger open your door. Call someone you know, or the people who run your building." },
    price: { yes: "Ask the price first, all of it. Then you can say yes or no. Some locksmiths ask for much more when they get there." },
    spare: { mat: "Not under the mat. That’s the first place someone would look. Give the spare key to someone you trust." }
  };
  /** Who comes with the spare key in round 1. */
  const helper = how => (how === "walt" ? "Walt" : "Robin");

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending, omar, quote }) {
    switch (step) {
      case "bag":
        return {
          words: "You get home from work. You reach into your bag for your keys, and they aren’t there.",
          choices: [
            ["look", "Look again", "Look in my bag and pockets again"],
            ["think", "Think", "Think about where I had them last"],
            ["window", "Window", "Climb in through a window"]
          ],
          message: "My keys aren’t here."
        };
      case "who":
        return {
          words:
            {
              look: "Not in your bag, not in your coat. ",
              think: "You had them at work this morning. Maybe they’re still there, but work is closed now. "
            }[how] + "A man walking by says, “I can get that door open for you.” Who do you ask?",
          choices: [
            ["robin", "Robin", "Call Robin, who has a spare key"],
            ["walt", "Walt", "Call Walt, who runs the building"],
            ["man", "Let him", "Let the man walking by open the door"]
          ],
          message: "I’m locked out. Can you help me get in?"
        };
      case "waiting":
        return {
          words:
            {
              robin: "“I’m across town,” Robin says on the phone. “I’ll bring your spare key. Give me 40 minutes.” ",
              walt: "“I’ll bring the building key,” Walt says on the phone. “Give me half an hour.” "
            }[how] + "It’s getting cold. Where do you wait?",
          choices: [
            ["omar", "Omar’s", "Knock on Omar’s door next door"],
            ["cafe", "Café", "Wait in the café on the corner"],
            ["step", "Here", "Wait on the front step in my coat"]
          ],
          message: "Can I wait here?"
        };
      case "call":
        return {
          words:
            "Another night. It’s late, and you’re locked out. Robin is away this weekend, and Walt doesn’t answer. You need a locksmith.",
          choices: [
            ["omar", "Omar", "Ask Omar if he knows a locksmith"],
            ["search", "Search", "Look up a locksmith with a shop in town"],
            ["robin", "Robin", "Text Robin and ask who to call"]
          ],
          message: "Do you know a good locksmith?"
        };
      case "price":
        return {
          words:
            {
              omar: "Omar says Main Street Locks helped him once. ",
              search: "You find Main Street Locks. They have a shop on Main Street. ",
              robin: "Robin texts back: “Try Main Street Locks.” "
            }[how] + "You call. “Main Street Locks, this is Andre. I can be there in 30 minutes.”",
          choices: [
            ["cost", "Price?", "Ask how much it will cost, all in"],
            ["extra", "Extras?", "Ask if a night call costs extra"],
            ["yes", "Just come", "Say “Just come” without asking the price"]
          ],
          message: "How much will it cost, all in?"
        };
      case "quote":
        return {
          words:
            {
              cost: "“It’s $95 in all, to open the door at night,” says Andre. ",
              extra: "“$95 in all. The night call is part of that,” says Andre. "
            }[how] + "Do you want him to come?",
          choices: [
            ["come", "Yes, come", "Say yes, and he comes"],
            ["text", "Text it", "Ask him to text me the price first"],
            ["no", "No, thanks", "Say no and hang up"]
          ],
          message: "Can you text me the price?"
        };
      case "written":
        return {
          words: "Andre texts: “Main Street Locks. Open a door at night: $95 in all.” Do you want him to come?",
          choices: [
            ["come", "Yes, come", "Say yes, and he comes"],
            ["no", "No, thanks", "Say no and hang up"]
          ],
          message: "Yes, please come."
        };
      case "wait":
        return {
          words: "“See you in 30 minutes,” says Andre, and you hang up. Omar’s light is on next door.",
          choices: [
            ["omar", "Ask Omar", "Ask Omar to wait with me"],
            ["alone", "Wait here", "Wait by my door"]
          ],
          message: "Can you wait with me?"
        };
      case "door":
        return {
          words:
            (omar ? "Omar comes out to wait with you. " : "") +
            "When Andre comes, he says, “Before I open it, can I see your ID? I need to know you live here.”",
          choices: [
            ["id", "My ID", "Show my ID card"],
            ["his", "Andre’s ID", "Ask to see Andre’s ID first"],
            ...(omar ? [["vouch", "Omar says", "Omar tells him I live here"]] : [])
          ],
          message: "Can I see your ID first?"
        };
      case "change":
        return {
          words:
            "Before he starts, Andre says, “The night call is extra after all. It’ll be $150.”" +
            (quote ? " You still have his text: $95 in all." : ""),
          choices: [
            quote ? ["held", "His text", "Show him his text: $95 in all"] : ["held", "You said $95", "Say he told me $95 in all"],
            ["stop", "Stop", "Say stop before he starts"],
            ["agree", "OK, $150", "Agree to $150 before he starts"]
          ],
          message: "You said $95 in all."
        };
      case "his":
        return {
          words: "Andre shows you a card with his photo and the shop’s name. “Now can I see yours?” he asks.",
          choices: [
            ["mine", "Show mine", "Show my ID card"],
            ["keep", "Keep it", "Keep my ID to myself"],
            ...(omar ? [["vouch", "Omar says", "Omar tells him I live here"]] : [])
          ],
          message: "Here is my ID."
        };
      case "tell":
        return {
          words: "Your keys never turn up. The key ring had a tag with your address on it. Someone who finds it could find your door.",
          choices: [
            ["walt", "Tell Walt", "Tell Walt, so he can change the lock"],
            ["robin", "With Robin", "Ask Robin to come with me to tell Walt"],
            ["wait", "Wait", "Wait one more day in case they turn up"]
          ],
          message: "I lost my keys. Can the lock be changed?"
        };
      case "spare":
        return {
          words:
            {
              walt: "Walt changes the lock the next day. ",
              robin: "Robin comes with you, and Walt changes the lock the next day. ",
              wait: "The next day there’s still no sign of them, so you tell Walt. He changes the lock. "
            }[how] + "He gives you two new keys. “Leave your address off the key ring this time.” Where could the second key go?",
          choices: [
            ["robin", "Robin", "Give the spare key to Robin"],
            ["box", "Key box", "A key box with a code, if Walt says yes"],
            ["mat", "Under mat", "Hide it under the doormat"]
          ],
          message: "Can you keep a spare key for me?"
        };
      case "remember":
        return {
          words:
            {
              robin: "Robin keeps your spare key safe. ",
              box: "Walt says yes. A key box goes by the door, and only you and Robin know the code. "
            }[how] + "How will you remember your new keys?",
          choices: [
            ["hook", "Key hook", "A hook by the door for my keys"],
            ["clip", "Clip", "Clip my keys inside my bag"],
            ["sign", "Door sign", "A sign on the door that says “Keys?”"]
          ],
          message: "Keys, phone, wallet."
        };
      case "done":
        return {
          words: {
            omar: `Omar makes you a cup of tea. Then ${helper(how)} knocks, opens your door, and you’re home.`,
            cafe: `You wait by the café window with a hot drink. ${helper(how)} texts “Here!”, and soon you’re home.`,
            step:
              how === "walt"
                ? "You zip your coat and wait. Walt comes up the path and opens the door with the building key. You’re home."
                : "You zip your coat and wait. Robin comes up the path and hands you your spare key. You open the door. You’re home.",
            no: "You say “No, thanks” and hang up. Nobody comes, and you pay nothing. Omar says you can wait at his place until Walt calls back.",
            id: `Andre checks your card and opens the door in two minutes. The bill says $95, just like ${quote ? "his text" : "he said"}.`,
            held: "Andre looks again. “You’re right. I said $95 in all.” He opens the door, and the bill says $95.",
            stop: `You say stop before he starts. Andre packs up, and you don’t pay anything. You wait ${omar ? "at Omar’s" : "in the café"} until Walt calls back.`,
            agree: "You agree to $150 before he starts. He opens the door, and the bill says $150, the price you said yes to.",
            mine: `Now you’ve both seen an ID. Andre opens the door in two minutes. The bill says $95, just like ${quote ? "his text" : "he said"}.`,
            keep: `You keep your ID. Andre can’t open a door without knowing it’s yours, so he goes, and you don’t pay anything. You wait ${omar ? "at Omar’s" : "in the café"} until Walt calls back.`,
            vouch: "“I’m Omar, from next door. This is my neighbor’s home.” Andre opens the door. The bill says $95.",
            hook: "You hang your keys on the hook as soon as you come in. In the morning, they’re right there.",
            clip: "You clip your keys inside your bag. Now they can’t fall out.",
            sign: "The sign on your door says “Keys?” You check your bag before you go out."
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
    // Round 2: a price on the phone that can be turned down, a written quote, Omar only if asked, and Andre's ID first.
    if (step === "quote" || step === "written") {
      if (id === "no") return go("done", { ending: "no" });
      if (id === "text") return go("written", { quote: true });
      return go("wait");
    }
    if (step === "wait") return go("door", { omar: id === "omar" });
    if (step === "door" && id === "his") return go("his");
    // On the night Andre said the night call was in the $95, he tries to change it before he starts.
    if ((step === "door" || step === "his") && state.extra && ["id", "mine", "vouch"].includes(id)) return go("change");
    if (step === "price") return go("quote", { how: id, extra: id === "extra" });
    const next = { bag: "who", who: "waiting", call: "price", tell: "spare", spare: "remember" }[step];
    return next ? go(next, { how: id }) : go("done", { ending: id });
  }
  return { rounds, unsafe, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = lostKeysTrip;
