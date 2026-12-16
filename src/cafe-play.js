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
function emptyPlate(s){return s.layers.length===0&&s.drink===null;}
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
 * @param {{type:string,id?:string,index?:number}} a Authored action and optional item/index.
 * @returns {object} New state, or the original state when blocked.
 * @throws {Error} Unknown action or ingredient/drink.
 */
function transition(s,a){
 if(a.type==="pause")return {...s,paused:true};
 if(a.type==="resume")return {...s,paused:false};
 if(s.paused)return s;
 if(a.type==="idea")return copyCreation(s,ideas.find(idea=>idea.id===a.id));
 if(a.type==="remake")return copyCreation(s,Number.isInteger(a.index)&&a.index>=0&&a.index<s.served.length?s.served[a.index]:null);
 if(a.type==="add"){if(!ingredients.some(i=>i[0]===a.id))throw Error("Unknown ingredient");if(s.layers.length>=8)return s;return {...s,layers:[...s.layers,a.id]};}
 if(a.type==="undo")return {...s,layers:s.layers.slice(0,-1)};
 if(a.type==="drink"){if(a.id!==null&&!drinks.some(i=>i[0]===a.id))throw Error("Unknown drink");return {...s,drink:a.id};}
 if(a.type==="clear")return {...s,layers:[],drink:null};
 if(a.type==="serve"){if(!s.layers.length&&!s.drink)return s;return {...s,layers:[],drink:null,served:[...s.served.slice(-7),{layers:[...s.layers],drink:s.drink}]};}
 if(a.type==="removeServing"){if(!Number.isInteger(a.index)||a.index<0||a.index>=s.served.length)return s;return {...s,served:s.served.filter((_,i)=>i!==a.index)};}
 throw Error("Unknown café action");
}
const api={ingredients,drinks,ideas,emptyPlate,start,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.cafePlay=api;
})();