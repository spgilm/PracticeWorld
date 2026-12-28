"use strict";
/** Interview feedback and profile, paying with the next-dollar way, and the paystub and budget. */
const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("../src/interview.js");
const M = require("../src/money.js");

test("interview feedback is friendly and specific", () => {
  assert.equal(I.questions.length, 8);
  assert.ok(I.mock.every(id => I.find(id)));
  assert.deepEqual(I.review("about", "").notes, ["Try saying one sentence. You can tap a starter."]);
  assert.match(I.review("about", "I like dogs").notes[0], /Add a little more/);
  assert.ok(I.review("strengths", "I am very good at sorting things quickly").notes.some(n => /example/.test(n)));
  assert.equal(I.review("strengths", "I am good at sorting. For example, I sorted all the mail at school.").good, true);
  assert.ok(I.review("why", "My last job was boring and I hate sitting").notes.some(n => /positive/.test(n)));
  assert.ok(I.review("ask", "I want to know the hours").notes.some(n => /Ask a question/.test(n)));
  assert.equal(I.review("ask", "What does a usual day look like?").good, true);
  assert.ok(I.review("hours", "I can work a lot of hours").notes.some(n => /days or times/.test(n)));
});

test("interview profile keeps only known values", () => {
  const p = I.cleanProfile({ strengths: ["Friendly", "Evil"], choice: { place: "Outside", pace: "Loud" }, jobs: "x".repeat(300) });
  assert.deepEqual(p.strengths, ["Friendly"]);
  assert.deepEqual(p.choice, { place: "Outside" });
  assert.equal(p.jobs.length, 200);
  assert.deepEqual(I.cleanProfile(null), { strengths: [], choice: {}, jobs: "" });
});

test("next-dollar strategy and change", () => {
  assert.equal(M.nextDollar(4.25), 5);
  assert.equal(M.nextDollar(5.00), 5);
  assert.equal(M.nextDollar(0.79), 1);
  assert.equal(M.check(4.25, 4).ok, false);
  assert.match(M.check(4.25, 3).message, /Add 2 more dollars/);
  const exact = M.check(4.25, 5);
  assert.equal(exact.exact, true);
  assert.equal(exact.change, 0.75);
  assert.match(exact.message, /\$5\.00 covers \$4\.25\. Your change is \$0\.75/);
  assert.equal(M.check(2.40, 4).exact, false);
});

test("paystub numbers add up and the budget balances", () => {
  assert.equal(M.gross, 300);
  assert.equal(M.taken, 54.45);
  assert.equal(M.net, 245.55);
  for (const [, options, correct] of M.paystubQuestions) assert.ok(options[correct]);
  const plan = M.budget(245.55, M.budgetDefaults.map(([, a]) => a));
  assert.equal(plan.spent, 240);
  assert.equal(plan.left, 5.55);
  assert.equal(plan.over, false);
  assert.equal(M.budget(100, [80, 40]).over, true);
  assert.equal(M.budget(100, ["", -5, "abc"]).spent, 0);
});
