"use strict";
/** Sync: only agreed saves, the first sync, newer copies, and offline changes. */
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("../src/sync.js");
const st=JSON.stringify;
/** A saved row with this date. */
const at=s=>({updated_at:s});

test("only the agreed saves sync; private things never do",()=>{
  assert.deepEqual(Object.keys(S.KEYS).sort(),["academy","daySun","dayMoon","dayStar","display","goals","resume","stickers"].sort());
  for(const k of Object.values(S.KEYS)) assert.doesNotMatch(k,/photo|video|note|aac|draft|team|demo|backup|meeting|supporter|shift/);
});

test("first sync uploads everything local and writes nothing",()=>{
  const r=S.plan({local:{goals:st(["g1"]),academy:st(["seizure"])},remote:{},meta:{}});
  assert.deepEqual(r.push,{goals:["g1"],academy:["seizure"]});
  assert.deepEqual(r.write,{});
});

test("an unchanged device takes the other device's newer copy; nothing goes up",()=>{
  const first=S.plan({local:{goals:st(["g1"])},remote:{},meta:{}});
  const r=S.plan({local:{goals:st(["g1"])},remote:{goals:{value:["g2"],...at("2026-12-21T19:00:00Z")}},meta:first.meta});
  assert.deepEqual(r.write,{goals:st(["g2"])});
  assert.deepEqual(r.push,{});
});

test("a change made offline goes up next time, even after a reload",()=>{
  const synced=S.plan({local:{goals:st(["g1"])},remote:{goals:{value:["g1"],...at("2026-12-21T19:00:00Z")}},meta:{}});
  // later, offline, the person changes goals; the dirty hash survives in meta
  const r=S.plan({local:{goals:st(["g1","g3"])},remote:{goals:{value:["g1"],...at("2026-12-21T19:00:00Z")}},meta:synced.meta});
  assert.deepEqual(r.push,{goals:["g1","g3"]});
});

test("both changed: sets merge, other saves take the copy that was picked and the replaced one is kept",()=>{
  const r=S.plan({answers:{goals:{pick:"there",there:"2099-01-01T00:00:00Z"}},local:{goals:st(["mine"]),academy:st(["privacy"]),stickers:st({earned:["a"],seen:{"story-ended":["s1"]}})},
    remote:{goals:{value:["theirs"],...at("2099-01-01T00:00:00Z")},academy:{value:["seizure"],...at("2099-01-01T00:00:00Z")},stickers:{value:{earned:["b"],seen:{"story-ended":["s2"]}},...at("2099-01-01T00:00:00Z")}},meta:{}});
  assert.deepEqual(JSON.parse(r.write.academy),["privacy","seizure"]);
  assert.deepEqual(JSON.parse(r.write.stickers),{earned:["a","b"],seen:{"story-ended":["s1","s2"]}});
  assert.deepEqual(r.write.goals,st(["theirs"]));
  assert.deepEqual(r.replaced,{goals:st(["mine"])});
  assert.deepEqual(Object.keys(r.push).sort(),["academy","stickers"]);
});

test("the size guard counts bytes against 100 KB",()=>{
  assert.equal(S.LIMIT,100000);
  assert.equal(S.size({a:"é"}),S.bytes(st("é")));
  assert.ok(S.size({resume:{text:"x".repeat(100001)}})>S.LIMIT);
});

test("unreadable local text never overwrites the cloud",()=>{
  const r=S.plan({local:{goals:"{oops"},remote:{},meta:{}});
  assert.deepEqual(r.push,{});
});
