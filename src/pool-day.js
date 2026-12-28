/**
 * pool-day.js — Saturday at the community pool with Nia. Changing in private, the rules, a way into the water, a group that
 * splashes, resting when tired, the lifeguard's whistle and a way out of the water, and a pool lift with its cover on when
 * Sofia comes to swim. Sofia can ask at the desk herself, and her note is hers to show.
 * Three choices are not safe or not fair, and they only get a reason: running on the wet floor, diving in head first,
 * and swimming one more length after "Everybody out". Telling Sofia to use the steps gets a reason too.
 */
const poolDayTrip = (() => {
  "use strict";
  const rounds = ["Getting in", "In the water", "Time to go"];
  const start = (round = 0) => ({ round, step: ["change", "splash", "whistle"][round] });

  /** What isn't safe or fair, and why. The choice stays open, so the player can pick again. */
  const unsafe = {
    rules: { run: "Walk, don’t run. The floor around a pool is wet and slippery." },
    enter: { dive: "Not head first. In shallow water you can hit the bottom. Go in feet first, or use the steps or the lift." },
    whistle: { one: "When the lifeguard says everybody out, get out right away. That’s how they keep everyone safe." },
    lift: { steps: "Sofia can’t use the steps. A public pool needs a lift or a slope, and it should be ready while the pool is open." }
  };

  /** What happens at each step of the trip: the words, the choices and what someone asks or says. */
  function view({ step, how, ending }) {
    switch (step) {
      case "change":
        return {
          words: "It’s Saturday at the community pool with Nia. First, the changing room. Where do you change?",
          choices: [
            ["stall", "Stall", "Change in a private stall"],
            ["family", "Family room", "Use the family changing room, with a lock"],
            ["home", "Wore it", "I wore my swimsuit under my clothes"]
          ],
          message: "Is there a private place to change?"
        };
      case "rules":
        return {
          words:
            {
              stall: "You change in a stall with a door. ",
              family: "You lock the family room door and change. ",
              home: "You put your clothes and bag in a locker. "
            }[how] + "At the pool, there’s a sign with the rules. Sam the lifeguard watches from a tall chair.",
          choices: [
            ["read", "Read it", "Read the rules sign"],
            ["ask", "Ask Sam", "Ask Sam what the rules are"],
            ["run", "Run", "Run to the water"]
          ],
          message: "What are the rules here?"
        };
      case "enter":
        return {
          words:
            {
              read: "The sign says: Walk. Swim where the lifeguard can see you. ",
              ask: "“Walk, and stay where I can see you,” says Sam. "
            }[how] + "The shallow end is three feet deep. How do you get in?",
          choices: [
            ["steps", "Steps", "Walk down the steps"],
            ["lift", "Pool lift", "Use the pool lift"],
            ["dive", "Dive", "Dive in head first"]
          ],
          message: "How deep is it here?"
        };
      case "splash":
        return {
          words: "Some people near you are splashing a lot. Water keeps hitting your face.",
          choices: [
            ["move", "Move", "Swim to another spot"],
            ["ask", "Ask them", "Ask them to splash somewhere else"],
            ["sam", "Tell Sam", "Tell Sam the lifeguard"]
          ],
          message: "Could you splash over there, please?"
        };
      case "calm":
        return {
          words:
            {
              move: "You swim over to Nia. It’s calmer here. ",
              ask: "“Oh, sorry!” says one of them. They move away. ",
              sam: "Sam blows a short whistle and points. The splashing stops. "
            }[how] + "What now?",
          choices: [
            ["swim", "Swim on", "Keep swimming"],
            ["deck", "Get out", "Get out and sit by the pool for a while"]
          ],
          message: "I’d like a break."
        };
      case "deck":
        return {
          words: "You sit by the pool with your towel and watch the water. Nia waves from the shallow end.",
          choices: [
            ["back", "Back in", "Get back in the water"],
            ["stay", "Stay out", "Stay out for now"]
          ],
          message: "I’m taking a break."
        };
      case "tired":
        return {
          words:
            (how === "back" ? "You get back in where it’s calm. " : "") +
            "After a while your arms feel tired, and you’re close to the deep end.",
          choices: [
            ["wall", "The wall", "Hold on to the wall and rest"],
            ["float", "Float", "Float on my back near the wall"],
            ["wave", "Wave to Sam", "Wave to Sam for help"]
          ],
          message: "I need a rest."
        };
      case "rest":
        return {
          words:
            {
              wall: "You hold the edge and catch your breath. ",
              float: "You float on your back and breathe slowly. ",
              wave: "Sam is there in a moment with a float. “Hold on to this.” "
            }[how] + "Now what?",
          choices: [
            ["break", "Get out", "Get out and take a break"],
            ["shallow", "Shallow end", "Go back to the shallow end"],
            ["nia", "With Nia", "Swim next to Nia"]
          ],
          message: "Can we go to the shallow end?"
        };
      case "whistle":
        return {
          words: "Sam blows the whistle three times. “Everybody out, please! It’s a break.”",
          choices: [
            ["out", "Get out", "Get out of the pool"],
            ["one", "One more", "Swim one more length first"],
            ["ask", "Ask why", "Ask Sam why, from the edge"]
          ],
          message: "Why do we have to get out?"
        };
      case "exit":
        return {
          words:
            {
              out: "You swim to the side. ",
              ask: "“Every hour we rest and check the water,” says Sam. "
            }[how] + "How do you get out?",
          choices: [
            ["steps", "Steps", "Go up the steps"],
            ["lift", "Pool lift", "Ride the pool lift up"],
            ["help", "Ask Sam", "Ask Sam to help me out"]
          ],
          message: "Can you help me get out?"
        };
      case "lift":
        return {
          words:
            {
              steps: "You go up the steps and sit by the pool with your towel. ",
              lift: "You ride the lift up and sit by the pool with your towel. Then a worker puts a cover on the lift for the break. ",
              help: "Sam comes over and stays beside you while you get out. You sit by the pool with your towel. "
            }[how] + "Your friend Sofia comes to swim. She uses the pool lift, but now it has a cover on it.",
          choices: [
            ["desk", "Front desk", "Go to the front desk with Sofia"],
            ["sofia", "Ask Sofia", "Ask Sofia what she wants to do"],
            ["steps", "Steps", "Tell Sofia to use the steps"]
          ],
          message: "The pool lift has a cover on it."
        };
      case "desk":
        if (how === "sofia")
          return {
            words: "“I want to swim, and the lift should be ready,” says Sofia. “I’ll ask at the desk myself.” What do you do?",
            choices: [
              ["lead", "With her", "Go to the desk with Sofia and let her talk"],
              ["note", "Her note?", "Ask Sofia if she wants to show her note"],
              ["bench", "Wait here", "Wait by the pool"]
            ],
            message: "Do you want me to come with you?"
          };
        return {
          words: "At the desk, the worker says, “Oh, we keep it covered.” What do you say?",
          choices: [
            ["say", "Say it", "Say the lift should be ready while the pool is open"],
            ["boss", "Manager", "Ask for the manager"],
            ["note", "Her note?", "Ask Sofia if she wants to show her note"]
          ],
          message: "The lift should be ready while the pool is open."
        };
      case "later":
        return {
          words: "“The manager has the key,” says the worker. “She’s back at four.” That’s an hour from now.",
          choices: [
            ["wait", "Wait", "Wait for the manager with Sofia"],
            ["ask", "Ask Sofia", "Ask Sofia what she wants to do now"]
          ],
          message: "What would you like to do?"
        };
      case "kept":
        return {
          words: "“I’ll keep it,” says Sofia. “I’d rather say it myself.” What do you do?",
          choices: [
            ["lead", "With her", "Go to the desk with Sofia and let her talk"],
            ["bench", "Wait here", "Wait by the pool"]
          ],
          message: "OK. I’m here if you want me."
        };
      case "done":
        return {
          words: {
            steps: "You walk in one step at a time. The water is cool. Nia waves from the shallow end.",
            lift: "You sit on the lift seat and press the button. It lowers you into the water slowly.",
            break: "You sit on your towel and drink some water. Nia brings you a snack.",
            shallow: "You rest in the shallow end, where the water is low and the wall is close.",
            nia: "You swim slowly beside Nia, back toward the shallow end.",
            say: "The worker finds the key and takes the cover off. Sofia waves to you by the lift. Then you swim together.",
            stay: "You stay out and dry off. Nia swims over to say hi. You can go back in any time.",
            other:
              "“Let’s get ice cream instead,” says Sofia. She writes on the desk’s form that the lift was covered, so they fix it. Neither of you swims today.",
            boss: "At four, the manager takes the cover off. “It should be ready all day,” she says. “Thanks for telling us.”",
            note: "“Sure,” says Sofia, and she hands the worker her note herself. The worker reads it and gets the key. Five minutes later, Sofia is in the water.",
            lead: "At the desk, Sofia says, “The lift should be ready while the pool is open.” You stay beside her. The worker finds the key, and the cover comes off.",
            bench: "You wait by the pool. Sofia talks to the desk herself. She waves to you by the lift. Then she gets in the water."
          }[ending]
        };
    }
  }

  /** Each step leads on, except a choice that isn't safe or fair. That one keeps the step and says why. */
  function choose(state, id) {
    const { step, round } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    if (unsafe[step]?.[id]) return { state, note: unsafe[step][id] };
    // Asked about her note, Sofia decides. When she has said she'll ask herself, she keeps it.
    if (step === "desk" && state.how === "sofia" && id === "note") return go("kept");
    if (step === "desk" && id === "boss") return go("later");
    if (step === "later") return go("done", { ending: id === "wait" ? "boss" : "other" });
    if (step === "splash") return go("calm", { how: id });
    if (step === "calm") return id === "deck" ? go("deck") : go("tired");
    if (step === "deck") return id === "back" ? go("tired", { how: "back" }) : go("done", { ending: "stay" });
    const next = { change: "rules", rules: "enter", splash: "tired", tired: "rest", whistle: "exit", exit: "lift", lift: "desk" }[step];
    return next ? go(next, { how: id }) : go("done", { ending: id });
  }
  return { rounds, unsafe, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = poolDayTrip;
