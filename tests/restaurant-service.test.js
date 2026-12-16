const test = require("node:test");
const assert = require("node:assert/strict");
const cafe = require("../src/cafe-play.js");

const act = (state, type, id) => cafe.serviceTransition(state, {type, id});
function order(seed = 42, difficulty = "guided") {
  return act(act(cafe.startService(seed), "difficulty", difficulty), "customer");
}
function prepare(state) {
  state = act(state, "accept");
  for (const id of state.ticket.layers) state = act(state, "add", id);
  return act(state, "drink", state.ticket.drink);
}
function review(state) {
  return act(prepare(state), "review");
}

test("seeded orders reproduce valid tickets in all three difficulty levels", () => {
  for (const level of ["guided", "mixed", "table"]) {
    const variations = new Set();
    for (let seed = 0; seed < 128; seed++) {
      const state = order(seed, level);
      assert.deepEqual(state, order(seed, level));
      assert.ok(state.ticket.layers.every(id => cafe.ingredients.some(item => item[0] === id)));
      assert.ok(state.ticket.drink === null || cafe.drinks.some(item => item[0] === state.ticket.drink));
      assert.equal(cafe.serviceTables.includes(state.ticket.table), level === "table");
      variations.add(JSON.stringify(state.ticket));
    }
    assert.ok(variations.size > 4);
  }
});
test("invalid seeds, difficulty and table identifiers are rejected", () => {
  for (const seed of [-1, 1.5, 0x100000000, NaN]) assert.throws(() => cafe.startService(seed));
  assert.throws(() => act(cafe.startService(), "difficulty", "invalid"));
  assert.throws(() => act(order(), "deliver", 5));
});
test("customer clarification preserves ticket, seed and unfinished plate", () => {
  const state = prepare(order(42, "table"));
  const repeated = act(state, "repeat");
  assert.equal(repeated.plate, state.plate);
  assert.equal(repeated.ticket, state.ticket);
  assert.equal(repeated.seed, state.seed);
  assert.match(repeated.notice, new RegExp("table " + state.ticket.table));
});
test("hints identify the first wrong layer and missing ingredients", () => {
  const state = act(order(), "accept");
  assert.match(cafe.serviceHint(state), /Next requested ingredient/);
  const wrong = cafe.ingredients.find(([id]) => id !== state.ticket.layers[0])[0];
  const changed = act(state, "add", wrong);
  assert.match(cafe.serviceHint(changed), /Layer 1 should be/);
  assert.equal(changed.plate.layers[0], wrong);
});
test("order checking detects extra layers, wrong order and wrong drink", () => {
  const state = prepare(order());
  assert.equal(cafe.matchesTicket(state.plate, state.ticket), true);
  const reversed = {...state.plate, layers: [...state.plate.layers].reverse()};
  if (JSON.stringify(reversed.layers) !== JSON.stringify(state.plate.layers)) {
    assert.equal(cafe.matchesTicket(reversed, state.ticket), false);
  }
  assert.equal(cafe.matchesTicket({...state.plate, layers: [...state.plate.layers, "bread"]}, state.ticket), false);
  const wrongDrink = state.ticket.drink === "tea" ? "water" : "tea";
  const changed = act(state, "drink", wrongDrink);
  assert.equal(cafe.matchesTicket(changed.plate, changed.ticket), false);
  assert.match(cafe.serviceHint(changed), /requested drink|no drink/);
});
test("incomplete orders cannot be served and can be edited", () => {
  const state = act(act(order(), "accept"), "review");
  const rejected = act(state, "serve");
  assert.equal(rejected.stage, "review");
  assert.equal(rejected.served.length, 0);
  assert.match(rejected.notice, /does not match/);
  assert.equal(act(rejected, "edit").stage, "prepare");
});
test("standard and mixed service archives an independent complete order", () => {
  for (const level of ["guided", "mixed"]) {
    const state = review(order(12, level));
    const done = act(state, "serve");
    assert.equal(done.stage, "done");
    assert.deepEqual(done.served[0].layers, state.ticket.layers);
    assert.notEqual(done.served[0].layers, state.plate.layers);
    assert.equal(done.served[0].drink, state.ticket.drink);
    assert.equal(act(done, "serve"), done);
  }
});
test("table service requires the correct destination and archives only once", () => {
  const state = act(review(order(31, "table")), "serve");
  assert.equal(state.stage, "delivery");
  assert.equal(state.served.length, 0);
  const wrong = cafe.serviceTables.find(number => number !== state.ticket.table);
  const rejected = act(state, "deliver", wrong);
  assert.equal(rejected.plate, state.plate);
  assert.equal(rejected.served.length, 0);
  assert.match(rejected.notice, /different table/);
  const done = act(rejected, "deliver", state.ticket.table);
  assert.equal(done.stage, "done");
  assert.equal(done.served[0].table, state.ticket.table);
  assert.equal(act(done, "deliver", state.ticket.table), done);
});
test("cancellation and correction remain voluntary at delivery", () => {
  const state = act(review(order(91, "table")), "serve");
  const edited = act(state, "edit");
  assert.equal(edited.stage, "prepare");
  assert.equal(edited.plate, state.plate);
  const canceled = act(state, "cancel");
  assert.equal(canceled.stage, "ready");
  assert.equal(canceled.ticket, null);
  assert.equal(canceled.served.length, 0);
  assert.equal(cafe.emptyPlate(canceled.plate), true);
});
test("service history remains bounded across repeated customers", () => {
  let state = cafe.startService(42);
  for (let index = 0; index < 16; index++) {
    state = act(review(act(state, "customer")), "serve");
  }
  assert.equal(state.served.length, cafe.servingLimit);
});
test("restaurant state and pause do not overwrite a personal snack", () => {
  const personal = cafe.transition(cafe.start(), {type: "add", id: "bread"});
  const service = cafe.transition(personal, {type: "startService", seed: 42});
  const active = cafe.transition(service, {type: "service", action: {type: "customer"}});
  assert.equal(active.layers, personal.layers);
  assert.equal(active.served, personal.served);
  const paused = cafe.transition(active, {type: "pause"});
  assert.equal(cafe.transition(paused, {type: "service", action: {type: "accept"}}), paused);
  assert.deepEqual(cafe.transition(paused, {type: "resume"}), active);
});
