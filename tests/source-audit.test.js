"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {inventory}=require("../scripts/audit-source.js");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");

test("whole runtime inventory has no missing or duplicate script registrations",()=>{
 const a=inventory();
 assert.deepEqual(a.missingScripts,[]);
 assert.deepEqual(a.unknownScripts,[]);
 assert.deepEqual(a.duplicateLoads,[]);
 assert.equal(a.startupLast,true);
 assert.equal(a.recordingShards,12);
 assert.equal(a.css.sections.length,32);
 assert.deepEqual(a,inventory());
 console.log("PW_SOURCE_AUDIT "+JSON.stringify({runtimeScripts:a.runtimeScripts,authoredScripts:a.authoredScripts,recordingShards:a.recordingShards,largest:a.modules.slice(0,10),longLines:a.modules.reduce((n,m)=>n+m.longLines,0),repeatedNameCandidates:a.repeatedDeclarationNames.length,cssCandidateGroups:a.css.identicalRuleLineCandidates.length}));
});
test("dashboard entry resets exactly once before rendering the catalogue",()=>{
 const events=[],context=vm.createContext({resetPracticeSession:()=>events.push("reset")});
 vm.runInContext(read("src/ui-home.js"),context);
 context.renderHomeDashboard=()=>events.push("dashboard");
 context.home();
 assert.deepEqual(events,["reset","dashboard"]);
 assert.doesNotMatch(read("src/app.js"),/^function home\(/m);
 assert.ok(read("index.html").indexOf('src="src/ui-home.js"')<read("index.html").indexOf('src="src/app.js"'));
});
test("recreation room presentation remains uniquely dispatched by the venue shell",()=>{
 const c=read("src/ui-recreation.js");
 for(const name of ["Transit","Golf","Fishing","Music","Photo","Wardrobe","Gallery"]){
  assert.equal([...c.matchAll(new RegExp("^function renderRecreation"+name+"\\(","gm"))].length,1);
  assert.match(c,new RegExp(name.toLowerCase()+":renderRecreation"+name));
 }
});
test("audio traversal and direct visibility share one exclusion policy",()=>{
 const c=read("src/audio.js");
 assert.equal([...c.matchAll(/function audioElementAllowed\(/g)].length,1);
 assert.match(c,/if\(!audioElementAllowed\(p\)\)return false/);
 assert.match(c,/visibilitySnapshot\(n=>n\.parentElement,audioElementAllowed\)/);
});
