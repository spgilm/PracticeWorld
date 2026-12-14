/**
 * avatar.js — Allowlisted fictional appearance model and explicit device-local persistence. Sanitize stored input and never store names or participant records.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Fictional appearance only. No photographs, personal identifiers, or inferred traits.
const options={
 skin:[["light","Light","#f5cfae"],["peach","Peach","#edb68b"],["tan","Tan","#dca878"],["warm","Warm brown","#b77e59"],["brown","Brown","#986244"],["deep","Deep brown","#63402f"]],
 hair:[["black","Black","#292728"],["dark","Dark brown","#47352b"],["brown","Brown","#815c43"],["blond","Blond","#d7ad59"],["red","Red","#aa5336"],["gray","Gray","#a7a5af"],["purple","Purple","#7755aa"]],
 style:[["short","Short"],["curls","Curly"],["waves","Wavy"],["bob","Bob"],["sweep","Side swept"],["long","Long"],["braids","Braids"],["bald","No hair"]],
 eyes:[["brown","Brown","#302b28"],["blue","Blue","#477cad"],["green","Green","#477a55"],["gray","Gray","#737b89"]],
 glasses:[["none","No glasses"],["round","Round glasses"],["square","Square glasses"]],
 facial:[["none","No facial hair"],["beard","Beard"],["mustache","Mustache"]],
 outfit:[["teal","Teal","#286c62"],["blue","Blue","#385a93"],["plum","Plum","#85476d"],["gold","Gold","#94601e"]],
 accessory:[["none","None"],["hat","Hat"],["scarf","Scarf"],["bag","Bag"],["headphones","Headphones"]]
};
const defaults=Object.freeze({skin:"tan",hair:"dark",style:"short",eyes:"brown",glasses:"none",facial:"none",outfit:"teal",accessory:"none"});
/** Create independent default appearance state. */
function start(){return {...defaults};}
/** Validate a single category choice and return a new appearance object. */
function update(s,key,value){if(!Object.hasOwn(options,key)||!options[key].some(o=>o[0]===value))throw Error("Unknown appearance choice");return {...s,[key]:value};}
/** Copy only allowlisted option values; ignore unknown properties and malformed saved records. */
function sanitize(value){const s=start();if(!value||typeof value!=="object"||Array.isArray(value))return s;for(const key of Object.keys(options))if(Object.hasOwn(value,key)&&options[key].some(o=>o[0]===value[key]))s[key]=value[key];return s;}
/** Resolve the authored color associated with a selected option. */
function color(s,key){return options[key]?.find(o=>o[0]===s[key])?.[2];}
/** Read optional browser-local appearance; invalid or blocked storage falls back to defaults. */
function load(storage){try{return sanitize(JSON.parse(storage.getItem("practiceworld.avatar.v1")));}catch{return start();}}
/** Persist sanitized appearance only on explicit request. */
function save(storage,s){storage.setItem("practiceworld.avatar.v1",JSON.stringify(sanitize(s)));}
/** Remove only the avatar storage key. */
function forget(storage){storage.removeItem("practiceworld.avatar.v1");}
const api={options,start,update,sanitize,color,load,save,forget};if(typeof module!=="undefined")module.exports=api;else globalThis.avatarKit=api;
})();