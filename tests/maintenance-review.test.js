"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const {inventory}=require("../scripts/audit-source.js");
const U=require("../src/ui-utils.js");

test("publish complete deterministic source inventory for maintenance review",()=>{
 const result=inventory();
 assert.equal(result.modules.length,result.authoredScripts);
 assert.equal(result.runtimeScripts,result.authoredScripts+result.recordingShards);
 console.log("PW_SOURCE_AUDIT_FULL "+JSON.stringify(result));
});
test("quick skill actions preserve transition and helper reset ordering",()=>{
 const calls=[];
 const c=vm.createContext({
  kitchen:{id:"salad",notice:"old"},daily:{id:"shopping",notice:"old"},hands:{held:"item"},
  helper:{reply:"hello"},helperMethod:"aac",helperTokens:["help"],helperText:"draft",helperWords:["custom"],helperGroup:"custom",
  J:{transition:(s,a)=>{calls.push(["kitchen",a.type,a.id]);return {...s,notice:"kitchen updated"};}},
  Y:{transition:(s,a)=>{calls.push(["daily",a.type,a.id]);return {...s,notice:"daily updated"};}},
  H:{initial:(kind,id)=>{calls.push(["hands",kind,id]);return {held:null};}},
  render:()=>calls.push("render"),focusTitle:()=>calls.push("focus"),announce:t=>calls.push(t)
 });
 vm.runInContext(read("src/ui-skills.js"),c);
 c.applySkillActivityAction("kitchen","pause");
 assert.equal(c.helperText,"draft");
 assert.deepEqual(calls.splice(0),[["kitchen","pause",undefined],"render","focus","kitchen updated"]);
 c.applySkillActivityAction("daily","reset");
 assert.equal(c.helper,null);assert.equal(c.helperText,"");assert.equal(c.hands.held,null);
 assert.deepEqual(calls,[["hands","daily","shopping"],["daily","reset",undefined],"render","focus","daily updated"]);
 assert.equal(c.kitchen.notice,"kitchen updated");
});
test("focus restoration selects first enabled matching control and stops early",()=>{
 const events=[];
 const controls=[{dataset:{key:"x"},disabled:true},{dataset:{key:"x"},focus:()=>events.push("first")},{dataset:{key:"x"},focus:()=>events.push("later")}];
 const c=vm.createContext({module:{exports:{}}});vm.runInContext(read("src/ui-utils.js"),c);
 const root={querySelectorAll:()=>controls};
 c.restoreFeatureActionFocus(root,"[data-key]","key","x",()=>events.push("fallback"));
 c.restoreFeatureActionFocus(root,"[data-key]","key","missing",()=>events.push("fallback"));
 assert.deepEqual(events,["first","fallback"]);
});
test("traversal-local visibility produces the same eligible scan order with fewer predicate calls",()=>{
 const root={ok:true},nav={ok:true,parent:root},screen={ok:true,parent:root},hidden={ok:false,parent:screen};
 const controls=Array.from({length:100},(_,i)=>({ok:i%11!==0,parent:i<20?nav:i<90?screen:hidden,disabled:i%13===0}));
 let directCalls=0,cachedCalls=0;
 const direct=n=>{for(let p=n;p;p=p.parent){directCalls++;if(!p.ok)return false;}return true;};
 const cached=U.visibilitySnapshot(n=>n.parent,n=>{cachedCalls++;return n.ok;});
 const expected=controls.filter(n=>direct(n)&&!n.disabled);
 const actual=controls.filter(n=>cached(n)&&!n.disabled);
 assert.deepEqual(actual,expected);
 assert.ok(cachedCalls<directCalls);
 console.log("PW_SCAN_VISIBILITY_COUNTS "+JSON.stringify({controls:controls.length,directCalls,cachedCalls}));
});
