"use strict";
/** Games and making things: café for two, the stall, clues, another ending, seasons, pets, pictures and shuffle (roadmap items 411–425). */
const test = require("node:test"),
  assert = require("node:assert/strict");
const T = require("../src/together.js"),
  B = require("../src/small-business.js"),
  S = require("../src/street.js"),
  K = require("../src/comic.js"),
  G = require("../src/garden.js"),
  pets = require("../src/pet-care.js"),
  world = require("../src/personal-world.js"),
  M = require("../src/scene-maker.js"),
  W = require("../src/word-games.js"),
  idea = require("../src/suggest.js"),
  P = require("../src/paint.js");
/** A dice that rolls the same numbers every time, so a failure can be repeated. */
const dice = seed => () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};
/** A pretend browser storage. */
const store = () => {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) };
};

test("café for two: the maker puts only what was ordered on the tray, and the jobs swap after each order", () => {
  const C = T.cafe;
  for (let seed = 1; seed < 30; seed++) {
    let s = C.start(dice(seed));
    assert.equal(new Set(s.order).size, 3);
    const wrong = C.menu.map(m => m[0]).find(id => !s.order.includes(id));
    assert.equal(C.put(s, wrong), s);
    assert.equal(C.next(s, dice(seed)), s, "an order that isn’t ready stays");
    for (const id of s.order) s = C.put(s, id);
    assert.ok(C.ready(s));
    assert.equal(C.put(s, s.order[0]), s);
    const reader = s.reader;
    s = C.next(s, dice(seed + 9));
    assert.notEqual(s.reader, reader);
    assert.equal(C.maker(s), reader);
    assert.equal(s.orders, 1);
    assert.deepEqual(s.made, []);
  }
});
test("the stall: selling something else keeps the money, the days and the loan", () => {
  let s = { ...B.start("cards"), cash: 1234, stock: 7, day: 2, loan: 300 };
  const good = B.goods.find(g => g.id !== s.good).id,
    next = B.change(s, good);
  assert.deepEqual([next.cash, next.day, next.loan, next.stock, next.good], [1234, 2, 300, 0, good]);
  assert.equal(B.change(s, s.good), s);
  assert.equal(B.change(s, "gold"), s);
  assert.ok(new Set(Array.from({ length: 12 }, (_, d) => B.wish(d, 1).id)).size > 1, "people ask for different things on different days");
});
test("clues on Main Street name real doors, tell the truth about what is next to them, and start with the nearest", () => {
  for (const [door, clue, near] of S.clues) {
    const at = S.doors.findIndex(d => d.id === door);
    assert.ok(at >= 0, door);
    assert.ok(clue && near);
    const named = S.doors.filter((d, i) => i !== at && near.toLowerCase().includes(d.name.toLowerCase().split(" and ")[0]));
    if (/next to|between/.test(near)) {
      assert.ok(named.length, near);
      for (const d of named) assert.equal(Math.abs(S.doors.indexOf(d) - at), 1, near);
    }
    assert.ok(!clue.toLowerCase().includes(S.doors[at].name.toLowerCase()), "the clue doesn’t say the name");
  }
  for (let seed = 0; seed < 20; seed++) {
    const t = S.trail(S.start("gym"), seed),
      from = S.start("gym").at;
    assert.equal(new Set(t.map(x => x.door)).size, 4);
    for (let i = 1; i < t.length; i++) assert.ok(Math.abs(t[i].at - from) >= Math.abs(t[i - 1].at - from));
  }
});
test("a comic can have another ending; it is read, kept and shared, and a bad one is dropped", () => {
  const c = K.clean({ ...K.ideas[2].comic, id: "c1", other: { place: "warehouse", text: "I wait for a break.", who: [{ n: "Player", m: "calm", d: "", say: "" }] } });
  assert.equal(c.other.text, "I wait for a break.");
  assert.deepEqual(K.clean(JSON.parse(JSON.stringify(c))), c);
  assert.match(K.read(c), /Or it could end like this\. Box 3\. Stockroom\./);
  for (const other of [null, 5, "x", [], undefined]) assert.equal("other" in K.clean({ ...K.ideas[0].comic, other }), false);
  assert.equal("other" in K.clean(K.ideas[0].comic), false);
});
test("the garden: every season has its own days, and taking a plant out leaves an empty bed", () => {
  for (const when of ["winter", "spring", "summer", "fall"]) {
    for (let d = 1; d < 29; d++) assert.equal(G.weather(new Date(2027, 0, d), when).length, 3);
    assert.ok(G.likes(when).length, when);
  }
  let s = G.plant(G.fresh(), 0, G.kinds[0].id, new Date(2027, 5, 1));
  assert.ok(s.plots[0]);
  s = G.takeOut(s, 0);
  assert.equal(s.plots[0], null);
  assert.equal(G.takeOut(s, 0), s);
});
test("every pet has something to say about just sitting together, and no words blame anyone for being away", () => {
  for (const kind of world.pets)
    for (let d = 1; d < 5; d++) {
      const line = pets.near(kind, new Date(2027, 0, d));
      assert.match(line, new RegExp(kind));
      assert.doesNotMatch(line, /miss|lonely|hungry|sad|forgot/i);
    }
});
test("pictures: only known things get in, there is a limit, and every picture has words for it", () => {
  let s = M.blank();
  for (let i = 0; i < 9; i++) s = M.add(s, M.things[i][0]);
  assert.equal(s.things.length, M.THINGS);
  assert.equal(new Set(s.things.map(t => t.at)).size, M.THINGS, "each new thing gets its own place");
  assert.equal(M.add(M.blank(), "tank").things.length, 0);
  assert.equal(M.clean(null, K), null);
  const bad = M.clean({ place: "x", season: 4, time: [], who: [{ n: "<b>" }, { n: "Rosa", m: "z", d: "__proto__" }], things: [{ id: "constructor" }, { id: "cat", at: 9 }] }, K);
  assert.deepEqual(bad.who, [{ n: "Rosa", m: "", d: "" }]);
  assert.deepEqual(bad.things, [{ id: "cat", at: "mc", size: "m" }]);
  for (let seed = 1; seed < 40; seed++) {
    const made = M.clean({ ...M.surprise(K, dice(seed)), id: "s1" }, K);
    assert.equal(made.things.length, 3);
    assert.doesNotMatch(M.say(made, K), /undefined|\. \.|  /);
    const box = store();
    M.save(box, [made]);
    assert.deepEqual(M.load(box, K), [made]);
  }
  assert.equal(M.fileName({ title: "../../My day!" }), "my-day");
  assert.equal(M.fileName({ title: "¡¡!!" }), "my-picture");
});
test("first letters: the right letter is always there once, and the word can be heard or shown", () => {
  for (const set of Object.keys(W.sets))
    for (let seed = 1; seed < 12; seed++)
      for (const r of W.first(set, seed)) {
        assert.equal(r.letter, r.word[0].toUpperCase());
        assert.equal(r.options.filter(o => o === r.letter).length, 1);
        assert.equal(new Set(r.options).size, 3);
        assert.ok(r.pic);
      }
});
test("picking something gives a different thing each time, and copes with a short list", () => {
  const list = [{ id: "a" }, { id: "b" }, { id: "c" }];
  for (let seed = 1; seed < 20; seed++) assert.notEqual(idea.shuffle(list, "a", dice(seed)).id, "a");
  assert.equal(idea.shuffle([{ id: "a" }], "a"), null);
});
test("the paint brush has five sizes with plain names", () => {
  assert.equal(P.sizes.length, 5);
  assert.equal(new Set(P.sizes.map(s => s[1])).size, 5);
});
