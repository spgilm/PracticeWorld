"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),R=require("../src/recreation.js"),P=require("../src/personal-world.js"),B=require("../src/dialogue-bank.js"),L=require("../src/life.js");
const act=(s,type,extra={})=>R.transition(s,{type,...extra});
test("all matching board sizes and layouts support every ordered pair and explicit retry",()=>{
 let cases=0;for(const size of [4,6,8,12])for(const layout of [0,1,2]){
 const s=act(R.start(),"matchReset",{size,layout}),m=s.matching;
 assert.equal(m.tiles.length,size);assert.equal(new Set(m.tiles).size,size/2);
 for(const symbol of new Set(m.tiles))assert.equal(m.tiles.filter(x=>x===symbol).length,2);
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(i!==j){
 const one=act(s,"matchTile",{index:i}),two=act(one,"matchTile",{index:j});
 assert.deepEqual(one.matching.open,[i]);
 assert.deepEqual(act(one,"matchTile",{index:i}).matching,one.matching);
 if(m.tiles[i]===m.tiles[j]){assert.deepEqual(two.matching.matched,[i,j]);assert.deepEqual(two.matching.open,[]);}
 else{assert.deepEqual(two.matching.open,[i,j]);assert.deepEqual(two.matching.matched,[]);assert.deepEqual(act(two,"matchTile",{index:(j+1)%size}).matching,two.matching);assert.deepEqual(act(two,"matchClear").matching.open,[]);}
 assert.deepEqual(s.matching,m);cases++;
 }
 let finished=s;for(const symbol of new Set(m.tiles))for(let i=0;i<size;i++)if(m.tiles[i]===symbol)finished=act(finished,"matchTile",{index:i});
 assert.equal(finished.matching.matched.length,size);assert.deepEqual(act(finished,"matchReset").matching,m);
 }assert.equal(cases,690);console.log("PW_MATCHING_PAIRS "+cases);
});
test("showing pictures never matches a tile, spends money or changes other collections",()=>{
 const s={...R.start(),music:["C"],photos:["Garden"]},t=act(s,"matchPeek");
 assert.equal(t.matching.peek,true);assert.deepEqual(t.matching.matched,[]);assert.deepEqual(t.matching.open,[]);
 assert.deepEqual(act(t,"matchPeek"),s);assert.deepEqual(t.music,s.music);assert.deepEqual(t.photos,s.photos);
 assert.throws(()=>act(s,"matchReset",{size:5}));assert.throws(()=>act(s,"matchTile",{index:-1}));
});
test("all pet spaces preserve companion behavior and wallet",()=>{
 let cases=0;for(const pet of P.pets)for(const pose of ["play","brush","rest","chase","watch"])for(const id of P.themes){
 const s=P.transition(P.transition(P.start(),{type:"pet",id:pet}),{type:"petAction",id:pose});
 const t=P.transition(s,{type:"petSpot",id});assert.deepEqual(t,{...s,petSpot:id});assert.equal(t.wallet,20);cases++;
 }assert.equal(cases,45);assert.deepEqual(P.transition(P.start(),{type:"petSpot",id:"ocean"}),P.start());
 console.log("PW_PET_SPACES "+cases);
});
test("recorded playback rejection before start requests one fallback for exact authored content",async()=>{
 const e=L.events[0],calls=[];let media;
 const p=B.player(()=>media={play:()=>Promise.reject(Error("blocked")),pause(){}},{fallback:(t,s)=>calls.push([t,s]),error:()=>{}});
 const settings={authored:true,character:e.name};assert.equal(p.play(e.prompt,settings),true);await Promise.resolve();
 media.onerror();assert.deepEqual(calls,[[e.prompt,settings]]);
 assert.equal(p.play("private draft",{character:e.name}),false);assert.equal(calls.length,1);
});
test("recorded playback after start and canceled playback do not request fallback",async()=>{
 const e=L.events[0],settings={authored:true,character:e.name};let media,reject,count=0;
 const p=B.player(()=>media={play:()=>new Promise((_,r)=>reject=r),pause(){}},{fallback:()=>count++});
 p.play(e.prompt,settings);media.onplaying();media.onerror();assert.equal(count,0);reject(Error("late"));await Promise.resolve();
 p.play(e.prompt,settings);p.stop();media.onerror();reject(Error("late"));await Promise.resolve();assert.equal(count,0);
});
