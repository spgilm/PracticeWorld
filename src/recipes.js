/** recipes.js — Cooking 2.0: twenty picture recipes from no-cook to stovetop. Steps have a picture,
 * and safety steps are marked. Stove recipes always include a safety step. */
const recipeBook = (() => {
  const s = (text, pic, safety = false) => Object.freeze({ text, pic, safety });
  /** One recipe, frozen: its id, title, level, picture, allergens, ingredients and steps. */
  const r = (id, title, level, pic, allergens, ingredients, steps) =>
    Object.freeze({ id, title, level, pic, allergens, ingredients: Object.freeze(ingredients), steps: Object.freeze(steps) });
  const levels = Object.freeze({ "no-cook": "No cooking", microwave: "Microwave", stove: "Stovetop" });
  const recipes = Object.freeze([
    r(
      "sandwich",
      "Turkey sandwich",
      "no-cook",
      "🥪",
      ["wheat"],
      [
        ["Bread", "🍞"],
        ["Turkey", "🦃"],
        ["Cheese", "🧀"],
        ["Lettuce", "🥬"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Put 2 slices of bread on a plate", "🍞"),
        s("Add turkey and cheese", "🧀"),
        s("Add lettuce", "🥬"),
        s("Put the top bread on", "🥪"),
        s("Put food away in the fridge", "🧊")
      ]
    ),
    r(
      "cereal",
      "Cereal and milk",
      "no-cook",
      "🥣",
      ["milk", "wheat"],
      [
        ["Cereal", "🥣"],
        ["Milk", "🥛"],
        ["Banana", "🍌"]
      ],
      [
        s("Get a bowl and spoon", "🥄"),
        s("Pour cereal halfway", "🥣"),
        s("Add milk", "🥛"),
        s("Slice a banana on top, cutting away from me", "🔪", true),
        s("Put the milk back in the fridge", "🧊")
      ]
    ),
    r(
      "salad",
      "Garden salad",
      "no-cook",
      "🥗",
      [],
      [
        ["Lettuce", "🥬"],
        ["Tomato", "🍅"],
        ["Cucumber", "🥒"],
        ["Dressing", "🫙"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Rinse the vegetables", "💧"),
        s("Cut on a cutting board, knife away from me", "🔪", true),
        s("Put it all in a bowl", "🥗"),
        s("Add dressing and toss", "🫙")
      ]
    ),
    r(
      "yogurt",
      "Yogurt parfait",
      "no-cook",
      "🥛‍🥄",
      ["milk"],
      [
        ["Yogurt", "🥛‍🥄"],
        ["Granola", "🥣"],
        ["Berries", "🫐"]
      ],
      [
        s("Get a cup", "🥤"),
        s("Add a layer of yogurt", "🥛‍🥄"),
        s("Add granola", "🥣"),
        s("Add berries", "🫐"),
        s("Repeat the layers", "🔁")
      ]
    ),
    r(
      "oatmeal",
      "Microwave oatmeal",
      "microwave",
      "🥣",
      ["wheat"],
      [
        ["Oats", "🌾"],
        ["Water", "💧"],
        ["Honey", "🍯"]
      ],
      [
        s("Use a microwave-safe bowl, not metal", "🥣", true),
        s("Add half a cup of oats and 1 cup of water", "💧"),
        s("Microwave 2 minutes", "⏲️"),
        s("Use oven mitts to take it out. It's hot!", "🧤", true),
        s("Stir and add honey", "🍯")
      ]
    ),
    r(
      "baked-potato",
      "Microwave baked potato",
      "microwave",
      "🥔",
      ["milk"],
      [
        ["Potato", "🥔"],
        ["Butter", "🧈"],
        ["Cheese", "🧀"]
      ],
      [
        s("Wash the potato", "💧"),
        s("Poke it with a fork 5 times", "🍴"),
        s("Microwave 5 minutes on a plate", "⏲️"),
        s("Use oven mitts. It's very hot!", "🧤", true),
        s("Cut it open and add butter and cheese", "🧈")
      ]
    ),
    r(
      "quesadilla",
      "Microwave quesadilla",
      "microwave",
      "🌮",
      ["wheat", "milk"],
      [
        ["Tortilla", "🫓"],
        ["Cheese", "🧀"],
        ["Salsa", "🫙"]
      ],
      [
        s("Put a tortilla on a plate", "🫓"),
        s("Add cheese on half", "🧀"),
        s("Fold it over", "🌮"),
        s("Microwave 45 seconds", "⏲️"),
        s("Let it cool a minute before eating", "⏳", true),
        s("Add salsa", "🫙")
      ]
    ),
    r(
      "eggs",
      "Scrambled eggs",
      "stove",
      "🍳",
      ["egg", "milk"],
      [
        ["Eggs", "🥚"],
        ["Milk", "🥛"],
        ["Butter", "🧈"]
      ],
      [
        s("Crack 2 eggs into a bowl", "🥚"),
        s("Add a little milk and stir", "🥛"),
        s("Turn the pan handle in, away from the edge", "🍳", true),
        s("Melt butter on medium heat", "🧈"),
        s("Stir the eggs until cooked", "🥄"),
        s("Turn the stove off", "🔥", true)
      ]
    ),
    r(
      "pasta",
      "Pasta with sauce",
      "stove",
      "🍝",
      ["wheat"],
      [
        ["Pasta", "🍝"],
        ["Sauce", "🥫"],
        ["Water", "💧"]
      ],
      [
        s("Fill a pot with water", "💧"),
        s("Turn the pot handle in", "🍲", true),
        s("Boil the water, then add pasta", "🍝"),
        s("Cook 10 minutes and set a timer", "⏲️"),
        s("Ask for help draining hot water if I need it", "🧤", true),
        s("Warm the sauce and mix", "🥫"),
        s("Turn the stove off", "🔥", true)
      ]
    ),
    r(
      "grilled-cheese",
      "Grilled cheese",
      "stove",
      "🧀",
      ["wheat", "milk"],
      [
        ["Bread", "🍞"],
        ["Cheese", "🧀"],
        ["Butter", "🧈"]
      ],
      [
        s("Butter one side of each bread slice", "🧈"),
        s("Put cheese between the bread, butter outside", "🧀"),
        s("Turn the pan handle in", "🍳", true),
        s("Cook on medium, 3 minutes a side", "⏲️"),
        s("Flip with a spatula, not my fingers", "🍳", true),
        s("Turn the stove off", "🔥", true)
      ]
    ),
    r(
      "hummus",
      "Hummus and vegetables",
      "no-cook",
      "🥕",
      ["sesame"],
      [
        ["Hummus", "🥣"],
        ["Carrots", "🥕"],
        ["Cucumber", "🥒"],
        ["Pita bread", "🫓"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Rinse the vegetables", "💧"),
        s("Cut them into sticks, knife away from me", "🔪", true),
        s("Put hummus in a bowl", "🥣"),
        s("Put the vegetables around it", "🥕"),
        s("Add the pita bread", "🫓")
      ]
    ),
    r(
      "fruit-salad",
      "Fruit salad with lime",
      "no-cook",
      "🍓",
      [],
      [
        ["Mango", "🥭"],
        ["Strawberries", "🍓"],
        ["Grapes", "🍇"],
        ["Lime", "🍋"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Rinse the fruit", "💧"),
        s("Cut the big pieces, knife away from me", "🔪", true),
        s("Put it all in a bowl", "🥣"),
        s("Squeeze lime on top", "🍋"),
        s("Stir it gently", "🥄")
      ]
    ),
    r(
      "guacamole",
      "Guacamole and chips",
      "no-cook",
      "🥑",
      [],
      [
        ["Avocado", "🥑"],
        ["Tomato", "🍅"],
        ["Lime", "🍋"],
        ["Chips", "🌽"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Ask for help cutting the avocado if I need it", "🔪", true),
        s("Scoop it into a bowl", "🥑"),
        s("Mash it with a fork", "🍴"),
        s("Add tomato and lime", "🍅"),
        s("Stir and serve with chips", "🌽")
      ]
    ),
    r(
      "summer-rolls",
      "Fresh summer rolls",
      "no-cook",
      "🥬",
      ["soy"],
      [
        ["Rice paper", "⚪"],
        ["Tofu", "🧈"],
        ["Lettuce", "🥬"],
        ["Cucumber", "🥒"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Cut the vegetables, knife away from me", "🔪", true),
        s("Dip one rice paper in warm water", "💧"),
        s("Put lettuce, cucumber and tofu on it", "🥬"),
        s("Fold the sides in, then roll it up", "🌯"),
        s("Make the next one", "🔁")
      ]
    ),
    r(
      "bean-bowl",
      "Rice and bean bowl",
      "microwave",
      "🍚",
      [],
      [
        ["Ready rice", "🍚"],
        ["Beans", "🫘"],
        ["Salsa", "🫙"],
        ["Avocado", "🥑"]
      ],
      [
        s("Open the rice bag a little", "🍚"),
        s("Microwave the rice 90 seconds", "⏲️"),
        s("Use oven mitts. The steam is hot!", "🧤", true),
        s("Put rice and beans in a bowl", "🫘"),
        s("Microwave 1 minute", "⏲️"),
        s("Use oven mitts to take it out", "🧤", true),
        s("Add salsa and avocado", "🥑")
      ]
    ),
    r(
      "mug-egg",
      "Egg in a mug",
      "microwave",
      "🥚",
      ["egg", "milk"],
      [
        ["Egg", "🥚"],
        ["Milk", "🥛"],
        ["Cheese", "🧀"]
      ],
      [
        s("Use a microwave-safe mug, not metal", "☕", true),
        s("Crack an egg into the mug", "🥚"),
        s("Add a little milk and stir", "🥛"),
        s("Microwave 45 seconds", "⏲️"),
        s("Use oven mitts to take it out. It's hot!", "🧤", true),
        s("Stir, then add cheese", "🧀")
      ]
    ),
    r(
      "dal",
      "Red lentil dal",
      "stove",
      "🍲",
      [],
      [
        ["Red lentils", "🟠"],
        ["Water", "💧"],
        ["Onion", "🧅"],
        ["Curry powder", "🟡"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Rinse the lentils", "💧"),
        s("Cut the onion, knife away from me", "🔪", true),
        s("Turn the pot handle in", "🍲", true),
        s("Boil lentils, water and onion", "🍲"),
        s("Stir in the curry powder", "🥄"),
        s("Cook 20 minutes on low and set a timer", "⏲️"),
        s("Turn the stove off", "🔥", true)
      ]
    ),
    r(
      "fried-rice",
      "Fried rice",
      "stove",
      "🍚",
      ["egg", "soy"],
      [
        ["Cooked rice", "🍚"],
        ["Egg", "🥚"],
        ["Peas", "🟢"],
        ["Soy sauce", "🫙"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Turn the pan handle in, away from the edge", "🍳", true),
        s("Heat a little oil on medium", "🫒"),
        s("Add the egg and stir", "🥚"),
        s("Add rice and peas", "🍚"),
        s("Stir for 5 minutes", "🥄"),
        s("Add soy sauce", "🫙"),
        s("Turn the stove off", "🔥", true)
      ]
    ),
    r(
      "bean-tacos",
      "Bean tacos",
      "stove",
      "🌮",
      ["milk"],
      [
        ["Corn tortillas", "🫓"],
        ["Beans", "🫘"],
        ["Cheese", "🧀"],
        ["Lettuce", "🥬"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Turn the pan handle in", "🍳", true),
        s("Warm the beans on medium", "🫘"),
        s("Stir until they are hot", "🥄"),
        s("Turn the stove off", "🔥", true),
        s("Put beans in each tortilla", "🌮"),
        s("Add cheese and lettuce", "🧀")
      ]
    ),
    r(
      "pancakes",
      "Pancakes",
      "stove",
      "🥞",
      ["wheat", "milk", "egg"],
      [
        ["Pancake mix", "🥣"],
        ["Milk", "🥛"],
        ["Egg", "🥚"],
        ["Syrup", "🍯"]
      ],
      [
        s("Wash my hands", "🧼", true),
        s("Stir the mix, milk and egg in a bowl", "🥣"),
        s("Turn the pan handle in", "🍳", true),
        s("Heat the pan on medium", "🍳"),
        s("Pour a small circle in the pan", "🥞"),
        s("Wait for bubbles, about 2 minutes", "⏲️"),
        s("Flip with a spatula, not my fingers", "🍳", true),
        s("Turn the stove off", "🔥", true),
        s("Add syrup", "🍯")
      ]
    )
  ]);
  /** Allergy reminder: which of the person's allergies are in a recipe. */
  const allergyWarnings = (recipe, allergies = []) => recipe.allergens.filter(a => allergies.some(x => x.toLowerCase().includes(a)));
  /** Reads simple allergy words from About me text ("I'm allergic to milk and eggs"). */
  function allergiesFrom(text) {
    const t = String(text || "").toLowerCase(),
      out = [];
    // Each allergen and the words in an ingredient that mean it.
    for (const [word, keys] of Object.entries({
      milk: ["milk", "dairy", "lactose"],
      egg: ["egg"],
      wheat: ["wheat", "gluten"],
      peanut: ["peanut"],
      soy: ["soy", "tofu"],
      sesame: ["sesame", "tahini"]
    }))
      if (keys.some(k => t.includes(k))) out.push(word);
    return out;
  }
  return { levels, recipes, allergyWarnings, allergiesFrom, find: id => recipes.find(x => x.id === id) || null };
})();
if (typeof module === "object" && module.exports) module.exports = recipeBook;
else globalThis.recipeBook = recipeBook;
