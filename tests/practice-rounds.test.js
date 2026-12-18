"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {start, transition, titles} = require("../src/practice-rounds.js");

const choose = (state, id) => transition(state, {type: "choose", id});

for (const room of Object.keys(titles)) {
  for (const extended of [false, true]) {
    test(room + " reproducible and reversible orders, extended=" + extended, () => {
      const variants = new Set();
      for (let seed = 0; seed < 64; seed++) {
        let state = start(room, seed * 65537, extended);
        assert.deepEqual(state, start(room, seed * 65537, extended));
        variants.add(state.tasks.map(step => step.prompt).join("/"));
        const original = structuredClone(state);
        let actions = 0;
        for (const [index, step] of state.tasks.entries()) {
          assert.equal(new Set(step.options).size, extended ? 3 : 2);
          assert.ok(step.options.includes(step.target));
          assert.equal(new Set(step.objects).size, 3);
          assert.strictEqual(choose(state, -1), state);
          for (const id of step.options.filter(id => id !== step.target)) {
            const retry = choose(state, id);
            assert.deepEqual({...retry, notice: state.notice}, state);
            assert.match(retry.notice, /another object/);
          }
          for (let count = 0; count < step.quantity; count++) {
            assert.equal(state.index, index);
            assert.equal(state.count, count);
            const before = structuredClone(state);
            const next = choose(state, step.target);
            assert.deepEqual(state, before);
            const undo = transition(next, {type: "undo"});
            assert.deepEqual({...undo, notice: before.notice}, before);
            state = next;
            actions++;
          }
        }
        assert.equal(state.history.length, actions);
        assert.equal(state.index, state.tasks.length);
        assert.strictEqual(choose(state, 0), state);
        while (state.history.length) state = transition(state, {type: "undo"});
        assert.deepEqual({...state, notice: ""}, original);
      }
      assert.ok(variants.size >= 3);
    });
  }
}

test("checkout change reconciles the scanned quantity and tender in cents", () => {
  for (let seed = 0; seed < 100; seed++) {
    const [scan, payment, change] = start("cashier", seed * 37519, true).tasks;
    const cents = label => Number(label.match(/\$([\d.]+)/)[1]) * 100;
    assert.equal(cents(payment.prompt) - cents(scan.prompt) * scan.quantity, cents(change.objects[change.target]));
  }
});

test("every journey requests the matching stop once, immediately before exiting", () => {
  for (let seed = 0; seed < 30; seed++) {
    const {tasks} = start("transportation", seed * 47201, true);
    const stops = tasks.slice(2, -1);
    assert.deepEqual(stops.map(step => step.objects[step.target]), ["Stay on bus", "Stay on bus", "Request stop"]);
    const destination = tasks.at(-1).objects[tasks.at(-1).target].slice(8);
    assert.ok(stops.at(-1).prompt.endsWith("Next stop " + destination));
  }
});

test("declined room service never schedules cleaning or entry", () => {
  let declined = 0;
  for (let seed = 0; seed < 64; seed++) {
    const order = start("housekeeping", seed);
    const response = order.tasks[1];
    if (!response.prompt.includes("later")) continue;
    declined++;
    assert.equal(response.objects[response.target], "Leave and reschedule");
    const [knock, , defer] = order.tasks;
    assert.equal(order.tasks.length, 3);
    assert.equal(knock.objects[knock.target].slice(-3), defer.objects[defer.target].slice(-3));
  }
  assert.ok(declined > 0 && declined < 64);
});

test("checkout change alternatives remain distinct and nonnegative, including exact payment", () => {
  let exactPayments = 0;
  let nearExactPayments = 0;
  for (const extended of [false, true]) {
    for (let seed = 0; seed < 256; seed++) {
      const change = start("cashier", seed * 65537, extended).tasks[2];
      const values = change.objects.map(label => {
        assert.match(label, /^Give \$\d+\.\d{2}$/);
        return Math.round(Number(label.slice(6)) * 100);
      });
      assert.equal(new Set(values).size, 3);
      if (values[change.target] === 0) exactPayments++;
      if (values[change.target] === 50) nearExactPayments++;
      assert.ok(values.every(value => Number.isInteger(value) && value >= 0));
    }
  }
  assert.ok(exactPayments > 0, "exercise exact-payment boundary");
  assert.ok(nearExactPayments > 0, "exercise fifty-cent boundary");
});

test("voluntary restart and skip never complete abandoned orders, change difficulty or mutate prior history", () => {
  for (const room of Object.keys(titles)) {
    for (const extended of [false, true]) {
      for (let seed = 0; seed < 64; seed++) {
        const initial = start(room, seed * 65537, extended);
        const progressed = choose(initial, initial.tasks[0].target);
        const snapshot = structuredClone(progressed);
        assert.deepEqual(transition(progressed, {type: "restart"}), initial);
        const nextSeed = (Math.imul(1664525, initial.seed) + 1013904223) >>> 0;
        const skipped = transition(progressed, {type: "skip"});
        assert.deepEqual(skipped, start(room, nextSeed, extended));
        assert.notEqual(skipped.seed, initial.seed);
        assert.equal(skipped.history.length, 0);
        assert.equal(skipped.index, 0);
        assert.equal(skipped.count, 0);
        assert.deepEqual(progressed, snapshot);
        assert.strictEqual(transition(skipped, {type: "undo"}), skipped);
      }
    }
  }
});

test("authored object cues cover every generated option and never alter labels or order state", () => {
  const {objectCue, roomCues} = require("../src/practice-rounds.js");
  const found = new Set();
  for (const room of Object.keys(titles)) {
    assert.ok(roomCues[room]);
    for (const extended of [false, true]) {
      for (let seed = 0; seed < 64; seed++) {
        const order = start(room, seed * 65537, extended);
        const snapshot = structuredClone(order);
        for (const step of order.tasks) {
          for (const label of step.objects) {
            assert.ok(objectCue(label), room + ": " + label);
            found.add(label);
          }
        }
        assert.deepEqual(order, snapshot);
      }
    }
  }
  assert.ok(found.size >= 60);
  assert.equal(objectCue("not an authored object"), null);
});

test("voluntary plans and room status are independent of the practice order lifecycle", () => {
  const {togglePlan, roomStatus} = require("../src/practice-rounds.js");
  const empty = [];
  const plan = Object.keys(titles).reduce(togglePlan, empty);
  assert.deepEqual(empty, []);
  assert.deepEqual(plan, Object.keys(titles));
  assert.strictEqual(togglePlan(plan, "invalid"), plan);
  assert.deepEqual(togglePlan(plan, plan[0]), plan.slice(1));
  for (const room of plan) {
    const order = start(room, 123);
    const snapshot = structuredClone(order);
    assert.equal(roomStatus(undefined, false), "Not started");
    assert.equal(roomStatus(order, true), "On a break");
    assert.equal(roomStatus(order, false), "Step 1 of " + order.tasks.length);
    assert.equal(roomStatus({...order, index: order.tasks.length}, false), "Order complete");
    assert.deepEqual(order, snapshot);
  }
});

test("participant rehearsal interests and planned status remain descriptive and independent", () => {
  const {rehearsalGoals, selectGoal, planProgress, roomStatus} = require("../src/practice-rounds.js");
  const rooms = Object.keys(titles);
  const empty = {};
  const goals = rooms.reduce((g, room) => selectGoal(g, room, rehearsalGoals[room][0]), empty);
  assert.deepEqual(empty, {});
  assert.equal(Object.keys(goals).length, rooms.length);
  assert.strictEqual(selectGoal(goals, "invalid", null), goals);
  assert.strictEqual(selectGoal(goals, rooms[0], "not an authored goal"), goals);
  assert.strictEqual(selectGoal(goals, rooms[0], goals[rooms[0]]), goals);
  const changed = selectGoal(goals, rooms[0], rehearsalGoals[rooms[0]][1]);
  assert.equal(changed[rooms[0]], rehearsalGoals[rooms[0]][1]);
  assert.deepEqual(selectGoal(changed, rooms[0], null), Object.fromEntries(Object.entries(goals).slice(1)));
  const orders = Object.fromEntries(rooms.map(room => [room, start(room, 123)]));
  delete orders[rooms[0]];
  orders[rooms[2]] = {...orders[rooms[2]], index: orders[rooms[2]].tasks.length};
  const pauses = {[rooms[1]]: true};
  const selected = [rooms[2], rooms[0], rooms[1], rooms[3]];
  const snapshot = structuredClone({orders, pauses, goals});
  const progress = planProgress(selected, orders, pauses, goals);
  assert.deepEqual(progress.map(row => row.room), selected);
  assert.deepEqual(progress.map(row => row.status), ["Order complete", "Not started", "On a break", roomStatus(orders[rooms[3]], false)]);
  assert.deepEqual(progress.map(row => row.goal), selected.map(room => goals[room]));
  assert.deepEqual(progress.map(row => Object.keys(row).sort()), selected.map(() => ["goal", "room", "status", "title"]));
  assert.deepEqual(planProgress([], orders, pauses, goals), []);
  assert.deepEqual({orders, pauses, goals}, snapshot);
});

test("illustrated action review projects effective actions and quantities after retry, undo and order changes", () => {
  const {reviewActions, objectCue} = require("../src/practice-rounds.js");
  for (const room of Object.keys(titles)) {
    for (const extended of [false, true]) {
      for (let seed = 0; seed < 32; seed++) {
        let order = start(room, seed * 65537, extended);
        const first = order.tasks[0];
        assert.deepEqual(reviewActions(order), []);
        const wrong = first.options.find(id => id !== first.target);
        assert.deepEqual(reviewActions(choose(order, wrong)), []);
        const expected = [];
        while (order.index < order.tasks.length) {
          const step = order.tasks[order.index];
          const label = step.objects[step.target];
          expected.push({label, cue: objectCue(label), quantity: order.count + 1, total: step.quantity});
          order = choose(order, step.target);
        }
        const snapshot = structuredClone(order);
        assert.deepEqual(reviewActions(order), expected);
        assert.deepEqual(order, snapshot);
        const undone = transition(order, {type: "undo"});
        assert.deepEqual(reviewActions(undone), expected.slice(0, -1));
        assert.deepEqual(reviewActions(transition(order, {type: "restart"})), []);
        assert.deepEqual(reviewActions(transition(order, {type: "skip"})), []);
      }
    }
  }
});
