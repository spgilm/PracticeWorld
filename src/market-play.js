/**
 * Connected free play: basket, cupboard, picnic and companion state.
 * Fictional goods only. Checkout validates all conditions before debiting the shared wallet.
 */
(() => {
  "use strict";

  // Stable catalogue IDs are used in inventory arrays; repeated IDs represent quantities.
  const goods = [
    ["bread", "Bread", 2, "bread"],
    ["cheese", "Cheese", 3, "cheese"],
    ["tomato", "Tomato", 2, "tomato"],
    ["cucumber", "Cucumber", 2, "cucumber"],
    ["water", "Water", 1, "water"],
    ["juice", "Juice", 2, "juice"]
  ];
  const ids = goods.map(g => g[0]);
  // Optional, reusable authored shopping plans. They never reserve stock or authorize payment.
  const shoppingLists = Object.freeze({
    picnic:Object.freeze({label:"Picnic list",items:Object.freeze(["bread","cheese","water"])}),
    sandwich:Object.freeze({label:"Sandwich list",items:Object.freeze(["bread","cheese","tomato"])}),
    drinks:Object.freeze({label:"Drinks list",items:Object.freeze(["water","juice"])})
  });
  /** Derive each planned item's presence from the actual basket, without changing inventory. */
  function listProgress(s) {
    const plan=Object.hasOwn(shoppingLists,s.shoppingList)?shoppingLists[s.shoppingList]:null;
    return plan?plan.items.map(id=>({id,name:goods.find(g=>g[0]===id)[1],inBasket:s.basket.includes(id)})):[];
  }
  const maxCount = 8;
  const storageCapacity = 32;
  const historyLimit = 8;

  /** Create independent, empty session state. No stock or personal data persists. */
  /**
   * Create independent empty market state.
   * @returns {object} Empty basket, inventory, picnic and companion state.
   */
  function start() {
    return {
      basket: [], pantry: [], picnic: [], served: [], shoppingList: null,
      paused: false, review: false, notice: "Choose something from the shelf.",
      pet: null, petToy: null, petPose: "rest"
    };
  }

  /** Sum each item's authored price, including duplicates. */
  /**
   * Sum the authored price of all basket items.
   * @param {object} s Current market state.
   * @returns {number} Fictional integer total.
   */
  function total(s) {
    return s.basket.reduce((n, id) => n + goods.find(g => g[0] === id)[2], 0);
  }

  /** Remove exactly one unit without mutating or reordering the source array. */
  /**
   * Remove exactly one matching item.
   * @param {string[]} list Source item identifiers.
   * @param {string} id Item to remove.
   * @returns {string[]} List without the first matching unit; original if absent.
   */
  function without(list, id) {
    const i = list.indexOf(id);
    return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)];
  }

  /** Apply one action. A paused session does not accept inventory or pet changes. */
  /**
   * Apply one validated market or companion action.
   * @param {object} s Current market state.
   * @param {object} a Authored action, including optional item identifier.
   * @returns {object} Next state or unchanged state when blocked.
   */
  function transition(s, a) {
    if (a.type === "pause") return { ...s, paused: true };
    if (a.type === "resume") return { ...s, paused: false };
    if (s.paused) return s;
    if (["add", "remove", "pack", "unpack"].includes(a.type) && !ids.includes(a.id)) {
      throw Error("Unknown grocery");
    }

    switch (a.type) {
      // Shopping: a reviewed basket must be reopened before editing.
      case "shoppingList":
        if (a.id !== null && !Object.hasOwn(shoppingLists,a.id)) throw Error("Unknown shopping list");
        return s.shoppingList===a.id?s:{...s,shoppingList:a.id};
      case "add":
        return s.review || s.basket.length >= maxCount ? s : {
          ...s, basket: [...s.basket, a.id], notice: "Added " + a.id + "."
        };
      case "remove":
        return s.review || !s.basket.includes(a.id) ? s : {
          ...s, basket: without(s.basket, a.id), notice: "Returned " + a.id + "."
        };
      case "review":
        return s.basket.length ? { ...s, review: true, notice: "Check your basket before paying." } : s;
      case "back":
        return { ...s, review: false, notice: "Change your basket whenever you like." };

      // Packing moves one unit between containers; it cannot create inventory.
      case "pack":
        return !s.pantry.includes(a.id) || s.picnic.length >= maxCount ? s : {
          ...s, pantry: without(s.pantry, a.id), picnic: [...s.picnic, a.id]
        };
      case "unpack":
        return !s.picnic.includes(a.id) ? s : {
          ...s, picnic: without(s.picnic, a.id), pantry: [...s.pantry, a.id]
        };
      case "serve":
        // Serving consumes packed stock, retaining only bounded creation history.
        return !s.picnic.length ? s : {
          ...s, served: [...s.served.slice(-(historyLimit - 1)), [...s.picnic]], picnic: []
        };

      // Pets are optional. Selecting a toy alone does not perform the interaction.
      case "pet":
        if (!["cat", "dog", "rabbit", null].includes(a.id)) throw Error("Unknown pet");
        return { ...s, pet: a.id, petToy: null, petPose: "rest" };
      case "toy":
        if (!["ball", "brush", "blanket", "ribbon", "window", null].includes(a.id)) throw Error("Unknown toy");
        return !s.pet ? s : { ...s, petToy: a.id };
      case "interact":
        return !s.pet || !s.petToy ? s : {
          ...s, petPose: { ball: "play", brush: "brush", blanket: "rest", ribbon: "chase", window: "watch" }[s.petToy], petToy: null
        };
      default:
        throw Error("Unknown play action");
    }
  }

  /**
   * Complete one fictional purchase using the injected shared-wallet function.
   * Failure retains goods and wallet. Acceptance clears the basket once, preventing repeat debit.
   */
  /**
   * Validate review, funds and capacity before transferring purchased stock.
   * @param {object} s Current market state.
   * @param {object} world Shared personal world.
   * @param {function(object,string,number):object} purchase Authoritative wallet debit function.
   * @returns {{state:object,world:object,accepted:boolean}} Paired market/world outcome; commit together.
   */
  function checkout(s, world, purchase) {
    if (s.paused || !s.review || !s.basket.length) return { state: s, world, accepted: false };
    if (s.pantry.length + s.picnic.length + s.basket.length > storageCapacity) {
      return {
        state: { ...s, notice: "Your cupboard and bag are full. You can use some groceries first." },
        world, accepted: false
      };
    }
    const paid = purchase(world, "store", total(s));
    if (!paid.accepted) {
      return {
        state: { ...s, notice: "You do not have enough practice money. You can return items or leave." },
        world, accepted: false
      };
    }
    return {
      state: {
        ...s, pantry: [...s.pantry, ...s.basket], basket: [], review: false,
        notice: "Groceries are now in your cupboard."
      },
      world: paid.state, accepted: true
    };
  }

  // The same domain API runs in Node regression tests and browser classic scripts.
  const api = { goods, shoppingLists, listProgress, start, total, transition, checkout };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.marketPlay = api;
})();
