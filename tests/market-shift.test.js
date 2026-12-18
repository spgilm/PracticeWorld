"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const market = require("../src/market-play.js");
const action = (state, type, id) => market.shiftTransition(state, {type, id});

function stockAll(seed = 1, difficulty = "mixed") {
  let state = market.startShift(seed, difficulty);
  while (state.delivery.length) {
    const id = state.delivery[0];
    state = action(state, "hold", id);
    state = action(state, "place", market.shiftSections[id]);
  }
  return state;
}

function checkout(state) {
  state = action(state, "customer");
  for (const id of state.order) state = action(state, "retrieve", id);
  state = action(state, "reviewOrder");
  for (const id of state.order) state = action(state, "scan", id);
  return action(state, "payment");
}

function exactChange(state) {
  let remaining = state.paid - market.shiftTotal(state);
  for (const denomination of market.changeDenominations) {
    while (remaining >= denomination) {
      state = action(state, "addChange", denomination);
      remaining -= denomination;
    }
  }
  assert.equal(remaining, 0);
  return state;
}

test("stocking validates departments and conserves the delivery", () => {
  const initial = market.startShift();
  const held = action(initial, "hold", "bread");
  const wrong = action(held, "place", "drinks");
  assert.equal(wrong.held, "bread");
  assert.equal(wrong.shelf.length, 0);
  assert.equal(wrong.delivery.length + 1, initial.delivery.length);
  const stocked = action(wrong, "place", "bakery");
  assert.equal(stocked.held, null);
  assert.deepEqual(stocked.shelf, ["bread"]);
  assert.equal(stocked.shelf.length + stocked.delivery.length, initial.delivery.length);
  assert.equal(initial.delivery.length, 12);
  assert.deepEqual(initial.shelf, []);
});

test("returning a held product restores stock and prevents duplicate holding", () => {
  const initial = market.startShift();
  const held = action(initial, "hold", "bread");
  assert.equal(action(held, "hold", "cheese"), held);
  assert.equal(action(held, "customer"), held);
  const returned = action(held, "returnHeld");
  assert.equal(returned.held, null);
  assert.deepEqual([...returned.delivery].sort(), [...initial.delivery].sort());
});

test("customer orders are reproducible and never exceed available stock", () => {
  const patterns = new Set();
  for (let seed = 0; seed < 128; seed++) {
    const stocked = stockAll(seed);
    const order = action(stocked, "customer");
    assert.deepEqual(order, action(stockAll(seed), "customer"));
    assert.ok(order.order.length >= 1 && order.order.length <= 4);
    for (const id of order.order) {
      assert.ok(order.order.filter(item => item === id).length <= stocked.shelf.filter(item => item === id).length);
    }
    assert.ok(order.paid >= market.shiftTotal(order));
    patterns.add(JSON.stringify([order.order, order.paid]));
  }
  assert.ok(patterns.size > 10);
});

test("picking refuses unrequested or excess products and permits returning units", () => {
  const order = action(stockAll(), "customer");
  const wrongId = order.shelf.find(id => !order.order.includes(id));
  assert.ok(wrongId);
  const wrong = action(order, "retrieve", wrongId);
  assert.equal(wrong.shelf, order.shelf);
  assert.deepEqual(wrong.picked, []);
  const id = order.order[0];
  const picked = action(order, "retrieve", id);
  const returned = action(picked, "returnPicked", id);
  assert.deepEqual(returned.picked, []);
  assert.deepEqual([...returned.shelf].sort(), [...order.shelf].sort());
  let full = order;
  for (const product of order.order) full = action(full, "retrieve", product);
  const excess = action(full, "retrieve", id);
  assert.deepEqual(excess.picked, full.picked);
  assert.equal(full.shelf.length + full.picked.length, order.shelf.length);
});

test("checkout gates payment on complete picking and scanning", () => {
  let state = action(stockAll(), "customer");
  assert.equal(action(state, "reviewOrder"), state);
  assert.equal(action(state, "payment"), state);
  for (const id of state.order) state = action(state, "retrieve", id);
  state = action(state, "reviewOrder");
  assert.equal(state.stage, "scan");
  assert.equal(action(state, "payment"), state);
  for (const id of state.order) state = action(state, "scan", id);
  assert.equal(action(state, "scan", state.order[0]), state);
  state = action(state, "payment");
  assert.equal(state.stage, "change");
});

test("both price levels use integer cents and reject unknown prices", () => {
  for (const [id, , dollars] of market.goods) {
    assert.equal(market.shiftPrice(id, "simple"), dollars * 100);
    assert.ok(Number.isInteger(market.shiftPrice(id, "mixed")));
    assert.ok(market.shiftPrice(id, "mixed") > dollars * 100);
  }
  assert.throws(() => market.shiftPrice("unknown", "simple"));
  assert.throws(() => market.shiftPrice("bread", "unknown"));
});

test("cashier completion requires exact change and cannot consume stock twice", () => {
  for (const difficulty of ["simple", "mixed"]) {
    for (let seed = 0; seed < 128; seed++) {
      const initial = stockAll(seed, difficulty);
      const payment = checkout(initial);
      assert.equal(payment.stage, "change");
      const incorrect = action(payment, "addChange", 2000);
      const cleared = action(incorrect, "clearChange");
      assert.deepEqual(cleared.change, []);
      const exact = exactChange(cleared);
      assert.equal(market.selectedChange(exact), exact.paid - market.shiftTotal(exact));
      const overpaid = action(exact, "addChange", 1);
      assert.equal(action(overpaid, "finish").stage, "change");
      const corrected = action(overpaid, "undoChange");
      const done = action(corrected, "finish");
      assert.equal(done.stage, "done");
      assert.equal(done.completed, 1);
      assert.equal(done.shelf.length, initial.shelf.length - done.order.length);
      assert.deepEqual(done.picked, []);
      assert.equal(action(done, "finish"), done);
    }
  }
});

test("canceling at picking, scanning or payment returns every selected product", () => {
  const initial = stockAll();
  let state = action(initial, "customer");
  state = action(state, "retrieve", state.order[0]);
  const stages = [state];
  for (const id of state.order.slice(1)) state = action(state, "retrieve", id);
  state = action(state, "reviewOrder");
  stages.push(state);
  for (const id of state.order) state = action(state, "scan", id);
  stages.push(action(state, "payment"));
  for (const stage of stages) {
    const canceled = action(stage, "cancelOrder");
    assert.equal(canceled.stage, "stock");
    assert.deepEqual([...canceled.shelf].sort(), [...initial.shelf].sort());
    assert.deepEqual(canceled.order, []);
    assert.deepEqual(canceled.change, []);
    assert.equal(canceled.paid, 0);
  }
});

test("deliveries remain bounded and difficulty cannot change during a transaction", () => {
  let state = stockAll();
  state = action(state, "delivery");
  assert.equal(state.delivery.length, 6);
  assert.equal(action(state, "delivery"), state);
  while (state.delivery.length) {
    const id = state.delivery[0];
    state = action(action(state, "hold", id), "place", market.shiftSections[id]);
  }
  state = action(state, "delivery");
  while (state.delivery.length) {
    const id = state.delivery[0];
    state = action(action(state, "hold", id), "place", market.shiftSections[id]);
  }
  assert.equal(state.shelf.length, 24);
  assert.equal(action(state, "delivery"), state);
  const order = action(state, "customer");
  assert.equal(action(order, "difficulty", "simple"), order);
});

test("employee practice is session-local and independent of personal shopping", () => {
  const shopping = market.transition(market.start(), {type: "add", id: "bread"});
  const started = market.transition(shopping, {type: "startShift", seed: 42});
  assert.equal(started.basket, shopping.basket);
  assert.equal(started.pantry, shopping.pantry);
  const paused = market.transition(started, {type: "pause"});
  assert.equal(market.transition(paused, {type: "shift", action: {type: "hold", id: "bread"}}), paused);
  const resumed = market.transition(paused, {type: "resume"});
  const held = market.transition(resumed, {type: "shift", action: {type: "hold", id: "bread"}});
  assert.equal(held.shift.held, "bread");
  assert.equal(held.basket, shopping.basket);
  assert.equal(held.pantry, shopping.pantry);
  assert.equal(Object.hasOwn(market.start(), "shift"), false);
});

test("invalid seeds, difficulty, products, shelf labels and denominations are rejected", () => {
  const state = market.startShift();
  for (const seed of [-1, NaN, 0x100000000, .5]) assert.throws(() => market.startShift(seed));
  assert.throws(() => market.startShift(1, "unknown"));
  for (const [type, id] of [["hold", "unknown"], ["place", "unknown"], ["addChange", 3], ["difficulty", "unknown"]]) {
    assert.throws(() => action(state, type, id));
  }
});
