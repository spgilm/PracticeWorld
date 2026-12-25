"use strict";
/** Staff tasks, shift results, sources, translation counts and what stays out of the cloud (roadmap items 426–455). */
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const root = path.join(__dirname, ".."),
  read = f => fs.readFileSync(path.join(root, f), "utf8");
const D = require("../src/staff-desk.js"),
  shift = require("../src/shift-sim.js"),
  R = require("../src/source-register.js"),
  sync = require("../src/sync.js"),
  depth = require("../src/scenario-depth.js"),
  { courses, sources } = require("../src/staff-academy.js"),
  { staffStrings } = require("./staff-language.test.js");

test("sorting tasks: every line has one group, every group is used, and every answer says why", () => {
  for (const t of D.tasks.filter(t => t.kind === "sort")) {
    assert.ok(t.lines.length >= 6 && t.groups.length === 3, t.id);
    assert.deepEqual([...new Set(t.lines.map(l => l[1]))].sort(), [0, 1, 2], t.id);
    for (const [text, , why] of t.lines) assert.ok(text && why && text !== why, t.id);
    assert.equal(
      D.grouped(t).reduce((n, g) => n + g.lines.length, 0),
      t.lines.length
    );
  }
});
test("note and plan tasks: one good way at each step, it isn’t always first, and each step adds a line", () => {
  for (const t of D.tasks.filter(t => t.kind !== "sort")) {
    for (const s of t.steps) {
      assert.equal(s.ways.filter(w => w.good).length, 1, s.ask);
      assert.ok(s.line);
    }
    assert.ok(new Set(t.steps.map(s => s.ways.findIndex(w => w.good))).size > 1, t.id);
  }
  assert.equal(D.find("versions").first, "Lena makes her own sandwich on weekdays.");
  assert.equal(D.find("nope"), null);
});
test("staff tasks stay with what was seen: no diagnosis and no reason given as a fact", () => {
  const around = D.find("around");
  assert.match(around.done, /None of this says why/);
  assert.doesNotMatch(JSON.stringify(D.tasks), /attention.?seeking|non.?compliant|manipulat|tantrum|suffers from|disorder/i);
});
test("the course follow-ups each have their own two replies", () => {
  const seen = new Set();
  for (const c of courses) {
    const start = depth.build(c.scenario.id).nodes.start;
    assert.doesNotMatch(start.text, /fictional/i, c.id);
    for (const choice of start.choices.slice(0, 2)) {
      assert.ok(!seen.has(choice.label), choice.label);
      seen.add(choice.label);
    }
  }
  assert.equal(seen.size, courses.length * 2);
});
test("a shift remembers: each later line names a real earlier step, and good and poor choices read differently", () => {
  for (const [id, rows] of Object.entries(shift.later)) {
    const s = shift.shifts.find(x => x.id === id),
      at = k => s.steps.findIndex(x => x.id === k);
    for (const [step, [from, good, poor]] of Object.entries(rows)) {
      assert.ok(at(step) > at(from) && at(from) >= 0, id + " " + step);
      assert.notEqual(good, poor);
      const answers = s.steps.map(x => x.choices.findIndex(c => c.good));
      assert.equal(shift.carried(id, at(step), answers), good);
      answers[at(from)] = s.steps[at(from)].choices.findIndex(c => !c.good);
      assert.equal(shift.carried(id, at(step), answers), poor);
    }
    assert.equal(shift.carried(id, 0, []), "");
  }
  assert.equal(shift.carried("nope", 1, [0]), "");
});
test("the handoff lists what was done, and leaves poor steps open", () => {
  const s = shift.shifts[0],
    good = s.steps.map(x => x.choices.findIndex(c => c.good)),
    all = shift.handoff(s.id, good);
  assert.equal(all.length, s.steps.length);
  assert.ok(all.every(r => !r.open && r.did && r.time));
  const poor = [...good];
  poor[1] = s.steps[1].choices.findIndex(c => !c.good);
  assert.deepEqual(
    shift.handoff(s.id, poor).filter(r => r.open).map(r => r.title),
    [s.steps[1].title]
  );
});
test("translations: counts are right, nobody is said to have reviewed them, and the sheet is safe to open", () => {
  assert.deepEqual(R.reviews, { es: [], pt: [], ht: [] });
  assert.deepEqual(R.count(["A|x|y|z", "B|x||z", "A|1|2|3"], "pt"), { total: 3, missing: 1, double: 1, reviewed: 0 });
  assert.equal(R.count(["A|x|y|z"], "es", { es: [{ lines: 40 }, { lines: 2 }] }).reviewed, 42);
  const csv = R.csv(['=1+1|"hola"|y|z'], "es");
  assert.match(csv, /"'=1\+1","""hola"""/);
  assert.equal(csv.trim().split("\r\n").length, 2);
});
test("every course names its sources or uses state rules, and every source opens over https", () => {
  for (const c of courses) assert.ok(c.refs.length || c.rule, c.id);
  for (const c of courses) for (const k of c.refs) assert.match(sources[k][1], /^https:\/\//, k);
});
test("staff practice never goes to the cloud, except the list of finished courses", () => {
  const kept = Object.values(sync.KEYS || {}).filter(k => /academy|team|staff|shift/.test(k));
  assert.deepEqual(kept, ["practiceworld.academy.v1"]);
  for (const f of ["src/ui-staff-desk.js", "src/staff-desk.js", "src/source-register.js"]) assert.doesNotMatch(read(f), /fetch\(|sendBeacon|localStorage/, f);
});
test("every screen with a staff score says that it is practice, not a certification", () => {
  for (const f of ["src/ui-staff-academy.js", "src/ui-staff-tools.js", "src/ui-team-dashboard.js", "src/ui-learning-paths.js"]) assert.match(read(f), /not a certification/, f);
  assert.match(require("../src/practice-record.js").notice, /not a certification/);
});
test("no translation row is left over from text that is gone", () => {
  const used = new Set(staffStrings()),
    files = [...fs.readdirSync(path.join(root, "src")).filter(f => f.endsWith(".js") && !f.startsWith("staff-lang")).map(f => "src/" + f), ...fs.readdirSync(path.join(root, "src/states")).filter(f => !f.includes("-lang")).map(f => "src/states/" + f)],
    text = files.map(read).join("\n"),
    rows = require("../src/i18n.js").rows();
  const stale = [...rows.keys()].filter(k => !used.has(k) && !text.includes(k) && !text.includes(JSON.stringify(k).slice(1, -1)));
  assert.deepEqual(stale.slice(0, 10), [], stale.length + " rows are never shown");
});
