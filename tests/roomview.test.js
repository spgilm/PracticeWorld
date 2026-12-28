"use strict";
/** The room view: perspective, positions from the room state, and no invented people. */
const {test}=require("node:test"),assert=require("node:assert/strict"),V=require("../src/roomview.js"),S=require("../src/spatial.js"),G=require("../src/roomplay.js"),X=require("../src/explore.js");
test("perspective depth increases size and vertical position",()=>{const r=S.room("learner","home"),a=V.project(r,{x:3,y:0}),b=V.project(r,{x:3,y:4});assert.equal(a.x,b.x);assert.ok(b.y>a.y&&b.scale>a.scale&&b.z>a.z);});
test("all map entities are exactly authoritative positions",()=>{const s=S.start("learner","home"),r=S.current(s),e=V.entities(s);assert.equal(e.length,r.props.length+2);assert.equal(e.find(x=>x.id==="player").y,V.project(r,s).y);assert.equal(e.find(x=>x.id==="person").x,V.project(r,r.npc).x);});
test("quiet room has no invented character",()=>{assert.ok(!V.entities(S.start("staff","quiet")).some(x=>x.kind==="person"));});
test("inventory projection is empty until authoritative carry",()=>{const g=G.start("learner");assert.equal(V.carried(g),null);const s=S.approach(S.start("learner","stock"),"object-0"),n=G.transition(g,s,{type:"pick",id:"apples"});assert.deepEqual(V.carried(n),{id:"apples",label:"Apples",art:"apple"});assert.equal(g.held,null);});
test("only connected doors are exposed and pause disables exits",()=>{const w=X.start("learner",1);assert.deepEqual(V.exits(w),[{id:"street",label:"Town square"}]);assert.deepEqual(V.exits(X.pause(w)),[]);});
test("invalid projection rejects out-of-bounds coordinates",()=>assert.throws(()=>V.project(S.room("learner","home"),{x:7,y:0})));
