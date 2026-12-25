/** order-counter.js — Make a choice, check ingredients and speak up when an order is different. */
const orderTrip = (() => {
  "use strict";
  const rounds = ["What I want", "What’s in it?", "That’s not mine"];
  const start = (round = 0) => ({ round, step: ["menu", "allergy", "mix"][round] });
  const meals = { soup: "soup", sandwich: "sandwich", salad: "salad" };
  /** Each round stands alone. The allergy round never recommends a dish. */
  function view({ round, step, returning, meal, ending }) {
    const words = {
      menu: returning ? "It’s your turn again. Take the time you need." : "The menu has soup, a sandwich and a salad. Take your time.",
      wait: "The next person orders first. Come back when you’re ready.",
      suggest: "Morgan says, “I like the soup.” You can still choose any dish.",
      food: "Which would you like?",
      place: "You pick the " + meals[meal] + ". Morgan asks, “For here or to go?”",
      allergy: "You have a nut allergy. You want soup. What do you do?",
      unsure: "Morgan says, “I’m not sure.” You can ask to check or choose something else.",
      mix: "A new visit. You ordered soup. Morgan hands you a salad. What do you want to do?",
      leave: "You paid for soup. You can ask for it. You can also leave.",
      done: {
        here: "You take your " + meals[meal] + " to the table.",
        go: "Your " + meals[meal] + " is packed to go.",
        check: "Morgan reads the label with you. Ask how it’s made, too. If you’re unsure, don’t eat it.",
        other: "Morgan reads another label with you. Ask how it’s made. If unsure, don’t eat it.",
        tell: "“Oh! My mistake,” says Morgan. You get the soup you ordered.",
        eat: "The salad meets your needs and you like it. You decide to keep it.",
        left: "You decide to leave. That’s your choice."
      }[ending]
    }[step];
    const message = {
      menu: "Can I have a little more time?",
      wait: "Please go ahead. I need a minute.",
      suggest: "Can I see the menu again?",
      food: "Can I point to what I want?",
      place: "I’d like the " + meals[meal] + ", please.",
      allergy: "I have a nut allergy. Does the soup have nuts? Could it touch nuts in the kitchen?",
      unsure: "Please check the ingredients and how it’s made.",
      mix: "I ordered soup. Can you check my order?",
      leave: "I paid for soup. Can I have it, please?",
      done: round === 1 ? "I have a nut allergy. Could nuts touch this food while it’s being made?" : undefined
    }[step];
    return { words, message, last: round === 2 };
  }
  /** Someone else can go first. Asking a question never orders anything for the player. */
  function choose(state, id) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note }),
      done = ending => go("done", { ending });
    switch (state.step) {
      case "menu":
        if (id === "time") return go("wait");
        if (id === "ask") return go("suggest");
        if (id === "order") return go("food");
        break;
      case "wait":
        if (id === "ready") return go("menu", { returning: true });
        break;
      case "food":
      case "suggest":
        if (Object.hasOwn(meals, id)) return go("place", { meal: id });
        break;
      case "place":
        if (id === "here" || id === "go") return done(id);
        break;
      case "allergy":
        if (id === "hope") return stay("Ask first. An allergy is serious. Tell Morgan about the nuts.");
        if (id === "ask") return go("unsure");
        break;
      case "unsure":
        if (id === "check" || id === "other") return done(id);
        break;
      case "mix":
        if (id === "tell" || id === "eat") return done(id);
        if (id === "leave") return go("leave");
        break;
      case "leave":
        if (id === "tell") return done("tell");
        if (id === "leave") return done("left");
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = orderTrip;
