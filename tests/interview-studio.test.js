"use strict";
/** Recording practice answers (roadmap item 164). */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const V=require("../src/interview-studio.js"), DAY=864e5, src=n=>fs.readFileSync(path.join(__dirname,"..","src",n),"utf8");
test("a clip is deleted after a week, unless it is kept",()=>{
  const now=Date.UTC(2027,0,20), clip=(id,days,keep=false)=>({id,at:now-days*DAY,keep,size:1});
  assert.deepEqual(V.old([clip("a",6.9),clip("b",7.1),clip("c",40,true),clip("d",-3)],now),["b"]); assert.equal(V.daysLeft(clip("a",6.5),now),1); assert.equal(V.daysLeft(clip("c",40,true),now),null); assert.equal(V.daysLeft(clip("b",9),now),0);
});
test("size limits say what to do, in words",()=>{
  assert.equal(V.fits(5e6,[]).ok,true); assert.match(V.fits(0,[]).message,/Nothing/); assert.match(V.fits(V.CLIP_MAX+1,[]).message,/shorter/); assert.match(V.fits(2e7,[{size:V.TOTAL_MAX-1e7}]).message,/Delete/);
  assert.equal(V.time(75),"1:15"); assert.equal(V.kind(false,t=>t==="video/mp4"),"video/mp4"); assert.equal(V.kind(true,()=>false),"");
});
test("recordings are not in sync, backups, sharing or the supporter view",()=>{
  for(const file of ["sync.js","backup.js","share-setup.js","ui-supporter.js","ui-account.js"]) assert.doesNotMatch(src(file),/interview-studio|practiceworld-interview|interviewClips/,file);
});
