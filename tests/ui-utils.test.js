"use strict";
/** Screen helpers: scanning, message commands and visibility checks. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { nextControl, syncMessage, visibilitySnapshot } = require("../src/ui-utils.js");

test("scan starts, advances, wraps, and handles removed selection", () => {
  const a = {}, b = {}, c = {};
  assert.equal(nextControl([a,b,c],null),a);
  assert.equal(nextControl([a,b,c],a),b);
  assert.equal(nextControl([a,b,c],c),a);
  assert.equal(nextControl([a,b],c),a);
  assert.equal(nextControl([],a),null);
});

for (const [name,tokens,message,undoDisabled,sendDisabled] of [
  ["empty",[],"",true,true],
  ["typed only",[],"hello",true,false],
  ["word",["help"],"help",false,false],
  ["exact limit",["a"],"a".repeat(600),false,false],
  ["over limit",["a"],"a".repeat(601),false,true]
]) test("message commands: "+name, () => {
  const undo={},send={},speak={};
  syncMessage(tokens,message,{undo,send,speak});
  assert.equal(undo.disabled,undoDisabled);
  assert.equal(send.disabled,sendDisabled);
  assert.equal(speak.disabled,sendDisabled);
});

test("visibility caches shared ancestors, rejects hidden subtrees and refreshes on next snapshot", () => {
  const root={ok:true}, branch={parent:root,ok:true}, a={parent:branch,ok:true}, b={parent:branch,ok:true};
  let checks=0;
  /** What can be seen now, and how many things were looked at. */
  const snapshot=()=>visibilitySnapshot(n=>n.parent,n=>{checks++;return n.ok;});
  const visible=snapshot();
  assert.equal(visible(a),true);
  assert.equal(visible(b),true);
  assert.equal(checks,4);
  branch.ok=false;
  const fresh=snapshot();
  assert.equal(fresh(a),false);
  assert.equal(fresh(b),false);
  assert.equal(fresh(null),false);
});

test("visibility supports deep hierarchies without recursive stack overflow", () => {
  let node={ok:true};
  for(let i=0;i<12000;i++)node={ok:true,parent:node};
  assert.equal(visibilitySnapshot(n=>n.parent,n=>n.ok)(node),true);
});
