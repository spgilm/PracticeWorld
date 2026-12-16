/**
 * cafe-play.js — Independent free-play snack assembly. Ingredients, drinks and serving history are fictional and do not debit the wallet or consume pantry stock.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Free-play café: fictional food only; no real appliance or food safety claims.
const ingredients=[["bread","Bread"],["cheese","Cheese"],["lettuce","Lettuce"],["tomato","Tomato"],["cucumber","Cucumber"]];
const drinks=[["water","Water"],["tea","Tea"],["juice","Juice"]];
// Authored inspiration, never a required recipe or a scored target.
const ideas=Object.freeze([
 Object.freeze({id:"garden",label:"Garden sandwich",layers:Object.freeze(["bread","lettuce","tomato","bread"]),drink:"water"}),
 Object.freeze({id:"cheesy",label:"Cheesy toast stack",layers:Object.freeze(["bread","cheese","bread"]),drink:"tea"}),
 Object.freeze({id:"crunchy",label:"Crunchy veggie plate",layers:Object.freeze(["cucumber","tomato","lettuce"]),drink:"juice"})
]);
const layerLimit = 8;
const servingLimit = 8;

/** True only when no food or drink would be replaced by a new creation. */
function emptyPlate(s) {
  return s.layers.length === 0 && s.drink === null;
}

/** Check the bounds before retrieving or removing a saved serving. */
function validServingIndex(s, index) {
  return Number.isInteger(index) && index >= 0 && index < s.served.length;
}
/** Copy a creation into an empty draft without sharing mutable layer arrays. */
function copyCreation(s,creation){
 if(!creation||!emptyPlate(s))return s;
 return {...s,layers:[...creation.layers],drink:creation.drink};
}
/**
 * Initialize a fresh snack session.
 * @returns {object} Empty layers, drink, serving history and pause flag.
 */
function start(){return {layers:[],drink:null,served:[],paused:false};}
/**
 * Apply a fictional snack action; no shared wallet or pantry effects.
 * @param {object} s Current snack state.
 * @param {{type:string,id?:string|null,index?:number}} a Authored action and optional item/index.
 * @returns {object} New state, or the original state when blocked.
 * @throws {Error} Unknown action or ingredient/drink.
 */
function transition(s, a) {
  if (a.type === "pause") return {...s, paused: true};
  if (a.type === "resume") return {...s, paused: false};
  if (s.paused) return s;

  switch (a.type) {
    case "idea":
      return copyCreation(s, ideas.find(idea => idea.id === a.id));
    case "remake":
      return copyCreation(s, validServingIndex(s, a.index) ? s.served[a.index] : null);
    case "add":
      if (!ingredients.some(i => i[0] === a.id)) throw Error("Unknown ingredient");
      if (s.layers.length >= layerLimit) return s;
      return {...s, layers: [...s.layers, a.id]};
    case "undo":
      return {...s, layers: s.layers.slice(0, -1)};
    case "drink":
      if (a.id !== null && !drinks.some(i => i[0] === a.id)) throw Error("Unknown drink");
      return {...s, drink: a.id};
    case "clear":
      return {...s, layers: [], drink: null};
    case "serve":
      if (!s.layers.length && !s.drink) return s;
      return {
        ...s, layers: [], drink: null,
        served: [...s.served.slice(-(servingLimit - 1)), {layers: [...s.layers], drink: s.drink}]
      };
    case "removeServing":
      if (!validServingIndex(s, a.index)) return s;
      return {...s, served: s.served.filter((_, i) => i !== a.index)};
    default:
      throw Error("Unknown café action");
  }
}
const api={ingredients,drinks,ideas,layerLimit,servingLimit,emptyPlate,start,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.cafePlay=api;
})();