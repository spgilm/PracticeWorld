"use strict";
/** Keyboard shortcuts: one key each, quiet while typing, and only safe ones inside a window. */
const test=require("node:test");
const assert=require("node:assert/strict");
const kit=require("../src/shortcuts.js");

test("each shortcut has one key and a plain label",()=>{
  assert.deepEqual(kit.keys.map(k=>k.key),["?","h","d","t","s","/"]);
  assert.ok(kit.keys.every(k=>k.label&&k.id));
});

test("shortcuts wait while someone is typing, using another key combination, or has them off",()=>{
  assert.equal(kit.match({key:"h"}),"home");
  assert.equal(kit.match({key:"H"}),"home");
  assert.equal(kit.match({key:"h"},{typing:true}),null);
  assert.equal(kit.match({key:"?"},{typing:true}),null);
  assert.equal(kit.match({key:"h"},{on:false}),null);
  for(const extra of ["ctrlKey","metaKey","altKey","repeat","isComposing"]) assert.equal(kit.match({key:"s",[extra]:true}),null,extra);
  assert.equal(kit.match({key:"x"}),null);
  assert.equal(kit.match({}),null);
});

test("inside a dialog only the list, stop audio and search work, so a stray key never leaves an activity",()=>{
  const inside=kit.keys.filter(k=>kit.match({key:k.key},{dialog:true})).map(k=>k.id);
  assert.deepEqual(inside,["help","stop","search"]);
});
