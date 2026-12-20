"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../src/travel.js");
const Mt = require("../src/meeting.js");

test("timetables and the next bus", () => {
  assert.equal(T.clock(420), "7:00 AM");
  assert.equal(T.clock(735), "12:15 PM");
  assert.deepEqual(T.departures("1", "home", true).slice(0, 3), [420, 450, 480]);
  assert.deepEqual(T.departures("1", "square", true).slice(0, 2), [430, 460]);
  assert.deepEqual(T.departures("1", "square", false).slice(0, 2), [430, 460]);
  assert.deepEqual(T.departures("1", "home", false).slice(0, 1), [440]);
  assert.equal(T.nextBus("1", "home", true, 490), 510);
  assert.equal(T.nextBus("1", "home", true, 2000), null);
});

test("trips on one route and with a transfer", () => {
  const one = T.plan("home", "clinic", 450);
  assert.equal(one.legs.length, 1);
  assert.equal(one.legs[0].depart, 450);
  assert.equal(one.arrive, 465);
  const two = T.plan("home", "jobs", 450);
  assert.equal(two.legs.length, 2);
  assert.equal(two.legs[0].to, "square");
  assert.equal(two.legs[0].arrive, 460);
  assert.equal(two.legs[1].depart, 474);
  assert.equal(two.arrive, 482);
  const steps = T.steps(two);
  assert.equal(steps[0], "Walk to the Maple Street bus stop.");
  assert.match(steps[3], /^Transfer: take Route 7 toward Job Center at 7:54 AM\.$/);
  const back = T.plan("jobs", "home", 900);
  assert.equal(back.legs[0].forward, false);
  assert.equal(back.legs[1].toward, "home");
  assert.equal(T.plan("home", "home", 450), null);
  assert.equal(T.plan("home", "jobs", 1200), null);
});

test("schedule questions have a right answer first, among real times", () => {
  for (const q of T.quiz()) {
    assert.equal(q.correct, 0);
    assert.equal(new Set(q.options).size, q.options.length);
    assert.ok(q.options.length >= 2);
  }
});

test("meeting plan keeps known values and short text", () => {
  const p = Mt.clean({ about: "x".repeat(500), goals: ["Make friends", "Fly"], otherGoal: "Paint", people: ["Family", "Boss"], evil: 1 });
  assert.equal(p.about.length, 400);
  assert.deepEqual(p.goals, ["Make friends"]);
  assert.deepEqual(p.people, ["Family"]);
  assert.equal(p.evil, undefined);
  assert.deepEqual(Mt.summary({ about: "I like music", goals: ["Make friends"], otherGoal: "Paint" }), [["About me", "I like music"], ["My goals", "Make friends; Paint"]]);
});
