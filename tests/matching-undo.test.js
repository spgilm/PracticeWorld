"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),R=require("../src/recreation.js");
test("undo last pair exactly restores prior matching state across board sizes and reveal choices",()=>{
 let cases=0;for(const size of [4,6,8,12])for(let layout=0;layout<3;layout++)for(const peek of [false,true]){
 let s=R.transition(R.start(),{type:"matchReset",size,layout});if(peek)s=R.transition(s,{type:"matchPeek"});
 for(const symbol of new Set(s.matching.tiles)){const indices=s.matching.tiles.map((v,i)=>v===symbol?i:-1).filter(i=>i>=0),before=s;
 s=R.transition(s,{type:"matchTile",index:indices[0]});s=R.transition(s,{type:"matchTile",index:indices[1]});
 assert.deepEqual(R.transition(s,{type:"matchUndo"}),before);assert.equal(s.matching.peek,peek);cases++;}
 }assert.equal(cases,90);console.log("PW_MATCH_UNDO "+cases);
});
test("undo with an empty board or an open mismatch preserves open cards and unrelated recreation",()=>{
 let s=R.start();assert.deepEqual(R.transition(s,{type:"matchUndo"}),s);
 const [a,b]=[0,s.matching.tiles.lastIndexOf(s.matching.tiles[0])];s=R.transition(s,{type:"matchTile",index:a});s=R.transition(s,{type:"matchTile",index:b});
 const other=s.matching.tiles.map((v,i)=>i).filter(i=>!s.matching.matched.includes(i));s=R.transition(s,{type:"matchTile",index:other[0]});
 const u=R.transition(s,{type:"matchUndo"});assert.deepEqual(u.matching.open,s.matching.open);assert.deepEqual(u.matching.matched,[]);assert.equal(u.music,s.music);assert.equal(u.photos,s.photos);
});
