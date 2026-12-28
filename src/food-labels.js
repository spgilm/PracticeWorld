/** food-labels.js — Reading a food label (roadmap item 145): is my allergy in it, is it still good, how do I store it and how long do I cook it? Made-up foods. No calories and no weights. */
const foodLabels = (() => {
  "use strict";
  /** Days are counted from "today" in the game, so the dates always make sense. */
  const f = (id, name, pic, inside, has, days, keep, cook, may = []) =>
    Object.freeze({ id, name, pic, inside, has: Object.freeze(has), may: Object.freeze(may), days, keep, cook });
  const allergies = Object.freeze([
    ["peanuts", "Peanuts", "🥜"],
    ["nuts", "Nuts", "🌰"],
    ["milk", "Milk", "🥛"],
    ["eggs", "Eggs", "🥚"],
    ["wheat", "Wheat", "🌾"],
    ["fish", "Fish", "🐟"],
    ["shellfish", "Shellfish", "🦐"],
    ["soy", "Soy", "🫘"],
    ["sesame", "Sesame", "🫓"]
  ]);
  const foods = Object.freeze([
    f(
      "cookies",
      "Crunchy Moon cookies",
      "🍪",
      "Wheat flour, sugar, butter (milk), eggs, peanuts",
      ["wheat", "milk", "eggs", "peanuts"],
      60,
      "In a cabinet",
      "Ready to eat"
    ),
    f(
      "soup",
      "Sunny tomato soup",
      "🥫",
      "Tomatoes, water, onions, salt",
      [],
      300,
      "In a cabinet. After you open it, in the fridge",
      "5 minutes on the stove"
    ),
    f("yogurt", "Peach yogurt", "🍑", "Milk, peaches, sugar", ["milk"], -2, "In the fridge", "Ready to eat"),
    f(
      "noodles",
      "Quick noodles",
      "🍜",
      "Wheat noodles, soy sauce, salt",
      ["wheat", "soy"],
      200,
      "In a cabinet",
      "3 minutes in the microwave, with water",
      ["shellfish"]
    ),
    f("fish", "Fish sticks", "🐟", "Fish, wheat crumbs, eggs", ["fish", "wheat", "eggs"], 90, "In the freezer", "15 minutes in the oven"),
    f("bread", "Farm bread", "🍞", "Wheat flour, water, salt, sesame seeds", ["wheat", "sesame"], 3, "On the counter", "Ready to eat"),
    f("bar", "Trail bar", "🍫", "Oats, honey, almonds", ["nuts"], 120, "In a cabinet", "Ready to eat", ["peanuts", "milk"]),
    f("milk", "Milk", "🥛", "Milk", ["milk"], 1, "In the fridge", "Ready to drink"),
    f(
      "chicken",
      "Raw chicken",
      "🍗",
      "Chicken",
      [],
      -1,
      "In the fridge, on the bottom shelf",
      "30 minutes in the oven, until no pink is left"
    ),
    f("rice", "Easy rice", "🍚", "Rice", [], 400, "In a cabinet", "2 minutes in the microwave"),
    f(
      "shrimp",
      "Shrimp and rice bowl",
      "🍤",
      "Rice, shrimp, soy sauce, egg",
      ["shellfish", "soy", "eggs"],
      45,
      "In the freezer",
      "6 minutes in the microwave"
    ),
    f("juice", "Apple juice", "🧃", "Apples", [], 20, "In the fridge after you open it", "Ready to drink")
  ]);
  const find = id => foods.find(x => x.id === id);
  /** @returns {"yes"|"may"|"no"} */
  const allergy = (food, id) => (food.has.includes(id) ? "yes" : food.may.includes(id) ? "may" : "no");
  const isGood = food => food.days >= 0;
  /** The date on a food's label, `food.days` from today, written short. */
  const date = (food, today) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + food.days);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };
  /** The questions for one food. Each has two or three answers and says where the answer is on the label. */
  function questions(food, mine = "peanuts") {
    const name = allergies.find(a => a[0] === mine)[1].toLowerCase(),
      found = allergy(food, mine);
    const others = list => list.filter((x, i, all) => all.indexOf(x) === i);
    return [
      {
        ask: "You can’t have " + name + ". Is this safe for you?",
        answers: ["Yes, it’s safe", "No, it’s not safe"],
        right: found === "no" ? 0 : 1,
        why:
          found === "yes"
            ? "Look at “Contains.” It says " + name + "."
            : found === "may"
              ? "It says “May contain " + name + ".” That is not safe for you."
              : "“Contains” doesn’t say " + name + ". It’s okay to ask someone to check, too."
      },
      {
        ask: "Is it still good today?",
        answers: ["Yes", "No. Throw it out"],
        right: isGood(food) ? 0 : 1,
        why: isGood(food) ? "The date hasn’t passed yet." : "The date has passed. Don’t taste it to check."
      },
      {
        ask: "Where do you keep it?",
        answers: others([food.keep, "In the freezer", "In a cabinet", "In the fridge"]).slice(0, 3),
        right: 0,
        why: "Look for “Keep it.”"
      },
      ...(/^Ready/.test(food.cook)
        ? []
        : [
            {
              ask: "How do you cook it?",
              answers: others([food.cook, "You don’t need to cook it", "1 hour in the oven"]).slice(0, 3),
              right: 0,
              why: "Look for “How to cook.”"
            }
          ])
    ];
  }
  return { allergies, foods, find, allergy, isGood, date, questions };
})();
if (typeof module === "object" && module.exports) module.exports = foodLabels;
