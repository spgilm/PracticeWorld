"use strict";
/** Backups: only PracticeWorld data, a clean round trip, and unsafe files refused. */
const test = require("node:test");
const assert = require("node:assert/strict");
const B = require("../src/backup.js");

/** A pretend browser storage with things in it. */
function store(init = {}) {
  const m = new Map(Object.entries(init));
  return { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.has(k) ? m.get(k) : null,
    setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), dump: () => Object.fromEntries(m) };
}

test("collects only PracticeWorld saves", () => {
  const s = store({ "practiceworld.mytools.v1": "{\"a\":1}", "practiceworld.avatar.v1": "x", "other.app": "no" });
  const out = B.collect(s, new Date("2026-12-20T10:00:00Z"));
  assert.equal(out.app, "PracticeWorld");
  assert.equal(out.format, 1);
  assert.deepEqual(Object.keys(out.data), ["practiceworld.avatar.v1", "practiceworld.mytools.v1"]);
  assert.equal(B.fileName(new Date("2026-12-20T10:00:00Z")), "practiceworld-backup-2026-12-20.json");
});

test("a backup round-trips and replaces old saves but leaves other apps alone", () => {
  const from = store({ "practiceworld.myday.v2.sun": "day", "practiceworld.academy.v1": "[]" });
  const text = B.serialize(from, new Date("2026-12-20T10:00:00Z"));
  const to = store({ "practiceworld.old": "gone", "elsewhere": "kept" });
  const parsed = B.parse(text);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.count, 2);
  assert.equal(parsed.date, "2026-12-20");
  assert.equal(B.restore(to, parsed.data), 2);
  assert.deepEqual(to.dump(), { elsewhere: "kept", "practiceworld.myday.v2.sun": "day", "practiceworld.academy.v1": "[]" });
});

test("rejects files that are not safe PracticeWorld backups", () => {
  for (const bad of ["not json", "{}", JSON.stringify({ app: "Other", format: 1, data: {} }),
    JSON.stringify({ app: "PracticeWorld", format: 2, data: {} }),
    JSON.stringify({ app: "PracticeWorld", format: 1, data: [] }),
    JSON.stringify({ app: "PracticeWorld", format: 1, data: { "evil.key": "x" } }),
    JSON.stringify({ app: "PracticeWorld", format: 1, data: { "practiceworld.x": 5 } }),
    JSON.stringify({ app: "PracticeWorld", format: 1, data: { "practiceworld.x": "y".repeat(200001) } })]) {
    const r = B.parse(bad);
    assert.equal(r.ok, false, bad.slice(0, 60));
    assert.match(r.error, /backup|PracticeWorld/);
  }
});
