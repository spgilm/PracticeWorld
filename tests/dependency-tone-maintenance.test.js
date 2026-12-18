"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {dependencyReview}=require("../scripts/audit-dependencies.js");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");

test("registered classic scripts compile together and literal dependencies resolve",()=>{
 const result=dependencyReview();
 assert.equal(result.combinedSyntax,"passed");
 assert.deepEqual(result.missing,[]);
 assert.ok(result.edges.length>0);
 console.log("PW_DEPENDENCY_REVIEW "+JSON.stringify(result));
});

/** Provide a controllable local audio clock without invoking physical sound. */
function toneFixture(state="running"){
 const created=[],resume=[];
 class AudioContext{
  constructor(){this.state=state;this.currentTime=3;this.destination={};}
  createOscillator(){
   const node={frequency:{},starts:[],stops:[],disconnected:false,
    connect(g){return g;},start(t){this.starts.push(t);},
    stop(t){this.stops.push(t);},disconnect(){this.disconnected=true;}};
   created.push(node);return node;
  }
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return this;},disconnect(){}};}
  resume(){return new Promise(resolve=>resume.push(()=>{this.state="running";resolve();}));}
 }
 const context=vm.createContext({window:{AudioContext},announce:()=>assert.fail("Unexpected audio error")});
 vm.runInContext(read("src/ui-recreation.js"),context);
 return {context,created,resume,active:()=>vm.runInContext("toneNodes.size",context)};
}
test("local melody cancellation and completion maintain independent oscillator ownership",()=>{
 const f=toneFixture();
 f.context.playRecreationNotes(["C","E","G"]);
 assert.equal(f.active(),3);
 assert.deepEqual(f.created.map(n=>n.frequency.value),[261.63,329.63,392]);
 assert.deepEqual(f.created.map(n=>n.starts[0]),[3,3.24,3.48]);
 f.created[0].onended();
 assert.equal(f.active(),2);
 f.context.stopRecreationTone();
 assert.equal(f.active(),0);
 f.context.playRecreationNotes(["A"]);
 assert.equal(f.active(),1);
 f.created[1].onended();
 f.created[2].onended();
 assert.equal(f.active(),1);
 f.created[3].onended();
 assert.equal(f.active(),0);
});
test("cancelled context resume cannot schedule notes later",async()=>{
 const f=toneFixture("suspended");
 f.context.playRecreationNotes(["C","E"]);
 assert.equal(f.resume.length,1);
 f.context.stopRecreationTone();
 f.resume[0]();
 await Promise.resolve();await Promise.resolve();
 assert.equal(f.created.length,0);
 assert.equal(f.active(),0);
});
test("paired same-environment cleanup comparison preserves completion semantics",()=>{
 // The former implementation filtered the entire active array after every
 // onended event; compare it directly with the current Set deletion operation.
 const n=100;
 const nodes=Array.from({length:n},(_,i)=>({i}));
 let old=[...nodes],oldChecks=0;
 const modern=new Set(nodes);let deletes=0;
 for(const node of nodes){
  old=old.filter(candidate=>{oldChecks++;return candidate!==node;});
  modern.delete(node);deletes++;
  assert.deepEqual([...modern],old);
 }
 assert.equal(oldChecks,n*(n+1)/2);
 assert.equal(deletes,n);
 console.log("PW_TONE_CLEANUP_COUNTS "+JSON.stringify({notes:n,oldPredicateChecks:oldChecks,newDeleteOperations:deletes}));
});
test("skill scene lookup preserves first matching node and inventory behavior",()=>{
 const first={dataset:{sceneSlot:"plate"}},second={dataset:{sceneSlot:"plate"}},inventory={};
 const c=vm.createContext({screen:{querySelector:()=>inventory,querySelectorAll:()=>[first,second]}});
 vm.runInContext(read("src/ui-skills.js"),c);
 assert.equal(c.findSkillSceneSlot("plate"),first);
 assert.equal(c.findSkillSceneSlot("inventory"),inventory);
 assert.equal(c.findSkillSceneSlot("absent"),undefined);
});
