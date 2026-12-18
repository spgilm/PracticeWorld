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
  const petToys = Object.freeze([
    Object.freeze(["ball","Ball","⚾","play"]),
    Object.freeze(["brush","Brush","🪮","brush"]),
    Object.freeze(["blanket","Blanket","🧺","rest"])
  ]);
  const ids = goods.map(g => g[0]);
  const maxCount = 8;
  const storageCapacity = 32;
  const historyLimit = 8;

  /**
   * Create independent empty market state.
   * @returns {object} Empty basket, inventory, picnic and companion state.
   */
  function start() {
    return {
      basket: [], pantry: [], picnic: [], served: [],
      paused: false, review: false, notice: "Choose something from the shelf.",
      pet: null, petToy: null, petPose: "rest"
    };
  }

  /**
   * Sum the authored price of all basket items.
   * @param {object} s Current market state.
   * @returns {number} Fictional integer total.
   */
  function total(s) {
    return s.basket.reduce((n, id) => n + goods.find(g => g[0] === id)[2], 0);
  }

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

    if (a.type === "startShift") return s.shift ? s : {...s, shift: startShift(a.seed, a.difficulty)};
    if (a.type === "shift") {
      if (!s.shift) return s;
      const shift = shiftTransition(s.shift, a.action);
      return shift === s.shift ? s : {...s, shift};
    }

    switch (a.type) {
      // Shopping: a reviewed basket must be reopened before editing.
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
        if (!petToys.some(t => t[0] === a.id)) throw Error("Unknown toy");
        return !s.pet ? s : { ...s, petToy: a.id };
      case "interact":
        return !s.pet || !s.petToy ? s : {
          ...s, petPose: petToys.find(t => t[0] === s.petToy)[3], petToy: null
        };
      // Quick play uses the same two authoritative transitions, without discarding a chosen toy.
      case "quickInteract":
        if (!petToys.some(t => t[0] === a.id)) throw Error("Unknown toy");
        if (!canQuickInteract(s)) return s;
        return transition(transition(s, {type:"toy", id:a.id}), {type:"interact"});
      default:
        throw Error("Unknown play action");
    }
  }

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
  /** Whether quick play can start without discarding a selected toy. */
  function canQuickInteract(s) {
    return !s.paused && !!s.pet && !s.petToy;
  }

  // Employee practice uses the same product catalogue as shopping, but no
  // transaction can debit the player's personal wallet or cupboard.
  const shiftSections = Object.freeze({bread: "bakery", cheese: "chilled", tomato: "produce", cucumber: "produce", water: "drinks", juice: "drinks"});
  const changeDenominations = Object.freeze([2000, 1000, 500, 100, 25, 10, 5, 1]);
  const paymentBills = [500, 1000, 2000, 5000];
  const centsOffsets = [25, 50, 75, 25, 50, 75];
  const shiftCapacity = 24;

  /** Begin an optional shift with a reproducible order sequence and a delivery. */
  function startShift(seed = 1, difficulty = "simple") {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw Error("Invalid shift seed");
    if (!["simple", "mixed"].includes(difficulty)) throw Error("Invalid difficulty");
    return {
      seed, difficulty, delivery: ids.flatMap(id => [id, id]), shelf: [],
      held: null, order: [], picked: [], scanned: [], paid: 0, change: [],
      stage: "stock", notice: "Choose a delivery item and its shelf.", completed: 0
    };
  }

  /** Prices are integer cents; mixed practice adds authored coin amounts. */
  function shiftPrice(id, difficulty) {
    const index = ids.indexOf(id);
    if (index < 0 || !["simple", "mixed"].includes(difficulty)) throw Error("Invalid price");
    return goods[index][2] * 100 + (difficulty === "mixed" ? centsOffsets[index] : 0);
  }

  function shiftTotal(shift) {
    return shift.order.reduce((sum, id) => sum + shiftPrice(id, shift.difficulty), 0);
  }

  function selectedChange(shift) {
    return shift.change.reduce((sum, value) => sum + value, 0);
  }

  function nextShiftSeed(seed) {
    return (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  }

  /** Sample available units without replacement, then choose a covering bill. */
  function createShiftOrder(shift, warehouse = false) {
    if (shift.held || !shift.shelf.length || !["stock", "done"].includes(shift.stage)) return shift;
    let seed = nextShiftSeed(shift.seed);
    const count = Math.min(shift.shelf.length, 1 + seed % (shift.difficulty === "mixed" ? 4 : 2));
    const available = [...shift.shelf];
    const order = [];
    for (let index = 0; index < count; index++) {
      seed = nextShiftSeed(seed);
      order.push(available.splice(seed % available.length, 1)[0]);
    }
    const total = order.reduce((sum, id) => sum + shiftPrice(id, shift.difficulty), 0);
    const bills = paymentBills.filter(value => value >= total);
    seed = nextShiftSeed(seed);
    return {...shift, seed, order, picked: [], scanned: [], paid: bills[seed % bills.length],
      change: [], warehouse, packed: [], stage: "pick", notice: warehouse ? "Collect the shipment manifest from the shelves." : "A customer has an order. Find the requested products."};
  }

  function shiftNotice(shift, notice) {
    return {...shift, notice};
  }

  /** Apply one inventory or cashier action, never moving an unvalidated unit. */
  function shiftTransition(shift, action) {
    const {type, id} = action;
    if (["hold", "retrieve", "returnPicked", "scan"].includes(type) && !ids.includes(id)) {
      throw Error("Unknown grocery");
    }
    switch (type) {
      case "difficulty":
        if (!["simple", "mixed"].includes(id)) throw Error("Invalid difficulty");
        return ["stock", "done"].includes(shift.stage) ? {...shift, difficulty: id} : shift;
      case "stock":
        if (shift.stage !== "done") return shift;
        return {...shift, stage: "stock", order: [], picked: [], scanned: [], paid: 0, change: [],
          notice: "Choose a delivery item and its shelf."};
      case "delivery":
        if (!["stock", "done"].includes(shift.stage) || shift.held || shift.delivery.length ||
            shift.shelf.length + ids.length > shiftCapacity) return shift;
        return {...shift, delivery: [...ids], notice: "A new delivery is ready to stock."};
      case "hold":
        if (shift.stage !== "stock" || shift.held || !shift.delivery.includes(id)) return shift;
        return {...shift, delivery: without(shift.delivery, id), held: id,
          notice: "Choose the matching shelf for the selected product."};
      case "returnHeld":
        return shift.stage === "stock" && shift.held
          ? {...shift, delivery: [...shift.delivery, shift.held], held: null, notice: "Product returned to delivery."} : shift;
      case "place":
        if (!Object.values(shiftSections).includes(id)) throw Error("Unknown shelf");
        if (shift.stage !== "stock" || !shift.held) return shift;
        if (shiftSections[shift.held] !== id) return shiftNotice(shift, "Try another shelf, or use the optional hint.");
        return {...shift, shelf: [...shift.shelf, shift.held], held: null, notice: "Product stocked. Continue or serve a customer."};
      case "customer":
        return createShiftOrder(shift);
      case "shipment":
        return createShiftOrder(shift, true);
      case "retrieve": {
        if (shift.stage !== "pick" || !shift.shelf.includes(id)) return shift;
        const requested = shift.order.filter(item => item === id).length;
        const picked = shift.picked.filter(item => item === id).length;
        if (picked >= requested) return shiftNotice(shift, "That product is not needed in this quantity. Try another item.");
        return {...shift, shelf: without(shift.shelf, id), picked: [...shift.picked, id], notice: "Product added to the customer order."};
      }
      case "returnPicked":
        if (shift.stage !== "pick" || !shift.picked.includes(id)) return shift;
        return {...shift, picked: without(shift.picked, id), shelf: [...shift.shelf, id], notice: "Product returned to the shelf."};
      case "reviewOrder":
        if (shift.stage !== "pick" || shift.picked.length !== shift.order.length) return shift;
        return {...shift, stage: shift.warehouse ? "pack" : "scan", notice: shift.warehouse ? "Pack each requested unit into the shipment box." : "Scan each product at the checkout."};
      case "packUnit":
        if (!ids.includes(id)) throw Error("Unknown grocery");
        if (shift.stage !== "pack" || shift.packed.filter(item => item === id).length >= shift.picked.filter(item => item === id).length) return shift;
        return {...shift, packed: [...shift.packed, id], notice: "Product packed."};
      case "unpackUnit":
        if (shift.stage !== "pack" || !shift.packed.includes(id)) return shift;
        return {...shift, packed: without(shift.packed, id), notice: "Product unpacked."};
      case "dispatch":
        if (shift.stage !== "pack" || shift.packed.length !== shift.order.length) return shift;
        return {...shift, stage: "done", picked: [], packed: [], completed: Math.min(9999, shift.completed + 1), notice: "Shipment packed and dispatched."};
      case "scan":
        if (shift.stage !== "scan" ||
            shift.scanned.filter(item => item === id).length >= shift.picked.filter(item => item === id).length) return shift;
        return {...shift, scanned: [...shift.scanned, id], notice: "Product scanned."};
      case "payment":
        if (shift.stage !== "scan" || shift.scanned.length !== shift.order.length) return shift;
        return {...shift, stage: "change", notice: "Choose bills and coins for the customer's change."};
      case "addChange":
        if (!changeDenominations.includes(id)) throw Error("Unknown denomination");
        if (shift.stage !== "change" || shift.change.length >= 100) return shift;
        return {...shift, change: [...shift.change, id]};
      case "undoChange":
        return shift.stage === "change" ? {...shift, change: shift.change.slice(0, -1)} : shift;
      case "clearChange":
        return shift.stage === "change" ? {...shift, change: []} : shift;
      case "finish":
        if (shift.stage !== "change") return shift;
        if (selectedChange(shift) !== shift.paid - shiftTotal(shift)) {
          return shiftNotice(shift, "Check the change. You can adjust it or ask for a hint.");
        }
        return {...shift, stage: "done", completed: Math.min(9999, shift.completed + 1),
          picked: [], notice: "The customer received their order and correct change."};
      case "cancelOrder":
        if (!["pick", "scan", "change", "pack"].includes(shift.stage)) return shift;
        return {...shift, shelf: [...shift.shelf, ...shift.picked], order: [], picked: [], scanned: [],
          paid: 0, change: [], packed: [], warehouse: false, stage: "stock", notice: "Order returned to the shelf. You can stop or stock more."};
      default:
        throw Error("Unknown employee action");
    }
  }

  const api = { goods, petToys, start, total, transition, checkout, canQuickInteract, startShift, shiftTransition, shiftPrice, shiftTotal, selectedChange, shiftSections, changeDenominations };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.marketPlay = api;
})();
