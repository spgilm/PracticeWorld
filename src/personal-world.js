/**
 * personal-world.js — Session-local shared wallet, apartment, garden, bowling, pet, souvenir and collection state. Fictional purchases are bounded and reversible choices remain available.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Local fictional play state; no participant identity, messages, real money or rewards for compliance.
const decor=[["plant","Plant","🪴"],["art","Wall art","🖼️"],["lamp","Lamp","💡"],["rug","Rug","▧"]];
const outfits=["teal","blue","plum","gold"],themes=["sage","ocean","sand"];
const crops=["basil","sunflower","tomato","mint","lavender"],missions=[["garden","Explore gardening"],["bowling","Try bowling"],["apartment","Decorate your space"]];
/**
 * Initialize a fresh personal world and fictional wallet.
 * @returns {object} Independent world state and empty collections.
 */
function start(){return {wallet:20,orders:[],decor:[],outfit:"teal",theme:"sage",garden:{},pins:10,standing:Array.from({length:10},(_,i)=>i),rolls:0,rollPower:"standard",mission:null,positions:{},depths:{},harvests:{},painting:Array(12).fill("cream"),pet:null,petAction:null,memories:[],souvenirs:[],event:null};}
/**
 * Authorize a single fictional purchase and append a bounded order record.
 * @param {object} s Current personal world.
 * @param {string} id Authored purchase venue.
 * @param {number} amount Nonnegative integer fictional price.
 * @returns {{state:object,accepted:boolean}} Unchanged world if funds insufficient; otherwise debited copy.
 * @throws {Error} Invalid venue or amount.
 */
function purchase(s,id,amount){if(!["cafe","store"].includes(id)||!Number.isInteger(amount)||amount<0)throw Error("Invalid purchase");if(amount>s.wallet)return {state:s,accepted:false};return {state:{...s,wallet:s.wallet-amount,orders:[...s.orders.slice(-49),{id,amount}]},accepted:true};}
/** Return growing crop IDs in catalogue order; mature and absent plants are excluded. */
function growingCrops(s) {
 return crops.filter(id=>Object.hasOwn(s.garden,id)&&s.garden[id]<2);
}
/** A saved artwork may be copied only onto an empty studio canvas. */
function isBlankPainting(state) {
 return state.painting.every(color => color === "cream");
}
/**
 * Apply one validated personal-world action.
 * @param {object} s Current personal world.
 * @param {object} a Authored action with feature-specific fields.
 * @returns {object} Resulting world; preserves unrelated state.
 */
function transition(s,a){
 if (a.type === "startLaundry") return s.laundry ? s : {...s, laundry: startLaundry(a.seed)};
 if (a.type === "laundry") return s.laundry ? {...s, laundry: laundryTransition(s.laundry, a.action)} : s;
 if(a.type==="decor"){if(!decor.some(d=>d[0]===a.id))throw Error("Unknown decoration");return {...s,decor:s.decor.includes(a.id)?s.decor.filter(x=>x!==a.id):[...s.decor,a.id]};}
 if(a.type==="position"){if(!s.decor.includes(a.id)||!["left","middle","right"].includes(a.slot))throw Error("Invalid furniture placement");return {...s,positions:{...s.positions,[a.id]:a.slot}};}
 if(a.type==="depth"){if(!s.decor.includes(a.id)||!["back","front"].includes(a.row))throw Error("Invalid furniture depth");return {...s,depths:{...s.depths,[a.id]:a.row}};}
 if(a.type==="paint"){if(!Number.isInteger(a.cell)||a.cell<0||a.cell>=12||!palette.includes(a.color))throw Error("Invalid paint action");return {...s,painting:s.painting.map((v,i)=>i===a.cell?a.color:v)};}
 if(a.type==="clearPainting")return {...s,painting:Array(12).fill("cream")};
 if (a.type === "loadPainting") {
  if (!Array.isArray(a.tiles) || a.tiles.length !== 12 ||
      Array.from(a.tiles).some(color => !palette.includes(color))) {
   throw Error("Invalid painting");
  }
  if (!isBlankPainting(s)) return s;
  return {...s, painting: [...a.tiles]};
 }
 if(a.type==="pet"){if(a.id!==null&&!pets.includes(a.id))throw Error("Unknown pet");return {...s,pet:a.id,petAction:null};}
 if(a.type==="petAction"){if(!s.pet||!["play","brush","rest"].includes(a.id))return s;return {...s,petAction:a.id};}
 if(a.type==="memory"){if(!memoryPlaces.includes(a.id))throw Error("Unknown memory");return s.memories.includes(a.id)?s:{...s,memories:[...s.memories,a.id]};}
 if(a.type==="forgetMemory")return {...s,memories:s.memories.filter(id=>id!==a.id)};
 if(a.type==="souvenir"){const item=souvenirs.find(i=>i[0]===a.id);if(!item)throw Error("Unknown souvenir");if(s.souvenirs.includes(a.id)||s.wallet<item[2])return s;return {...s,wallet:s.wallet-item[2],souvenirs:[...s.souvenirs,a.id],orders:[...s.orders.slice(-49),{id:"souvenir:"+a.id,amount:item[2]}]};}
 if(a.type==="event"){if(a.id!==null&&!events.includes(a.id))throw Error("Unknown event");return {...s,event:a.id};}
 if(a.type==="outfit"){if(!outfits.includes(a.id))throw Error("Unknown outfit");return {...s,outfit:a.id};}
 if(a.type==="theme"){if(!themes.includes(a.id))throw Error("Unknown theme");return {...s,theme:a.id};}
 if(a.type==="mission"){if(a.id!==null&&!missions.some(m=>m[0]===a.id))throw Error("Unknown mission");return {...s,mission:a.id};}
 if(a.type==="plant"){if(!crops.includes(a.id))throw Error("Unknown seed");if(Object.hasOwn(s.garden,a.id))return s;return {...s,garden:{...s.garden,[a.id]:0}};}
 // Optional low-effort watering applies only one growth step to each growing plant.
 if(a.type==="waterGarden"){
  const growing=growingCrops(s);
  return growing.reduce((world,id)=>transition(world,{type:"water",id}),s);
 }
 if(a.type==="water"){if(!Object.hasOwn(s.garden,a.id)||s.garden[a.id]>=2)return s;return {...s,garden:{...s.garden,[a.id]:s.garden[a.id]+1}};}
 if(a.type==="harvest"){if(s.garden[a.id]!==2)return s;const garden={...s.garden};delete garden[a.id];return {...s,garden,harvests:{...s.harvests,[a.id]:Math.min(99,(s.harvests[a.id]||0)+1)}};}
 if(a.type==="rollPower"){if(!["gentle","standard"].includes(a.id))throw Error("Invalid roll strength");return {...s,rollPower:a.id};}
 if(a.type==="roll"){if(!["left","center","right"].includes(a.id))throw Error("Unknown direction");if(!s.pins)return s;const order=pinPaths[a.id],hits=order.filter(i=>s.standing.includes(i)).slice(0,s.rollPower==="gentle"?(a.id==="center"?2:1):(a.id==="center"?5:3));const standing=s.standing.filter(i=>!hits.includes(i));return {...s,pins:standing.length,standing,rolls:s.rolls+1};}
 if(a.type==="resetLane")return {...s,pins:10,standing:Array.from({length:10},(_,i)=>i),rolls:0};
 throw Error("Unknown world action");
}
// Simplified directional pin paths, not a real bowling physics model.
const pinPaths={left:[1,3,6,0,4,7,2,5,8,9],center:[0,1,2,4,7,3,5,6,8,9],right:[2,5,9,0,4,8,1,3,7,6]};
const souvenirs=[["postcard","Town postcard",2],["model","Miniature town model",4],["vase","Decorative vase",3]];
const palette=["cream","teal","blue","plum","gold","green"],pets=["cat","dog","rabbit"],memoryPlaces=["apartment","garden","bowling","studio","pets","festival"],events=["Music in the square","Art exhibition","Garden gathering"];
// Fictional care labels describe this simulation only, not real appliance instructions.
const laundryItems = Object.freeze([
 ["shirt", "Shirt", "👕", "colors"], ["socks", "White socks", "🧦", "lights"],
 ["towel", "White towel", "▧", "lights"], ["trousers", "Trousers", "👖", "colors"],
 ["scarf", "Scarf", "🧣", "delicates"]
].map(Object.freeze));
const laundryGroups = Object.freeze(["lights", "colors", "delicates"]);

/** Generate a reproducible basket with unique garment identities. */
function startLaundry(seed = 1, difficulty = "guided") {
 if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw Error("Invalid laundry seed");
 if (!["guided", "mixed"].includes(difficulty)) throw Error("Invalid laundry difficulty");
 const items = [...laundryItems];
 const basket = [];
 const count = difficulty === "guided" ? 3 : 5;
 while (basket.length < count) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  basket.push(items.splice((seed >>> 16) % items.length, 1)[0][0]);
 }
 return {seed, difficulty, basket, sorted: {}, held: null, group: null, setting: null,
  stage: "sort", folded: [], notice: "Select a garment and match its practice care label."};
}

/** Move garments through sorting, a simulated wash, drying and folding. */
function laundryTransition(state, action) {
 const {type, id} = action;
 const garment = laundryItems.find(item => item[0] === id);
 const feedback = notice => ({...state, notice});
 switch (type) {
  case "new":
   return state.stage === "done" ? startLaundry(state.seed, id) : state;
  case "select":
   return state.stage === "sort" && state.basket.includes(id) ? {...state, held: id} : state;
  case "sort":
   if (!laundryGroups.includes(id)) throw Error("Unknown laundry group");
   if (state.stage !== "sort" || !state.held) return state;
   if (laundryItems.find(item => item[0] === state.held)[3] !== id) return feedback("Check the practice care label.");
   return {...state, basket: state.basket.filter(item => item !== state.held),
    sorted: {...state.sorted, [state.held]: id}, held: null, notice: "Garment sorted."};
  case "return":
   if (state.stage !== "sort" || !Object.hasOwn(state.sorted, id)) return state;
   const sorted = {...state.sorted};
   delete sorted[id];
   return {...state, sorted, basket: [...state.basket, id]};
  case "load":
   if (!laundryGroups.includes(id)) throw Error("Unknown laundry group");
   if (state.stage !== "sort" || state.basket.length || !Object.values(state.sorted).includes(id)) return state;
   return {...state, group: id, setting: null, stage: "wash", notice: "Choose the matching simulated wash setting."};
  case "setting":
   if (!laundryGroups.includes(id)) throw Error("Unknown wash setting");
   return state.stage === "wash" ? {...state, setting: id} : state;
  case "wash":
   if (state.stage !== "wash") return state;
   return state.setting === state.group ? {...state, stage: "dry", notice: "Simulated wash complete. Choose to dry the load."} : feedback("Match the setting to the selected load.");
  case "dry":
   return state.stage === "dry" ? {...state, stage: "fold", notice: "Choose each garment to fold."} : state;
  case "fold":
   if (!garment) throw Error("Unknown garment");
   if (state.stage !== "fold" || state.sorted[id] !== state.group) return state;
   const remaining = {...state.sorted};
   delete remaining[id];
   const more = Object.values(remaining).includes(state.group);
   return {...state, sorted: remaining, folded: [...state.folded, id],
    stage: more ? "fold" : Object.keys(remaining).length ? "sort" : "done",
    notice: more ? "Garment folded." : Object.keys(remaining).length ? "Choose another load." : "Laundry practice complete."};
  default: throw Error("Unknown laundry action");
 }
}

const api={laundryItems,laundryGroups,startLaundry,laundryTransition,souvenirs,pinPaths,palette,pets,memoryPlaces,events,decor,outfits,themes,crops,missions,growingCrops,isBlankPainting,start,purchase,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.personalWorld=api;
})();