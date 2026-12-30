"use strict";
/** What is kept and where it can go, backups of some kinds, size budgets, and real links between the parts (roadmap items 456–492). */
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const root = path.join(__dirname, ".."),
  read = f => fs.readFileSync(path.join(root, f), "utf8");
const D = require("../scripts/data-map.js"),
  M = require("../scripts/module-map.js"),
  S = require("../src/saved-things.js"),
  B = require("../src/backup.js"),
  sync = require("../src/sync.js"),
  loader = require("../src/loader.js"),
  { stories } = require("../src/job-community.js");
/** A pretend localStorage that can start with data and run out of room. */
const store = (start = {}, room = Infinity) => {
  const m = new Map(Object.entries(start));
  return {
    get length() {
      return m.size;
    },
    key: i => [...m.keys()][i] ?? null,
    getItem: k => m.get(k) ?? null,
    setItem(k, v) {
      if (v.length > room) throw new Error("QuotaExceededError");
      m.set(k, String(v));
    },
    removeItem: k => m.delete(k),
    dump: () => Object.fromEntries(m)
  };
};

test("every kind of saved thing has a type, and the page about it is up to date", () => {
  for (const k of S.kinds) assert.ok(Object.hasOwn(D.TYPES, k.type), k.id);
  assert.equal(fs.readFileSync(D.FILE, "utf8"), D.text(), "Run node scripts/data-map.js");
});
test("health, pictures and who uses the device never go to an account", () => {
  for (const key of Object.values(sync.KEYS)) assert.ok(!["health", "files", "device", "privacy", "stories", "kits", "talk"].includes(S.kindOf(key)?.id), key);
});
test("a backup of some kinds holds only those, and loading it leaves the rest alone", () => {
  const from = store({ "practiceworld.paint.v1": "[1]", "practiceworld.health-cards.v1": "{}", "practiceworld.sky": "day", other: "x" }),
    only = { ids: ["made"], kindOf: S.kindOf },
    text = B.serialize(from, new Date("2026-12-22T10:00:00Z"), only);
  assert.doesNotMatch(text, /health|sky/);
  const parsed = B.parse(text);
  assert.deepEqual([parsed.ok, parsed.count, parsed.only], [true, 1, ["made"]]);
  const to = store({ "practiceworld.comics.v1": "[2]", "practiceworld.health-cards.v1": "mine", "practiceworld.paint.v1": "[9]" });
  assert.deepEqual(B.preview(to, parsed, S.kindOf), [{ id: "made", title: "Things you made", fresh: 0, changed: 1, gone: 1 }]);
  B.restore(to, parsed.data, { ids: parsed.only, kindOf: S.kindOf });
  assert.deepEqual(to.dump(), { "practiceworld.health-cards.v1": "mine", "practiceworld.paint.v1": "[1]" });
});
test("the preview of a full backup counts what is new, different and deleted, and the same is no change", () => {
  const here = store({ "practiceworld.sky": "day", "practiceworld.paint.v1": "[1]" }),
    p = B.parse(B.serialize(store({ "practiceworld.sky": "night", "practiceworld.comics.v1": "[]" })));
  const rows = Object.fromEntries(B.preview(here, p, S.kindOf).map(r => [r.id, [r.fresh, r.changed, r.gone]]));
  assert.deepEqual(rows, { look: [0, 1, 0], made: [1, 0, 1] });
  assert.deepEqual(B.preview(here, B.parse(B.serialize(here)), S.kindOf), []);
});
test("a full browser puts everything back the way it was", () => {
  const to = store({ "practiceworld.sky": "day", "practiceworld.paint.v1": "[1]" }, 20),
    before = to.dump();
  assert.throws(() => B.restore(to, { "practiceworld.sky": "night", "practiceworld.comics.v1": "x".repeat(50) }));
  assert.deepEqual(to.dump(), before);
});
test("odd kinds in a backup file are dropped", () => {
  const p = B.parse(JSON.stringify({ app: "PracticeWorld", format: 1, only: ["made", "<b>", 5, "x".repeat(50)], data: {} }));
  assert.deepEqual(p.only, ["made"]);
});
test("each group stays inside its size budget", () => {
  const budgets = JSON.parse(read("scripts/budgets.json")),
    { groups } = M.sizes();
  assert.deepEqual(Object.keys(budgets).sort(), groups.map(g => g.id).sort(), "Run node scripts/module-map.js --budgets");
  const over = groups.filter(g => g.bytes > budgets[g.id]).map(g => `${g.id}: ${g.bytes} bytes, budget ${budgets[g.id]}, biggest file ${g.names.map(f => [fs.statSync(path.join(root, f)).size, f]).sort((a, b) => b[0] - a[0])[0][1]}`);
  assert.deepEqual(over, [], "Split the group, or set a new budget and say why");
});
test("every group names real files and real groups, and the map lists them all", () => {
  const page = read("docs/MODULE_MAP.md");
  for (const [id, files] of Object.entries(loader.lazy)) for (const f of files) assert.ok(fs.existsSync(path.join(root, f)), id + ": " + f);
  for (const [id, list] of Object.entries(loader.needs)) {
    assert.ok(loader.lazy[id], id);
    for (const n of list) assert.ok(loader.lazy[n], id + " needs " + n);
  }
  for (const g of M.sizes().groups) assert.ok(page.includes("**" + g.id + "**"), "Run node scripts/module-map.js: " + g.id);
});
test("every file says at its top what it is for, and the reference page says the same", () => {
  const R = require("../scripts/module-reference.js"),
    files = [...fs.readdirSync(path.join(root, "src")).filter(f => f.endsWith(".js")).map(f => "src/" + f), ...fs.readdirSync(path.join(root, "scripts")).filter(f => /\.(js|py|sh)$/.test(f)).map(f => "scripts/" + f)];
  assert.deepEqual(files.filter(f => R.about(f).length < 25), [], "Start the file with a comment that says what it is for");
  assert.equal(read("docs/MODULE_REFERENCE.md"), R.text(), "Run node scripts/module-reference.js");
});
test("ids are unique, and links between stories, activities, steps and chapters lead somewhere", () => {
  /** Nothing in a list may appear twice. */
  const once = (list, what) => assert.equal(new Set(list).size, list.length, what);
  once(stories.map(s => s.id), "stories");
  const kits = require("../src/kit-areas.js"),
    areas = (kits.areas || kits).map(a => a.id),
    handsOn = [...read("src/ui-job-community.js").matchAll(/^\s+"?[\w-]+"?: \["([\w-]+)", "Try it yourself/gm)].map(m => m[1]);
  assert.ok(handsOn.length >= 6);
  for (const id of handsOn) assert.ok(areas.includes(id), id);
  const day = require("../src/day.js").library;
  once(day.map(a => a.id), "routines");
  for (const a of day) if (/^skill:/.test(a.practice || "")) assert.ok(stories.some(s => s.id === a.practice.replace("skill:", "skill-")), a.practice);
  const { courses } = require("../src/staff-academy.js"),
    paths = require("../src/learning-paths.js");
  once(courses.map(c => c.id), "courses");
  for (const p of paths.paths) for (const id of paths.courses(p)) assert.ok(courses.some(c => c.id === id), id);
  const doors = read("src/doors.js"),
    code = fs.readdirSync(path.join(root, "src")).filter(f => f.endsWith(".js")).map(f => read("src/" + f)).join("\n");
  for (const m of doors.matchAll(/\(\) => (open\w+)\(/g)) assert.match(code, new RegExp("function " + m[1] + "\\("), m[1]);
});
test("recorded voices: every recording belongs to a story that is still here, and none were lost", () => {
  const ids = [...read("src/story-voice-index.js").matchAll(/^"([\w-]+)":"/gm)].map(m => m[1]);
  assert.ok(ids.length >= 54, "Recorded stories: " + ids.length);
  for (const id of ids) assert.ok(stories.some(s => s.id === id), id);
});
test("a file never looks for another file’s const on globalThis", () => {
  const files = fs.readdirSync(path.join(root, "src")).filter(f => f.endsWith(".js")),
    all = files.map(f => read("src/" + f)).join("\n");
  for (const f of files)
    for (const m of read("src/" + f).matchAll(/globalThis\.(\w+) \|\| require\(/g))
      assert.match(all, new RegExp("globalThis\\." + m[1] + " ?="), f + ": " + m[1] + " is never put on globalThis, so the browser would stop here");
});
test("the page loads code only from this site, and the build uses nothing that isn’t written down", () => {
  const html = read("index.html"),
    ledger = read("docs/DEPENDENCIES.md");
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  for (const f of fs.readdirSync(path.join(root, ".github/workflows")))
    for (const m of read(".github/workflows/" + f).matchAll(/uses: ([\w./-]+)@/g)) assert.ok(ledger.includes("`" + m[1] + "`"), "docs/DEPENDENCIES.md: " + m[1]);
});
test("the repository stays under the 50 MB that the free file service takes", () => {
  const files = require("node:child_process").execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 1e8 }).split("\0").filter(Boolean),
    bytes = files.reduce((sum, f) => sum + (fs.existsSync(path.join(root, f)) ? fs.statSync(path.join(root, f)).size : 0), 0);
  // Past the limit, jsDelivr refuses every file. Recordings and photos would come from Render, which has a monthly limit.
  assert.ok(bytes < 47e6, (bytes / 1e6).toFixed(1) + " MB. Media is the biggest part.");
});

test("first-use gzip deltas include indirect bundles once, even when two parents need them", () => {
  /** One group of files for the size table. */
  const group=(id,sent,...needs)=>({id,sent,needs});
  const before=[group("picture",100,"a"),group("a",20,"base"),group("base",5)];
  const after=[group("picture",100,"a","b"),group("a",20,"base"),group("base",5),group("b",14,"base")];
  assert.deepEqual(M.firstUse(after,"picture"),{ids:["base","a","b","picture"],bytes:139});
  assert.deepEqual(M.compare(before,after).find(r=>r.id==="picture"),
    {id:"picture",before:125,after:139,delta:14,added:["b"],removed:[]});
  assert.match(M.report(after,before),/picture: 139 → 125 \(-14\) -b/);
  assert.equal(M.compare(before,[...before.slice(0,2),group("base",6)]).find(r=>r.id==="picture").delta,1);
  assert.throws(()=>M.firstUse([group("a",5,"b")],"a"),/Missing group size/);
  assert.throws(()=>M.firstUse([group("a",5,"a")],"a"),/Circular/);
  const current=M.snapshot();
  assert.deepEqual(M.compare(current,current),[]);
});

test("a missing response or lost choice can never improve the timing report",()=>{
  const {itinerary,report}=require("../scripts/trip-timing.js"),route=itinerary();
  assert.equal(route.length,15);
  assert.deepEqual(route[1].ids,["slow","fast","funny"]);
  assert.equal(route.at(-1).step,"done");
  assert.throws(()=>itinerary(["hall","funny"]),/Route changed/);
  const one={first:100,talk:12,back:30,turns:route.slice(1).map(({step,key,ids},i)=>({step,pressed:key,available:ids,round:1,ms:i===2?789:20}))};
  const result=report([one,{lost:true},{...one,turns:[]},{...one,talk:undefined},{error:"Blank screen"}],"Cold",
    (label,values)=>label+" "+values.join(",")).join("\n");
  assert.match(result,/1 of 5 complete.*1 lost choices, 3 incomplete/);
  assert.match(result,/Both Talk transitions 42/);
  assert.match(result,/nia · 789 ms.*drink/);
  assert.doesNotMatch(report([{lost:true}],"Cold").join(" "),/ms/);
});
