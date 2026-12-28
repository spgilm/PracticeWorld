"use strict";
/** Travel and meetings: timetables, transfers, schedule questions and the meeting plan. */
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

test("more time to change buses, two buses to compare, a missed connection, no bus left and the way back (526–530)", () => {
  // 526: a tight change at Town Square moves to the next bus that leaves after the time to change.
  assert.equal(T.clock(T.plan("home", "bank", 420).legs[1].depart), "7:18 AM");
  assert.equal(T.clock(T.plan("home", "bank", 420, 10).legs[1].depart), "7:38 AM");
  for (const transfer of [2, 5, 10]) {
    const trip = T.plan("home", "bank", 420, transfer);
    assert.ok(trip.legs[1].depart >= trip.legs[0].arrive + transfer);
    assert.equal(trip.wait, trip.legs[1].depart - trip.legs[0].arrive);
  }
  // 527: two departures, each with its own legs, the later one leaving later.
  const [first, later] = T.choices("home", "jobs", 450);
  assert.deepEqual(first, T.plan("home", "jobs", 450));
  assert.ok(later.legs[0].depart > first.legs[0].depart && later.arrive > first.arrive);
  assert.deepEqual(later, T.plan("home", "jobs", later.legs[0].depart));
  // 528: after missing the 7, only the second leg starts again. The first is done and said once.
  const rest = T.missed(first, first.legs[1].depart + 1);
  assert.deepEqual(rest.legs[0], first.legs[0]);
  assert.ok(rest.legs[1].depart > first.legs[1].depart);
  const steps = T.steps(rest);
  assert.equal(steps[0], "Done: you rode Route 1 to Town Square.");
  assert.equal(steps.filter(s => /Route 1/.test(s)).length, 1);
  assert.doesNotMatch(steps.join(" "), /Walk to/);
  // 529: no 7 is left after 6:10 PM with five minutes to change. The first leg stays, and the missing one is named.
  assert.equal(T.plan("home", "jobs", 1080, 5), null);
  const part = T.plan("home", "jobs", 1080, 5, true);
  assert.equal(part.legs.length, 1);
  assert.equal(part.arrive, null);
  assert.equal(T.steps(part).at(-1), "No Route 7 bus is left today from Town Square to Job Center after 6:15 PM.");
  const late = T.missed(T.plan("home", "jobs", 1050), 1100);
  assert.equal(late.legs.length, 1);
  assert.match(T.steps(late).at(-1), /^No Route 7 bus is left today/);
  // 530: the way back starts where the trip ended, at the time picked, and the trip there is unchanged.
  const before = JSON.stringify(first),
    home = T.back(first, 960);
  assert.equal(home.legs[0].from, "jobs");
  assert.equal(home.legs.at(-1).to, "home");
  assert.ok(home.legs[0].depart >= 960);
  assert.equal(JSON.stringify(first), before);
});
