"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const R=require("../src/recreation.js"),M=require("../src/market-play.js"),P=require("../src/personal-world.js"),C=require("../src/cafe-play.js");
const act=(api,s,type,id,extra={})=>api.transition(s,{type,id,...extra});
test("every original melody up to four notes supports silent replacement, removal and reversal",()=>{
 let count=0;
 function walk(s,remaining){if(!remaining)return;
 for(const note of R.notes){const t=act(R,s,"note",note);assert.deepEqual(act(R,t,"undoNote"),s);assert.deepEqual(act(R,act(R,t,"reverseMusic"),"reverseMusic"),t);
 for(const id of R.notes){const changed=act(R,t,"replaceNote",id,{index:t.music.length-1});assert.deepEqual(changed.music,[...t.music.slice(0,-1),id]);count++;}
 walk(t,remaining-1);}}
 walk(R.start(),4);assert.equal(count,3900);
 console.log("PW_FREEPLAY_MELODY "+count);
});
test("melody edits preserve other collections and reject invalid positions",()=>{
 const s={...R.start(),photos:["Garden"],music:["C","E","G"]};const next=act(R,s,"replaceNote","A",{index:1});assert.deepEqual(next,{...s,music:["C","A","G"]});assert.throws(()=>act(R,s,"replaceNote","X",{index:1}));assert.throws(()=>act(R,s,"replaceNote","C",{index:3}));assert.deepEqual(s.music,["C","E","G"]);
});
test("all companion toy paths are optional, cancelable, paused and synchronize across venues",()=>{
 let count=0;for(const pet of P.pets){for(const [toy,pose] of [["ball","play"],["brush","brush"],["blanket","rest"],["ribbon","chase"],["window","watch"]]){
 const s=act(M,M.start(),"pet",pet),t=act(M,s,"toy",toy);assert.equal(act(M,t,"toy",null).petToy,null);const paused=act(M,t,"pause");assert.equal(act(M,paused,"interact"),paused);assert.equal(act(M,paused,"toy",null),paused);
 const u=act(M,t,"interact");assert.equal(u.petPose,pose);assert.equal(u.petToy,null);assert.equal(u.pet,pet);assert.deepEqual(u.pantry,[]);
 const p=act(P,act(P,P.start(),"pet",pet),"petAction",pose);assert.equal(p.petAction,pose);assert.equal(p.wallet,20);assert.equal(act(M,u,"pet",null).pet,null);count++;
 }}assert.equal(count,15);
 console.log("PW_FREEPLAY_COMPANION "+count);
});
test("all crop stages permit free redesign without forced harvest",()=>{
 let count=0;for(const id of P.crops){let s=act(P,P.start(),"plant",id);for(let stage=0;stage<3;stage++){assert.equal(s.garden[id],stage);const t=act(P,s,"removePlant",id);assert.equal(Object.hasOwn(t.garden,id),false);assert.deepEqual(t.harvests,{});assert.equal(t.wallet,20);assert.equal(act(P,t,"plant",id).garden[id],0);count++;s=act(P,s,"water",id);}}
 assert.equal(count,15);console.log("PW_FREEPLAY_GARDEN "+count);
});
test("furniture position reset preserves displayed objects and personal preferences",()=>{
 let s=P.start();s=act(P,s,"decor","plant");s=act(P,s,"position","plant",{slot:"left"});s=act(P,s,"depth","plant",{row:"front"});s=act(P,s,"theme","ocean");const t=act(P,s,"resetPlacement");assert.deepEqual(t,{...s,positions:{},depths:{}});assert.deepEqual(s.positions,{plant:"left"});
});
test("all snack combinations up to four ingredients permit precise removal and reversal",()=>{
 let count=0;
 function walk(s,remaining){if(!remaining)return;
 for(const [id] of C.ingredients){const t=act(C,s,"add",id);for(let i=0;i<t.layers.length;i++){const u=act(C,t,"removeLayer",null,{index:i});assert.deepEqual(u.layers,t.layers.filter((_,j)=>i!==j));count++;}
 assert.deepEqual(act(C,act(C,t,"reverseLayers"),"reverseLayers"),t);walk(t,remaining-1);
 }}
 walk(C.start(),4);assert.equal(count,2930);console.log("PW_FREEPLAY_SNACK "+count);
});
test("food edits preserve drinks and saved creations, and stop when paused",()=>{
 let s={...C.start(),layers:["bread","cheese","bread"],drink:"tea",served:[{layers:["tomato"],drink:null}]};
 const t=act(C,s,"removeLayer",null,{index:1});assert.deepEqual(t,{...s,layers:["bread","bread"]});assert.equal(act(C,s,"removeLayer",null,{index:-1}),s);const p=act(C,s,"pause");assert.equal(act(C,p,"reverseLayers"),p);assert.equal(act(C,p,"removeLayer",null,{index:0}),p);
});
