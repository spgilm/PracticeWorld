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

  if (a.type === "startService") {
    return s.service ? s : {...s, service: startService(a.seed)};
  }
  if (a.type === "service") {
    if (!s.service) return s;
    const service = serviceTransition(s.service, a.action);
    return service === s.service ? s : {...s, service};
  }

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
// Restaurant tickets use the same ingredient and drink catalogue as free play.
// The service plate is separate so entering work never replaces a personal snack.
const customers = Object.freeze(["Morgan", "Riley", "Jamie", "Taylor"]);
const serviceTables = Object.freeze([1, 2, 3, 4]);
const serviceLevels = Object.freeze(["guided", "mixed", "table"]);
const serviceRecipes = Object.freeze([
  ...ideas,
  Object.freeze({id: "fresh", label: "Fresh vegetable sandwich", layers: Object.freeze(["bread", "cucumber", "lettuce", "bread"]), drink: "juice"}),
  Object.freeze({id: "cheese", label: "Cheese sandwich", layers: Object.freeze(["bread", "cheese", "tomato", "bread"]), drink: "water"})
]);
const foodNames = new Map([...ingredients, ...drinks]);

/** Start a session-only restaurant shift with a reproducible customer sequence. */
function startService(seed = 1) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw Error("Invalid service seed");
  }
  return {
    seed, difficulty: "guided", stage: "ready", ticket: null,
    plate: start(), served: [], notice: "Choose when to welcome a customer."
  };
}

function advanceSeed(seed) {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0;
}

/**
 * Generate a ticket from authored recipes. Only table practice draws a table
 * number, preserving the established guided and mixed order sequences.
 */
function nextTicket(service) {
  let seed = advanceSeed(service.seed);
  const recipe = serviceRecipes[(seed >>> 16) % serviceRecipes.length];
  seed = advanceSeed(seed);
  const customer = customers[(seed >>> 16) % customers.length];
  seed = advanceSeed(seed);
  const drink = service.difficulty === "guided"
    ? recipe.drink : [null, ...drinks.map(item => item[0])][(seed >>> 16) % 4];
  const ticket = {customer, label: recipe.label, layers: [...recipe.layers], drink};
  if (service.difficulty === "table") {
    seed = advanceSeed(seed);
    ticket.table = serviceTables[(seed >>> 16) % serviceTables.length];
  }
  return {
    ...service, seed, stage: "order", plate: start(), ticket,
    notice: customer + " is ready to order."
  };
}

/** Compare the complete layer sequence and drink; order and quantity both matter. */
function matchesTicket(plate, ticket) {
  return !!ticket && plate.drink === ticket.drink &&
    plate.layers.length === ticket.layers.length &&
    plate.layers.every((id, index) => id === ticket.layers[index]);
}

/** Identify the first difference without altering the plate or ticket. */
function serviceHint(service) {
  const {ticket, plate, stage} = service;
  if (!ticket) return "Welcome a customer whenever you are ready.";
  if (stage === "delivery") return "Bring the prepared order to table " + ticket.table + ".";
  if (stage === "order") return "Ask the customer to repeat the order, or accept it when ready.";
  if (stage === "done") return "You can welcome another customer or return to free play.";
  const sharedLength = Math.min(plate.layers.length, ticket.layers.length);
  for (let index = 0; index < sharedLength; index++) {
    if (plate.layers[index] !== ticket.layers[index]) {
      return "Layer " + (index + 1) + " should be " + foodNames.get(ticket.layers[index]) +
        ". Undo ingredients or clear the plate to change it.";
    }
  }
  if (plate.layers.length > ticket.layers.length) return "There are extra layers. Undo the extra ingredients.";
  if (plate.layers.length < ticket.layers.length) {
    return "Next requested ingredient: " + foodNames.get(ticket.layers[plate.layers.length]) + ".";
  }
  if (plate.drink !== ticket.drink) {
    return ticket.drink ? "The requested drink is " + foodNames.get(ticket.drink) + "." : "This order has no drink.";
  }
  return "Your preparation matches the order. Review it whenever you are ready.";
}

/** Repeat the fictional request without modifying any work in progress. */
function repeatTicket(service) {
  const {ticket} = service;
  if (!ticket) return service;
  const drink = ticket.drink ? foodNames.get(ticket.drink) : "no drink";
  return {...service, notice: ticket.customer + ": " + ticket.layers.map(id => foodNames.get(id)).join(", ") +
    "; " + drink + (ticket.table ? "; table " + ticket.table : "") + ", please."};
}

/** Archive an independent completed order only after successful handoff. */
function completeService(service) {
  const entry = {customer: service.ticket.customer, layers: [...service.plate.layers], drink: service.plate.drink};
  if (service.ticket.table) entry.table = service.ticket.table;
  return {
    ...service, stage: "done", plate: start(),
    served: [...service.served.slice(-(servingLimit - 1)), entry],
    notice: service.ticket.customer + " received the requested order. Thank you!"
  };
}

/** Move between customer, preparation, review and serving without touching free play. */
function serviceTransition(service, action) {
  const {type, id} = action;
  switch (type) {
    case "difficulty":
      if (!serviceLevels.includes(id)) throw Error("Invalid service difficulty");
      return service.stage === "ready" || service.stage === "done"
        ? {...service, difficulty: id} : service;
    case "customer":
      return ["ready", "done"].includes(service.stage) ? nextTicket(service) : service;
    case "repeat":
      return ["order", "prepare", "review", "delivery"].includes(service.stage) ? repeatTicket(service) : service;
    case "accept":
      return service.stage === "order"
        ? {...service, stage: "prepare", notice: "Prepare the requested food and drink."} : service;
    case "add":
    case "undo":
    case "drink":
    case "clear": {
      if (service.stage !== "prepare") return service;
      const plate = transition(service.plate, action);
      return {...service, plate};
    }
    case "review":
      return service.stage === "prepare"
        ? {...service, stage: "review", notice: "Check the plate and drink against the order."} : service;
    case "edit":
      return ["review", "delivery"].includes(service.stage)
        ? {...service, stage: "prepare", notice: "You can adjust the order."} : service;
    case "serve":
      if (service.stage !== "review") return service;
      if (!matchesTicket(service.plate, service.ticket)) {
        return {...service, notice: "The order does not match yet. Edit the plate or ask for a hint."};
      }
      return service.ticket.table
        ? {...service, stage: "delivery", notice: "The order is ready. Choose the customer's table."}
        : completeService(service);
    case "deliver":
      if (!serviceTables.includes(id)) throw Error("Invalid table");
      if (service.stage !== "delivery") return service;
      if (id !== service.ticket.table) {
        return {...service, notice: "That is a different table. Check the order or ask for a hint."};
      }
      return completeService(service);
    case "cancel":
      if (!["order", "prepare", "review", "delivery"].includes(service.stage)) return service;
      return {...service, stage: "ready", ticket: null, plate: start(), notice: "Order set aside. Choose what to do next."};
    default:
      throw Error("Unknown restaurant action");
  }
}

const api={ingredients,drinks,ideas,layerLimit,servingLimit,emptyPlate,start,transition,startService,serviceTransition,matchesTicket,serviceHint,serviceTables};if(typeof module!=="undefined")module.exports=api;else globalThis.cafePlay=api;
})();