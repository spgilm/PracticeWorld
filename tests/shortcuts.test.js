"use strict";
/** Keyboard shortcuts: one key each, quiet while typing, and only safe ones inside a window. */
const test=require("node:test");
const assert=require("node:assert/strict");
const kit=require("../src/shortcuts.js");

test("each shortcut has one key and a plain label",()=>{
  assert.deepEqual(kit.keys.map(k=>k.key),["?","h","d","t","c","b","w","s","/"]);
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

test("inside a dialog a stray key never leaves an activity: it can only move the focus, say something or open the list",()=>{
  /** The shortcuts that answer to a key in a window like this. */
  const inside=state=>kit.keys.filter(k=>kit.match({key:k.key},{dialog:true,...state})).map(k=>k.id);
  assert.deepEqual(inside({}),["help","choices","where","stop","search"]);
  assert.deepEqual(inside({trip:true}),["help","choices","between","where","stop","search"]);
});

test("the list shows what works in the window on top (875)",()=>{
  /** The ids of the shortcuts listed for a window like this. */
  const listed=state=>kit.here(state).map(k=>k.id);
  assert.deepEqual(listed({dialog:false}),["help","home","day","talk","choices","where","stop","search"]);
  assert.deepEqual(listed({dialog:true}),["help","choices","where","stop"],"Find has nothing to look in here");
  assert.deepEqual(listed({dialog:true,search:true}),["help","choices","where","stop","search"]);
  assert.ok(listed({dialog:true,trip:true}).includes("between"));
  // Everything it lists works there, and a key typed in a box stays a letter.
  for(const state of [{dialog:false},{dialog:true},{dialog:true,trip:true},{dialog:true,search:true}]) for(const item of kit.here(state)){
    assert.equal(kit.match({key:item.key},state),item.id);
    assert.equal(kit.match({key:item.key},{...state,typing:true}),null);
  }
});
