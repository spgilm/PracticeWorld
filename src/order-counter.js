/** order-counter.js — Make a choice, check ingredients, speak up when an order is different, and change plans when something runs out or a friend writes. Prices are fictional whole dollars. */
const orderTrip = (() => {
  "use strict";
  const rounds = ["What I want", "What’s in it?", "That’s not mine", "The last one is gone", "Two orders"];
  const start = (round = 0) => ({ round, step: ["menu", "allergy", "mix", "gone", "pair"][round] });
  const meals = { soup: "soup", sandwich: "sandwich", salad: "salad" };
  /** Round 5: what the receipt says, and the two numbers that are easy to mix up. */
  const prices = { soup: 6, sandwich: 8, salad: 8, roll: 2 },
    mine = 36,
    theirs = 63;
  /** The first bag never changes. The second is Nia’s, and only she changes it. */
  const bags = ({ second }) => ["soup", second || "salad"];
  /** What was paid for both bags and the roll. Asking for the roll's money takes off the roll and nothing else. */
  const bill = state => [...bags(state), ...(state.ending === "less" ? [] : ["roll"])].reduce((sum, id) => sum + prices[id], 0);
  /** Each round stands alone. The allergy round never recommends a dish. */
  function view(state) {
    const { round, step, returning, meal, ending } = state,
      second = bags(state)[1];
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
      gone: "You pick the sandwich. “Sorry,” says Morgan. “The last one is gone.” You didn’t pay yet.",
      rest: "Soup and salad are still here. You can pick one, or leave.",
      table: "You eat your " + meals[meal] + " here. Then your ride writes, “I’m early!”",
      pair: "You order for you and Nia. Your card says soup. Her card says salad.",
      bags: "Bag 1 is your soup. Bag 2 is Nia’s salad. Nia writes, “Can I have a sandwich?”",
      number: "Your slip says " + mine + ". Two orders are ready: " + mine + " and " + theirs + ".",
      point: "Morgan holds up a hand by order " + mine + ". “This one.” Order " + theirs + " stays on the counter.",
      missing: "You have the soup and the " + second + ". Your receipt says a roll too. The roll isn’t here.",
      done: {
        here: "You take your " + meals[meal] + " to the table.",
        go: "Your " + meals[meal] + " is packed to go.",
        check: "Morgan reads the label with you. Ask how it’s made, too. If you’re unsure, don’t eat it.",
        other: "Morgan reads another label with you. Ask how it’s made. If unsure, don’t eat it.",
        tell: "“Oh! My mistake,” says Morgan. You get the soup you ordered.",
        eat: "The salad meets your needs and you like it. You decide to keep it.",
        left: "You decide to leave. That’s your choice.",
        nothing: "You leave. You didn’t order, so you didn’t pay.",
        stay: "You tell your ride, “Ten minutes, please.” You finish your " + meals[meal] + " here.",
        packed: "Morgan puts the same " + meals[meal] + " in a bag. You don’t order or pay again.",
        roll: "Morgan brings the roll. Now you have all of it. You paid $" + bill(state) + ".",
        less: "Morgan gives you $" + prices.roll + " back for the roll. You paid $" + bill(state) + ". You keep the rest of the food."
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
      gone: "Can I see the menu again, please?",
      rest: "Can I have a minute to pick?",
      table: "Can you put this in a bag, please?",
      pair: "Two orders, please. One for me and one for Nia.",
      bags: "Can you change bag 2 to a sandwich, please?",
      number: "Can you show me which order is mine?",
      point: "Thank you. That’s my number.",
      missing: "The roll is missing. It’s on my receipt.",
      done: round === 1 ? "I have a nut allergy. Could nuts touch this food while it’s being made?" : undefined
    }[step];
    return { words, message, last: round === rounds.length - 1 };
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
      case "gone":
        if (id === "menu") return go("rest");
        if (id === "leave") return done("nothing");
        break;
      case "rest":
        if (id === "soup" || id === "salad") return go("table", { meal: id });
        if (id === "leave") return done("nothing");
        break;
      case "table":
        if (id === "stay" || id === "packed") return done(id);
        break;
      case "pair":
        if (id === "give") return go("bags");
        break;
      case "bags":
        if (id === "change") return go("number", { second: "sandwich" });
        if (id === "keep") return go("number");
        break;
      case "number":
        if (id === "theirs") return stay("That one says " + theirs + ". Your slip says " + mine + ".");
        if (id === "mine") return go("missing");
        if (id === "point") return go("point");
        break;
      case "point":
        if (id === "mine") return go("missing");
        break;
      case "missing":
        if (id === "roll" || id === "less") return done(id);
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose, bags, bill, prices, mine, theirs };
})();
if (typeof module === "object" && module.exports) module.exports = orderTrip;
