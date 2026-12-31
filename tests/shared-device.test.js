"use strict";
/** Privacy on a shared device (roadmap items 941 to 960): the rules behind players, deleting, backups, sync and signing out. */
const test = require("node:test"),
  assert = require("node:assert/strict");
const P = require("../src/profiles.js"),
  T = require("../src/profile-tools.js"),
  S = require("../src/saved-things.js"),
  M = require("../src/saved-more.js"),
  B = require("../src/backup.js"),
  C = require("../src/backup-check.js"),
  Y = require("../src/sync.js"),
  accounts = require("../src/account.js");
const st = JSON.stringify;
/** A pretend browser storage. `room` is the most letters it holds, like a browser that is full. */
function store(init = {}, room = Infinity) {
  const m = new Map(Object.entries(init));
  const s = {
    room,
    get length() { return m.size; },
    key: i => [...m.keys()][i] ?? null,
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem(k, v) {
      const others = [...m].reduce((n, [key, text]) => (key === k ? n : n + key.length + text.length), 0);
      if (others + k.length + String(v).length > s.room) throw new Error("full");
      m.set(k, String(v));
    },
    removeItem: k => m.delete(k),
    dump: () => Object.fromEntries([...m].sort())
  };
  return s;
}
const pw = o => Object.fromEntries(Object.entries(o).map(([k, v]) => ["practiceworld." + k, typeof v === "string" ? v : st(v)]));

test("two players who look the same are told apart, and a change can't make two the same (942)", () => {
  const s = store();
  P.write(s, { active: "p1", players: [{ id: "p1", name: "Sam", picture: "🌻" }, { id: "p2", name: "sam", picture: "🌻" }, { id: "p3", name: "Sam", picture: "🐱" }] });
  const { players } = P.list(s);
  assert.deepEqual(players.map(p => T.plainName(players, p)), ["Sam, player 1", "sam, player 2", "Sam"]);
  assert.deepEqual(players.map(p => P.pictureName(p)), ["Sunflower", "Sunflower", "Cat"]);
  assert.equal(T.freePicture(players), "🚲");
  assert.equal(T.edit(s, "p2", { name: "Sam", picture: "🐱" }), false);
  assert.equal(T.edit(s, "p2", { name: "Sam", picture: "🎸" }), true);
  assert.deepEqual(P.list(s).players.map(p => p.picture), ["🌻", "🎸", "🐱"]);
  assert.equal(P.list(s).active, "p1");
});

test("a guest visit leaves nothing behind, and the player gets everything back exactly (944)", () => {
  const s = store({ ...pw({ "myday.v2.Sun": { rows: [1] }, "health-cards.v1": "{}", "no-count.v1": "true" }), "other.app": "x" });
  P.list(s);
  const before = s.dump();
  assert.equal(T.startVisit(s), true);
  assert.equal(T.startVisit(s), false, "one visit at a time");
  assert.equal(P.active(s).id, "guest");
  assert.equal(s.getItem("practiceworld.health-cards.v1"), null);
  assert.equal(s.getItem("practiceworld.no-count.v1"), "true", "not being counted goes along");
  assert.equal(s.getItem("practiceworld.role.v1"), "player", "a guest isn't asked who they are");
  s.setItem("practiceworld.comics.v1", "[1]");
  s.setItem("practiceworld.no-count.v1", "false");
  assert.equal(T.endVisit(s), true);
  assert.deepEqual(s.dump(), before);
  assert.equal(T.endVisit(s), false);
});

test("switching works in a browser that is almost full, and a switch without room changes nothing", () => {
  const big = "x".repeat(4000);
  const s = store({ ...pw({ "paint.v1": big }) });
  const two = P.add(s, { name: "Two" });
  P.switchTo(s, two.id);
  s.setItem("practiceworld.paint.v1", big + "2");
  // Room for both, and for a second copy of one, but not for more.
  s.room = 13000;
  assert.equal(P.switchTo(s, "p1"), true);
  assert.equal(s.getItem("practiceworld.paint.v1"), big);
  s.room = 9000;
  const before = s.dump();
  assert.throws(() => P.switchTo(s, two.id));
  assert.throws(() => T.startVisit(s));
  assert.deepEqual(s.dump(), before);
});

test("before a switch, only the kinds of unsaved work are listed (943)", () => {
  assert.deepEqual(T.wouldClose({}), []);
  assert.equal(T.wouldClose({ activity: true, typed: true, talk: true, camera: true }).length, 4);
  assert.match(T.wouldClose({ talk: true })[0], /talk board/);
});

test("one thing can be taken off and put back, with its photo, and nothing else moves (949)", () => {
  const s = store(pw({
    "comics.v1": [{ id: "c1", title: "Bus" }, { id: "c2", title: "Park" }],
    "mosaic.v1": { design: "sun", kept: [{ design: "sun" }] },
    "memory-pages.v1": [{ id: "m12345", name: "Rex", words: "" }],
    "photos.v1": { "about:memory-m12345": "ph-abcdef-1", "step:bus:0": "ph-abcdef-2" }
  }));
  const before = s.dump(),
    all = M.creations(s);
  assert.deepEqual(all.map(x => x.name), ["Mosaic 1", "Comic: Bus", "Comic: Park", "Memory page: Rex"]);
  const bus = M.takeOff(s, all[1]);
  assert.deepEqual(JSON.parse(s.getItem("practiceworld.comics.v1")).map(c => c.id), ["c2"]);
  assert.equal(M.takeOff(s, all[1]), null, "something else is in that place now");
  M.putBack(s, bus);
  const rex = M.takeOff(s, all[3]);
  assert.equal(rex.photo, "ph-abcdef-1");
  assert.deepEqual(JSON.parse(s.getItem("practiceworld.photos.v1")), { "step:bus:0": "ph-abcdef-2" });
  M.putBack(s, rex);
  M.putBack(s, M.takeOff(s, all[0]));
  assert.deepEqual(JSON.parse(s.getItem("practiceworld.photos.v1")), JSON.parse(before["practiceworld.photos.v1"]));
  for (const key of ["comics.v1", "mosaic.v1", "memory-pages.v1"]) assert.equal(s.getItem("practiceworld." + key), before["practiceworld." + key]);
  // Something made in the meantime stays.
  const park = M.takeOff(s, M.creations(s)[2]);
  s.setItem("practiceworld.comics.v1", st([{ id: "c3" }, ...JSON.parse(s.getItem("practiceworld.comics.v1"))]));
  M.putBack(s, park);
  assert.deepEqual(JSON.parse(s.getItem("practiceworld.comics.v1")).map(c => c.id), ["c3", "c2", "c1"]);
});

test("what stays and what Undo covers are said before anything goes (948 and 950)", () => {
  const s = store(pw({
    "my-stories.v1": "{}", "stickers.v1": { earned: ["a"] }, "myday.v2.Sun": "{}",
    "photos.v1": { "step:bus:0": "ph-abcdef-2", "about:memory-m1": "ph-abcdef-3" }, "videos.v1": { "step:bus:0": { id: "vid-1", size: 5 } }
  }));
  assert.match(M.remains(s, ["day"]).join(" "), /1 photo and 1 video stay/);
  assert.match(M.remains(s, ["day"], { sync: true }).join(" "), /Turn Sync off first/);
  assert.doesNotMatch(M.remains(s, ["made"], { sync: true }).join(" "), /Sync/);
  assert.match(M.remains(s, ["stories"], { players: 2 }).join(" "), /stickers you earned stay.*other players keep/);
  assert.doesNotMatch(M.remains(s, ["stories", "play"]).join(" "), /stickers/);
  assert.deepEqual(M.undoable(["stories", "files"]), { back: ["stories"], gone: ["files"] });
  const saved = M.clearKinds(s, ["stories", "play"], S.keysOf);
  assert.deepEqual(Object.keys(saved).sort(), ["practiceworld.my-stories.v1", "practiceworld.stickers.v1"]);
  s.setItem("practiceworld.stickers.v1", "newer");
  M.restoreKinds(s, saved);
  assert.equal(s.getItem("practiceworld.my-stories.v1"), "{}");
  assert.equal(s.getItem("practiceworld.stickers.v1"), "newer");
});

test("every size that isn't written down says so (947)", () => {
  const rows = M.space({ mine: 10, others: 2, otherSize: 5000, photos: 3, videos: { n: 1, size: 3e6 }, clips: null, offline: null, all: 9e6 });
  assert.deepEqual(rows.map(r => r[1]), ["less than 1 KB", "5 KB", "3 photos, size not known", "1 video, 2.9 MB", "size not known", "size not known", "about 8.6 MB"]);
  assert.equal(M.space({ mine: 1, others: 0, otherSize: 0, photos: 0, videos: { n: 0, size: 0 }, clips: { n: 0, size: 0 }, offline: 2048, all: null })[4][1], "2 KB");
});

test("one kind of a full backup comes back and everything else stays, the sign-in too (952)", () => {
  const s = store({ ...pw({ "comics.v1": "[1]", "goals.v2": "[2]" }), "pw-account-session": "secret" }),
    file = B.parse(st({ app: "PracticeWorld", format: 1, data: pw({ "comics.v1": "[9]", "songs.v1": "[9]", "goals.v2": "[9]" }) })),
    some = C.pickKinds(file, ["made"], S.kindOf);
  B.restore(s, some.data, { ids: some.only, kindOf: S.kindOf });
  assert.deepEqual(s.dump(), { ...pw({ "comics.v1": "[9]", "goals.v2": "[2]", "songs.v1": "[9]" }), "pw-account-session": "secret" });
});

test("a change after the comparison is noticed (951)", () => {
  const s = store(pw({ "comics.v1": "[1]", "goals.v2": "[2]" })),
    look = () => C.snapshot(s, B.keys(s), ["made"], S.kindOf),
    seen = look();
  s.setItem("practiceworld.goals.v2", "[3]");
  assert.equal(look(), seen, "a kind the file doesn't touch");
  s.setItem("practiceworld.songs.v1", "[]");
  assert.notEqual(look(), seen);
});

test("photos that can't travel are found, and their steps go back to the symbol (953)", () => {
  const data = pw({ "photos.v1": { "step:bus:0": "ph-1", "activity:bus": "ph-2" }, "videos.v1": { "step:bus:1": { id: "vid-1", size: 5 } } }),
    media = C.mediaIn(data);
  assert.deepEqual(media.map(m => [m.kind, m.id]), [["photo", "ph-1"], ["photo", "ph-2"], ["video", "vid-1"]]);
  assert.equal(C.activityOf("step:start-shift:0"), "start-shift");
  assert.equal(C.activityOf("talk:hi"), null);
  const out = C.withoutMedia(data, media.filter(m => m.id !== "ph-2"));
  assert.deepEqual(JSON.parse(out["practiceworld.photos.v1"]), { "activity:bus": "ph-2" });
  assert.deepEqual(JSON.parse(out["practiceworld.videos.v1"]), {});
  assert.equal(C.mediaIn(pw({ "photos.v1": "broken" })).length, 0);
});

test("a load that fails puts everything back, and says so honestly when it can't (954)", () => {
  const before = pw({ "comics.v1": "x".repeat(300), "goals.v2": "[2]" }),
    s = store(before, 500);
  assert.throws(() => B.restore(s, pw({ "comics.v1": "y".repeat(600) })), error => error.lost.length === 0);
  assert.deepEqual(s.dump(), store(before).dump());
  // Now the browser stops saving on the way back, too.
  const real = s.setItem;
  s.setItem = () => { throw new Error("full"); };
  let error;
  try { B.restore(s, pw({ "comics.v1": "y" })); } catch (e) { error = e; }
  assert.deepEqual(error.lost.sort(), Object.keys(before).sort());
  assert.deepEqual(error.before, before);
  s.setItem = real;
  assert.deepEqual(B.putBack(s, error.before), []);
  assert.deepEqual(s.dump(), store(before).dump());
});

test("a file says its format, what it has and what this version doesn't know (955)", () => {
  const newer = B.parse(st({ app: "PracticeWorld", format: 3, data: {} }));
  assert.equal(newer.format, 3);
  assert.match(newer.error, /format 3, from a newer PracticeWorld.*Nothing here was changed/);
  assert.match(B.parse(st({ app: "PracticeWorld", data: {} })).error, /doesn’t say which format/);
  const about = C.about(B.parse(st({ app: "PracticeWorld", format: 1, exported: "2026-12-20T10:00:00Z", data: pw({ "comics.v1": "[]", "songs.v1": "[]", "old-thing": "1" }) })), S.kindOf);
  assert.deepEqual(about, { format: 1, date: "2026-12-20", kinds: ["Things you made"], unknown: 1 });
});

test("a category someone keeps here goes nowhere, and the rest still syncs (956)", () => {
  const local = { goals: st(["g"]), resume: st({ a: 1 }), daySun: st({ rows: [] }) },
    r = Y.plan({ local, remote: { goals: { value: ["other"], updated_at: "2026-12-31T10:00:00Z" } }, held: ["goals", "day"] });
  assert.deepEqual(Object.keys(r.push), ["resume"]);
  assert.deepEqual(r.write, {});
  assert.equal(r.skipped.goals, "held");
  const now = Object.fromEntries(Y.standing({ local, meta: r.meta, held: ["goals"] }).map(x => [x.id, x.state]));
  assert.deepEqual(now, { day: "waiting", display: "none", stickers: "none", goals: "held", academy: "none", resume: "same" });
});

test("when both copies changed, nothing moves until someone picks, and an old answer doesn't count (957)", () => {
  const local = { goals: st(["mine"]), resume: st({ b: 1, a: [2] }) },
    at = "2026-12-31T10:00:00Z",
    remote = { goals: { value: ["theirs"], updated_at: at }, resume: { value: { a: [2], b: 1 }, updated_at: at } },
    meta = { goals: { hash: "old", at: 5, remote: "2026-12-30T10:00:00Z" } },
    go = answers => Y.plan({ local, remote, meta, answers });
  const asked = go({});
  assert.deepEqual(asked.asks, { goals: { here: 5, there: at } }, "the same thing in another order is no question");
  assert.deepEqual([asked.write, asked.replaced, asked.push.goals, asked.meta.goals], [{}, {}, undefined, meta.goals]);
  assert.deepEqual(Object.keys(go({ goals: { pick: "there", there: "2026-12-29T10:00:00Z" } }).asks), ["goals"]);
  const theirs = go({ goals: { pick: "there", there: at } });
  assert.deepEqual([theirs.write.goals, theirs.replaced.goals], [st(["theirs"]), st(["mine"])]);
  const mine = go({ goals: { pick: "here", there: at } });
  assert.deepEqual([mine.write.goals, mine.push.goals], [undefined, ["mine"]]);
});

test("the last sync is told in names and reasons, never in what someone wrote (960)", () => {
  const secret = "PRIVATE WORDS",
    r = Y.plan({
      local: { goals: st([secret]), resume: "{broken", academy: st(["a"]) },
      remote: { goals: { value: ["x"], updated_at: "2026-12-31T10:00:00Z" }, academy: { value: ["b"], updated_at: "2026-12-31T10:00:00Z" } },
      held: ["display"]
    }),
    list = Y.report(r);
  assert.deepEqual(Object.fromEntries(list.map(x => [x.id, x.did])), { day: "empty", display: "held", stickers: "empty", goals: "ask", academy: "both", resume: "unreadable" });
  assert.ok(!st(list).includes(secret));
});

/** An account with a pretend service that can be offline or refuse. */
function account(state) {
  const storage = store(),
    user = { id: "u1", is_anonymous: true, email: "" };
  let saved, listener;
  const acct = accounts.create({
    storage,
    online: () => state.online,
    redirect: () => "",
    loadLibrary: async () => ({
      createClient: (url, key, { auth }) => {
        saved = auth.storage;
        return {
          auth: {
            onAuthStateChange: f => { listener = f; },
            signInAnonymously: async () => { auth.storage.setItem(auth.storageKey, "session"); listener("SIGNED_IN", { user }); return { data: { user } }; },
            signOut: async () => (state.refuses ? { error: { message: "Failed to fetch" } } : (auth.storage.removeItem(auth.storageKey), listener("SIGNED_OUT", null), {}))
          },
          from: () => ({ upsert: async () => ({}) })
        };
      }
    })
  });
  return { acct, storage, late: () => { saved.setItem("pw-account-session", "again"); listener("TOKEN_REFRESHED", { user }); } };
}
test("signing out without internet still signs out here, says what wasn't told, and nothing brings it back (959)", async () => {
  for (const change of [{ online: false }, { refuses: true }]) {
    const state = { online: true },
      { acct, storage, late } = account(state);
    await acct.guest();
    assert.equal(acct.hasSaved(), true);
    Object.assign(state, change);
    const s = await acct.signOut();
    assert.deepEqual([s.status, s.user, acct.hasSaved(), acct.client()], ["signed-out", null, false, null]);
    assert.match(s.message, /signed out on this device.*account service couldn't be told/);
    late();
    assert.deepEqual([storage.getItem("pw-account-session"), acct.snapshot().status], [null, "signed-out"]);
  }
  const { acct } = account({ online: true });
  await acct.guest();
  assert.equal((await acct.signOut()).message, "You're signed out. Everything on this device is still here.");
});
