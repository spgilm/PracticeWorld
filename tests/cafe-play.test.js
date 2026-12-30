/** The café: snacks in any order, choices that can be undone, optional drinks and serving. */
const test=require("node:test"),assert=require("node:assert/strict"),C=require("../src/cafe-play.js");
/** Does one thing in the activity and gives the new state. */
const a=(s,type,extra={})=>C.transition(s,{type,...extra});
test("snack layers preserve freely chosen order and duplicates",()=>{const s=C.start(),n=a(a(a(s,"add",{id:"bread"}),"add",{id:"cheese"}),"add",{id:"bread"});assert.deepEqual(n.layers,["bread","cheese","bread"]);assert.deepEqual(s.layers,[]);});
test("ingredient choices are bounded and reversible",()=>{let s=C.start();for(let i=0;i<10;i++)s=a(s,"add",{id:"tomato"});assert.equal(s.layers.length,8);assert.equal(a(s,"undo").layers.length,7);assert.throws(()=>a(s,"add",{id:"invalid"}));});
test("drinks are optional and can be changed or declined",()=>{let s=a(C.start(),"drink",{id:"tea"});s=a(s,"drink",{id:"water"});assert.equal(s.drink,"water");assert.equal(a(s,"drink",{id:null}).drink,null);assert.throws(()=>a(s,"drink",{id:"invalid"}));});
test("serving saves an independent creation and clears the plate",()=>{let s=a(a(C.start(),"add",{id:"lettuce"}),"drink",{id:"juice"});const n=a(s,"serve");assert.deepEqual(n.served,[{layers:["lettuce"],drink:"juice"}]);assert.deepEqual(n.layers,[]);assert.equal(n.drink,null);assert.deepEqual(s.served,[]);assert.deepEqual(a(n,"removeServing",{index:0}).served,[]);});
test("empty serving has no effect; clearing is voluntary",()=>{const s=C.start();assert.equal(a(s,"serve"),s);const n=a(a(s,"add",{id:"cheese"}),"clear");assert.deepEqual(n,s);});
test("snack collection has a fixed bound",()=>{let s=C.start();for(let i=0;i<12;i++)s=a(a(s,"add",{id:"bread"}),"serve");assert.equal(s.served.length,8);assert.equal(a(s,"removeServing",{index:99}),s);});
test("pause blocks food changes and preserves the current creation",()=>{let s=a(C.start(),"add",{id:"cucumber"}),p=a(s,"pause");for(const [type,extra] of [["add",{id:"bread"}],["undo",{}],["serve",{}],["clear",{}],["drink",{id:"tea"}]])assert.equal(a(p,type,extra),p);assert.deepEqual(a(p,"resume"),s);});
test("fresh visit contains no prior creation or private fields",()=>{const s=a(a(C.start(),"add",{id:"bread"}),"serve");assert.equal(s.served.length,1);assert.deepEqual(C.start(),{layers:[],drink:null,served:[],paused:false});});
