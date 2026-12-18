"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {parseProfile,summarizeProfiles}=require("../scripts/compare-profiles.js");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");

const profile=()=>({
 viewport:[390,844],reducedMotion:true,warmup:2,cycles:6,
 labels:["learner entry","café entry","reply","AAC open","AAC close","return hub","snack entry","ingredient","home reset"],
 perActionMedianMs:[1,2,3,4,5,6,7,8,9],
 before:{heapUsedBytes:100,heapTotalBytes:1000,documents:2,nodes:10,listeners:5},
 after:{heapUsedBytes:110,heapTotalBytes:1000,documents:2,nodes:10,listeners:5}
});
test("paired profile parser validates the historical workload and terminal output",()=>{
 const p=profile(),line="PW_REPEAT_PROFILE "+JSON.stringify(p);
 assert.deepEqual(parseProfile("\u001b[1A"+line+"\n"),p);
 assert.throws(()=>parseProfile(line+"\n"+line),/exactly one/);
 assert.throws(()=>parseProfile("no result"),/exactly one/);
 assert.throws(()=>parseProfile("PW_REPEAT_PROFILE "+JSON.stringify({...p,cycles:5})),/workload/);
 assert.throws(()=>parseProfile("PW_REPEAT_PROFILE "+JSON.stringify({...p,after:{}})),/snapshot/);
});
test("paired summaries retain two independent raw observations per revision",()=>{
 const a=profile(),b=profile();
 b.perActionMedianMs=b.perActionMedianMs.map(x=>x*2);
 const results=[{revision:"A",profile:a},{revision:"B",profile:b},{revision:"B",profile:b},{revision:"A",profile:a}];
 assert.deepEqual(summarizeProfiles(["A","B"],results),[
  {revision:"A",sumMedianMs:[45,45],retainedHeapBytes:[10,10],nodeDelta:[0,0],listenerDelta:[0,0]},
  {revision:"B",sumMedianMs:[90,90],retainedHeapBytes:[10,10],nodeDelta:[0,0],listenerDelta:[0,0]}
 ]);
 assert.throws(()=>summarizeProfiles(["A","B"],results.slice(0,3)),/two profiles/);
});
test("backdrop aliases reuse authored markup while keeping independently rendered SVGs",()=>{
 function svgStub(){
  return {innerHTML:"",attributes:{},classList:{add(){}},setAttribute(k,v){this.attributes[k]=v;}};
 }
 const c=vm.createContext({document:{createElementNS:svgStub}});
 vm.runInContext(read("src/ui-character.js"),c);
 const groups=[["store","stock","checkout","work","shopping"],["street","community","outdoor"],["bus","travel"],["kitchen","cafe","sandwich","fruit"],["home","unknown","__proto__",null]];
 for(const group of groups){
  const first=c.characterBackdrop(group[0]);
  for(const setting of group){
   const next=c.characterBackdrop(setting);
   assert.notEqual(next,first);
   assert.equal(next.innerHTML,first.innerHTML);
   assert.equal(next.attributes["aria-hidden"],"true");
  }
 }
 assert.equal(new Set(groups.map(g=>c.characterBackdropMarkup(g[0]))).size,5);
});
