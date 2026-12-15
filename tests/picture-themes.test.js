"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),R=require("../src/recreation.js");
test("all four picture themes support 96 board configurations and 360 reversible pair matches",()=>{
 let boards=0,pairs=0;for(const theme of Object.keys(R.matchThemes))for(const size of [4,6,8,12])for(let layout=0;layout<3;layout++)for(const peek of [false,true]){
 let s=R.transition(R.start(),{type:"matchReset",theme,size,layout});if(peek)s=R.transition(s,{type:"matchPeek"});const initial=s;
 for(const symbol of new Set(s.matching.tiles)){const indices=s.matching.tiles.map((v,i)=>v===symbol?i:-1).filter(i=>i>=0);assert.equal(indices.length,2);const before=s;s=R.transition(s,{type:"matchTile",index:indices[0]});s=R.transition(s,{type:"matchTile",index:indices[1]});assert.deepEqual(R.transition(s,{type:"matchUndo"}),before);pairs++;}
 assert.equal(s.matching.matched.length,size);assert.equal(s.matching.peek,peek);assert.equal(s.matching.theme,theme);assert.equal(s.music,initial.music);
 const reset=R.transition(s,{type:"matchReset"});assert.equal(reset.matching.theme,theme);assert.equal(reset.matching.peek,peek);assert.deepEqual(reset.matching.matched,[]);boards++;
 }assert.equal(boards,96);assert.equal(pairs,360);console.log("PW_PICTURE_THEMES "+JSON.stringify({boards,pairs}));
});
test("changing picture themes resets only the board while retaining reveal settings and authored explanations",()=>{
 let s=R.transition(R.start(),{type:"note",id:"C"});s=R.transition(s,{type:"matchPeek"});s=R.transition(s,{type:"matchTile",index:0});const t=R.transition(s,{type:"matchReset",theme:"kitchen"});
 assert.deepEqual(t.matching.open,[]);assert.equal(t.matching.peek,true);assert.equal(t.music,s.music);assert.equal(s.matching.theme,"nature");assert.throws(()=>R.transition(s,{type:"matchReset",theme:"unknown"}));
 for(const theme of Object.values(R.matchThemes)){assert.equal(theme.pictures.length,6);for(const p of theme.pictures){assert.ok(p.icon&&p.hint&&p.id);}}
});
