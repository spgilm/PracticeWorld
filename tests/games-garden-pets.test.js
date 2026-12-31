"use strict";
/** Another way to play (roadmap 781–800): puzzles, bowling, golf, fishing, the garden, the pots and the pet. Nothing someone made gets lost. */
const test = require("node:test"),
  assert = require("node:assert/strict");
const need = name => require("../src/" + name + ".js");
const J = need("jigsaw"),
  M = need("game-memory"),
  B = need("game-route"),
  H = need("hobby-rules"),
  bowl = need("bowling-ways"),
  golf = need("golf-ways"),
  look = need("fish-look"),
  G = need("garden"),
  pots = need("potted-plants"),
  pets = need("pet-care"),
  T = need("pet-together");

test("edge pieces first: only outer pieces show, and placed pieces stay where they are (781)", () => {
  for (const count of [12, 24, 48]) {
    let s = J.start(count, 5);
    const outer = J.inTray(s, true);
    assert.ok(outer.length < s.tray.length && outer.every(i => J.isEdge(s.z.pieces[i])), String(count));
    assert.equal(J.inTray(s, false), s.tray);
    // Place every outer piece. Then the others come in by themselves.
    for (const i of outer) s = J.put(s, i, i).state;
    assert.deepEqual(J.inTray(s, true), s.tray);
    assert.equal(s.placed.length, outer.length);
  }
  assert.equal(J.hasMiddle(J.cut(6)), false, "the smallest puzzle is all outside");
});

test("two people share one memory board: they take turns, and nobody has their own pairs (783)", () => {
  let s = M.deal(42, 6);
  const [a, b] = [0, s.cards.findIndex((c, i) => i && c.key === s.cards[0].key)],
    other = s.cards.findIndex(c => c.key !== s.cards[0].key);
  const one = M.flip(s, a);
  assert.equal(M.next(one, 0), 0, "one card up is still the same turn");
  assert.equal(M.next(M.flip(one, b), 0), 1);
  assert.equal(M.next(M.flip(one, other), 1), 0);
  assert.ok(!Object.keys(M.flip(one, b)).some(k => /score|owner|points/.test(k)));
});

test("a road past a stop: any open square works, and hints lead past it (784)", () => {
  B.levels.forEach((level, n) => {
    const open = [...level.grid.join("")].map((c, i) => (c === "." ? i : -1)).filter(i => i >= 0);
    for (const stop of open) {
      assert.ok(B.canStop(B.start(n), stop), level.id + " " + stop);
      let s = { ...B.start(n), stop };
      // Follow the hints until the bus arrives.
      for (let i = 0; i < 30 && !B.arrives(s); i++) s = B.toggle(s, B.hint(s));
      assert.ok(B.arrives(s) && s.roads.includes(stop), level.id + " past " + stop);
    }
    const building = level.grid.join("").indexOf("#");
    assert.equal(B.canStop(B.start(n), building), false);
  });
  // The road to the library alone isn't enough when there is a stop somewhere else.
  const s = { ...B.start(0), roads: [1, 2, 3, 4], stop: 15 };
  assert.equal(B.isConnected(B.levels[0], s.roads), true);
  assert.equal(B.arrives(s), false);
});

test("a closed square: the rest of the road stays, there is another way, and it can open again (785)", () => {
  let levels = 0;
  B.levels.forEach((level, n) => {
    const done = { ...B.start(n), roads: [...level.solution] },
      at = B.canClose(done);
    assert.ok(B.arrives(done), level.id);
    if (at === null) return;
    levels++;
    let s = B.close(done, at);
    assert.equal(B.arrives(s), false);
    assert.deepEqual(s.roads, done.roads.filter(i => i !== at));
    assert.equal(B.toggle(s, at), s, "no road on a closed square");
    assert.equal(B.arrives(B.reopen(s)), true);
    for (let i = 0; i < 30 && !B.arrives(s); i++) s = B.toggle(s, B.hint(s));
    assert.ok(B.arrives(s) && !s.roads.includes(at), level.id);
    assert.ok(done.roads.filter(i => i !== at).every(i => s.roads.includes(i)), "the road that was there is still there");
  });
  assert.ok(levels >= 4, "most levels have another way");
});

test("a practice spare can always be cleared, and says what happened (786)", () => {
  for (const [id, words, up] of bowl.spares) {
    assert.equal(bowl.find(id)[1], words);
    assert.deepEqual(H.roll(up, H.aimFor(up)).left, [], id);
  }
  assert.equal(bowl.said(3, 3), "No pins this time. They are still there.");
  assert.equal(bowl.said(3, 1), "You knocked down 2. 1 pin is left.");
  assert.equal(bowl.said(1, 0), "You got it!");
  assert.equal(bowl.said(3, 0), "You got all 3!");
});

test("Morgan rolls at the pins that are left, and offers the ball back once in a game (787)", () => {
  const left = H.roll(H.all, 9).left;
  for (let turn = 0; turn < 5; turn++) {
    const r = H.roll(left, bowl.helperAim(left, turn, H.aimFor));
    assert.ok(r.left.every(p => left.includes(p)));
  }
  assert.deepEqual([0, 1, 2, 3, 4].filter(bowl.passesBack), [2]);
});

test("golf from another place: both places are on the grass, can be finished, and say what is in the way (788)", () => {
  H.holes.forEach((hole, n) => {
    const [usual, other] = golf.starts(hole, n);
    assert.deepEqual(usual.at, hole.start);
    assert.notDeepEqual(other.at, hole.start);
    assert.notEqual(usual.name, other.name);
    for (const { at, name } of [usual, other]) {
      let ball = at,
        r,
        hits = 0;
      do {
        r = H.hit(hole, ball, H.idea(hole, ball));
        ball = r.end;
        hits++;
      } while (!r.in && hits < 6);
      assert.ok(r.in && hits <= 4, hole.name + " " + name + ": " + hits);
    }
  });
  const [, , rock] = H.holes,
    [behind, beside] = golf.starts(rock, 2).map(s => golf.between(H.onTheWay(rock, s.at, rock.cup)));
  assert.equal(behind, "A rock is in the way.");
  assert.equal(beside, "Nothing is in the way.");
  assert.equal(golf.between(new Set(["sand", "water"])), "Water and sand are in the way.");
});

test("a closer look: every fish has marks and another fish to compare with (790)", () => {
  assert.deepEqual(Object.keys(look.looks).sort(), Object.keys(H.fish).sort());
  for (const id of Object.keys(H.fish)) {
    const others = look.others(id, { perch: 1, bass: 2, brook: 1, boot: 4 });
    assert.ok(others.length >= 1 && others.length <= 3 && !others.includes(id) && !others.includes("boot"), id);
    assert.equal(others[0], look.looks[id].like);
    for (const words of look.compare(id, others[0], x => H.fish[x][0].toLowerCase())) assert.match(words, /\.$/);
  }
  assert.deepEqual(look.compare("brook", "rainbow", x => H.fish[x][0].toLowerCase()), [
    "Both have dots.",
    "Only the brook trout has an orange belly.",
    "Only the rainbow trout has a pale belly and a pink stripe."
  ]);
  // The words follow the drawings: only a fish that is drawn with dots has dots.
  for (const [id, [, , , art]] of Object.entries(H.fish)) {
    assert.equal(look.looks[id].marks.includes("dots"), Boolean(art.dots), id);
    assert.equal(look.looks[id].marks.includes("whiskers"), Boolean(art.whiskers), id);
    assert.equal(look.looks[id].marks.includes("dark stripes"), Boolean(art.bars), id);
  }
});

test("a plan for a bed is only a note, and it is used up when it is planted (791)", () => {
  let s = G.plan(G.plant(G.fresh(), 0, "tomato"), 0, "carrot");
  assert.equal(s.plots[0].k, "tomato");
  assert.equal(s.plans[0], "carrot");
  s = G.pick({ ...s, plots: [{ ...s.plots[0], g: 20 }, ...s.plots.slice(1)] }, 0);
  assert.equal(s.plots[0], null, "picking plants nothing");
  assert.equal(s.plans[0], "carrot");
  assert.deepEqual(G.clean(JSON.parse(JSON.stringify(s))), s);
  s = G.plant(s, 0, "carrot");
  assert.equal(s.plans[0], null);
  assert.equal(G.plan(s, 1, "gold").plans[1], null);
  // A garden from before plans opens as it was.
  const { plans, ...old } = G.plant(G.fresh(), 2, "kale");
  assert.equal(plans.length, G.PLOTS);
  assert.deepEqual(G.clean(old).plans, Array(G.PLOTS).fill(null));
  assert.equal(G.clean(old).plots[2].k, "kale");
});

test("some to share, the rest to keep: the numbers always add up (792)", () => {
  const s = { ...G.fresh(), basket: { tomato: 5 } };
  assert.deepEqual([G.share(s, "tomato", 2).basket.tomato, G.share(s, "tomato", 2).shared], [3, 2]);
  assert.deepEqual(G.share(s, "tomato", 5).basket, {});
  for (const n of [0, -1, 6, 1.5]) assert.equal(G.share(s, "tomato", n), s, String(n));
  assert.equal(G.share(s, "kale"), s);
});

test("every season has its own sky, and looking changes no plant (793)", () => {
  const seasons = ["spring", "summer", "fall", "winter"];
  assert.equal(new Set(seasons.map(G.sky)).size, 4);
  for (const x of G.kinds)
    for (const when of seasons) {
      const { words, days } = G.pace(x, when);
      assert.match(words, /^Grows (fast|slowly|steadily)$/);
      assert.ok(days >= Math.ceil(x.need / 1.5) && days <= x.need * 2, x.id);
    }
  assert.equal(G.pace(G.find("tomato"), "summer").words, "Grows fast");
  assert.equal(G.pace(G.find("tomato"), "winter").words, "Grows slowly");
});

test("pots change places, and nothing else about them does (794)", () => {
  const first = [...pots.ids],
    next = pots.move(first, "mint", -1);
  assert.deepEqual(next, ["basil", "sunflower", "mint", "tomato", "lavender"]);
  assert.deepEqual(first, pots.ids, "the old order isn't changed");
  assert.equal(pots.move(first, "basil", -1), first);
  assert.equal(pots.move(first, "lavender", 1), first);
  assert.equal(pots.place(next, "mint"), "The mint is pot 3 of 5. The sunflower is on its left.");
  assert.equal(pots.place(next, "basil"), "The basil is pot 1 of 5. It is the first one on the left.");
});

test("a second offer to Walt only holds what is in the basket (795)", () => {
  assert.deepEqual(pots.instead({ mint: 2, basil: 1, tomato: 1 }, "mint"), ["basil", "tomato"]);
  assert.deepEqual(pots.instead({ mint: 2 }, "mint"), []);
});

test("two toys: every pet can like one or neither, and only one of the two on the floor (796)", () => {
  const ids = T.toys.map(t => t[0]);
  for (const kind of pets.kinds)
    for (const a of ids)
      for (const b of ids.filter(x => x !== a)) {
        const answers = [0, 1, 2].map(n => T.goesTo(kind, [a, b], n));
        assert.ok([a, b].includes(answers[0]), kind);
        assert.equal(answers[2], null, "a no comes up, too");
      }
  for (const id of ids) assert.doesNotMatch(T.toyArt[id], /undefined|NaN/);
});

test("a place to rest is kept with the pet, and an unknown one is not (797)", () => {
  assert.deepEqual(T.nests.map(n => n[0]).sort(), Object.keys(pets.nests).sort());
  assert.equal(pets.clean({ kind: "cat", nest: "window" }).nest, "window");
  for (const nest of ["moon", "constructor", 4, null]) assert.ok(!("nest" in pets.clean({ kind: "cat", nest })), String(nest));
  assert.equal(pets.care({ kind: "cat", nest: "tree", careDays: [], plays: 0 }, "play").state.nest, "tree", "care keeps the place");
  for (const kind of pets.kinds) assert.deepEqual([0, 1].map(n => T.settles(kind, n)).sort(), [false, true], kind);
});

test("each trick has a hand sign, and the picture shows the trick without sound or motion (798)", () => {
  assert.deepEqual(Object.keys(T.signs), pets.tricks.map(t => t[0]));
  for (const [id] of pets.tricks) {
    assert.doesNotMatch(T.sign(id, "#8a5a3c"), /undefined|NaN/);
    for (const kind of pets.kinds) {
      const art = pets.art(kind, "older"),
        still = T.pose(kind, art, id);
      assert.doesNotMatch(still + T.pose(kind, art, id, 0.4, "young"), /undefined|NaN/, kind + " " + id);
      assert.ok(still.includes(art), kind + " is in the picture");
      assert.match(T.signs[id][1](kind), /^[a-z].*[a-z]$/);
    }
  }
  assert.equal(T.signs.wave[1]("bird"), "waves a wing");
});

test("a routine is two tricks, with a break when someone wants one (799)", () => {
  assert.deepEqual(T.routine("sit", "wave", true), ["sit", "break", "wave"]);
  assert.deepEqual(T.routine("wave", "sit", false), ["wave", "sit"]);
});

test("visitors ask for nothing, and the pet sometimes stays where it is (800)", () => {
  for (const [name, lines] of Object.entries(T.visitors)) {
    assert.equal(lines.length, 3, name);
    for (const words of lines) assert.doesNotMatch(words, /should|must|trick|bad|sad/i);
  }
  for (const kind of pets.kinds) assert.deepEqual([0, 1].map(n => T.comesCloser(kind, n)).sort(), [false, true], kind);
});
