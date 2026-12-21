/** recipes.js — Cooking 2.0: ten picture recipes from no-cook to stovetop. Steps have a picture,
 * and safety steps are marked. Stove recipes always include a safety step. */
const recipeBook=(()=>{
  const s=(text,pic,safety=false)=>Object.freeze({text,pic,safety});
  const r=(id,title,level,pic,allergens,ingredients,steps)=>Object.freeze({id,title,level,pic,allergens,ingredients:Object.freeze(ingredients),steps:Object.freeze(steps)});
  const levels=Object.freeze({"no-cook":"No cooking","microwave":"Microwave","stove":"Stovetop"});
  const recipes=Object.freeze([
    r("sandwich","Turkey sandwich","no-cook","🥪",["wheat"],[["Bread","🍞"],["Turkey","🦃"],["Cheese","🧀"],["Lettuce","🥬"]],[s("Wash my hands","🧼",true),s("Put 2 slices of bread on a plate","🍞"),s("Add turkey and cheese","🧀"),s("Add lettuce","🥬"),s("Put the top bread on","🥪"),s("Put food away in the fridge","🧊")]),
    r("cereal","Cereal and milk","no-cook","🥣",["milk","wheat"],[["Cereal","🥣"],["Milk","🥛"],["Banana","🍌"]],[s("Get a bowl and spoon","🥄"),s("Pour cereal halfway","🥣"),s("Add milk","🥛"),s("Slice a banana on top, cutting away from me","🔪",true),s("Put the milk back in the fridge","🧊")]),
    r("salad","Garden salad","no-cook","🥗",[],[["Lettuce","🥬"],["Tomato","🍅"],["Cucumber","🥒"],["Dressing","🫙"]],[s("Wash my hands","🧼",true),s("Rinse the vegetables","💧"),s("Cut on a cutting board, knife away from me","🔪",true),s("Put it all in a bowl","🥗"),s("Add dressing and toss","🫙")]),
    r("yogurt","Yogurt parfait","no-cook","🍨",["milk"],[["Yogurt","🍨"],["Granola","🥣"],["Berries","🫐"]],[s("Get a cup","🥤"),s("Add a layer of yogurt","🍨"),s("Add granola","🥣"),s("Add berries","🫐"),s("Repeat the layers","🔁")]),
    r("oatmeal","Microwave oatmeal","microwave","🥣",["wheat"],[["Oats","🌾"],["Water","💧"],["Honey","🍯"]],[s("Use a microwave-safe bowl, not metal","🥣",true),s("Add half a cup of oats and 1 cup of water","💧"),s("Microwave 2 minutes","⏲️"),s("Use oven mitts to take it out. It's hot!","🧤",true),s("Stir and add honey","🍯")]),
    r("baked-potato","Microwave baked potato","microwave","🥔",["milk"],[["Potato","🥔"],["Butter","🧈"],["Cheese","🧀"]],[s("Wash the potato","💧"),s("Poke it with a fork 5 times","🍴"),s("Microwave 5 minutes on a plate","⏲️"),s("Use oven mitts. It's very hot!","🧤",true),s("Cut it open and add butter and cheese","🧈")]),
    r("quesadilla","Microwave quesadilla","microwave","🌮",["wheat","milk"],[["Tortilla","🫓"],["Cheese","🧀"],["Salsa","🫙"]],[s("Put a tortilla on a plate","🫓"),s("Add cheese on half","🧀"),s("Fold it over","🌮"),s("Microwave 45 seconds","⏲️"),s("Let it cool a minute before eating","⏳",true),s("Add salsa","🫙")]),
    r("eggs","Scrambled eggs","stove","🍳",["egg","milk"],[["Eggs","🥚"],["Milk","🥛"],["Butter","🧈"]],[s("Crack 2 eggs into a bowl","🥚"),s("Add a little milk and stir","🥛"),s("Turn the pan handle in, away from the edge","🍳",true),s("Melt butter on medium heat","🧈"),s("Stir the eggs until cooked","🥄"),s("Turn the stove off","🔥",true)]),
    r("pasta","Pasta with sauce","stove","🍝",["wheat"],[["Pasta","🍝"],["Sauce","🥫"],["Water","💧"]],[s("Fill a pot with water","💧"),s("Turn the pot handle in","🍲",true),s("Boil the water, then add pasta","🍝"),s("Cook 10 minutes and set a timer","⏲️"),s("Ask for help draining hot water if I need it","🧤",true),s("Warm the sauce and mix","🥫"),s("Turn the stove off","🔥",true)]),
    r("grilled-cheese","Grilled cheese","stove","🧀",["wheat","milk"],[["Bread","🍞"],["Cheese","🧀"],["Butter","🧈"]],[s("Butter one side of each bread slice","🧈"),s("Put cheese between the bread, butter outside","🧀"),s("Turn the pan handle in","🍳",true),s("Cook on medium, 3 minutes a side","⏲️"),s("Flip with a spatula, not my fingers","🍳",true),s("Turn the stove off","🔥",true)])
  ]);
  /** Allergy reminder: which of the person's allergies are in a recipe. */
  const allergyWarnings=(recipe,allergies=[])=>recipe.allergens.filter(a=>allergies.some(x=>x.toLowerCase().includes(a)));
  /** Reads simple allergy words from About me text ("I'm allergic to milk and eggs"). */
  function allergiesFrom(text) {
    const t=String(text||"").toLowerCase(), out=[];
    for(const [word,keys] of Object.entries({milk:["milk","dairy","lactose"],egg:["egg"],wheat:["wheat","gluten"],peanut:["peanut"]})) if(keys.some(k=>t.includes(k))) out.push(word);
    return out;
  }
  return {levels,recipes,allergyWarnings,allergiesFrom,find:id=>recipes.find(x=>x.id===id)||null};
})();
if(typeof module==="object"&&module.exports) module.exports=recipeBook; else globalThis.recipeBook=recipeBook;
