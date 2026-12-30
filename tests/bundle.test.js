"use strict";
/** The published bundles: the first-load files in order, one file per group, and every file valid. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.join(__dirname,"..");
const bundler=require("../scripts/bundle.js"), loader=require("../src/loader.js");
const plan=bundler.plan(root);
/** The text of a file in the project. */
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const first=[...read("index.html").matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1]);

test("the published page starts with four joined files that hold every first-load script in order",()=>{
  const tags=[...plan.html.matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(tags,[1,2,3,4].map(n=>"src/bundles/start-"+n+".js"));
  const starts=plan.bundles.filter(b=>/start-/.test(b.path));
  assert.deepEqual(starts.flatMap(b=>b.files),first);
  assert.equal(plan.html.replace(/<head>[\s\S]*<\/head>/,""),read("index.html").replace(/<head>[\s\S]*<\/head>/,""),"only the head changes");
});

test("each on-demand group is one joined file, apart from the ones kept separate",()=>{
  for(const name of plan.groups) assert.deepEqual(plan.bundles.find(b=>b.path===loader.bundlePath(name)).files,loader.lazy[name]);
  assert.ok(!plan.groups.includes("dialogue"),"voices load one file at a time");
});

test("every joined file is valid, and a strict script doesn't make its neighbors strict",()=>{
  for(const b of plan.bundles){ new vm.Script(bundler.join(b.files,read),{filename:b.path}); new vm.Script(bundler.content(root,b,read),{filename:b.path+" as published"}); }
  const files={"a.js":'"use strict"; const a=1;',"b.js":"loose=2; globalThis.sum=a+loose;"}, box={};
  vm.runInNewContext(bundler.join(["a.js","b.js"],f=>files[f]),box);
  assert.equal(box.sum,3);
});

test("the live check reads the main files in full and spreads the rest",()=>{
  const { choose, differences }=require("../scripts/observe-deployment.js");
  const manifest=["index.html","style.css","src/bundles/start-1.js",...Array.from({length:400},(_,i)=>"src/x"+i+".svg")].map(p=>({path:p,sha256:"h"}));
  const { full, named }=choose(manifest);
  assert.deepEqual(full,["index.html","style.css","src/bundles/start-1.js"]);
  assert.ok(named.length>=40&&named.length<=45);
  assert.deepEqual(differences([{path:"a",sha256:"1"},{path:"b",sha256:"1"}],[{path:"b",sha256:"2"},{path:"c",sha256:"1"}]),["missing a","extra c","different b"]);
});

test("joined files leave out comments and indents, and nothing else",()=>{
  const {slim}=bundler;
  assert.equal(slim("// a\nlet x=1; // stays\n/** b\n * c */\nlet y=`\n// text\n`;\n/* d */\nx+y;"),"let x=1; // stays\nlet y=`\n// text\n`;\nx+y;");
  assert.equal(slim("  let y=`\n   kept\n  `;\n    x();"),"let y=`\n   kept\n  `;\nx();");
  for(const f of plan.bundles.flatMap(b=>b.files)){
    const code=read(f), kept=slim(code), left=kept.split("\n"); let at=0;
    new vm.Script(kept,{filename:f});
    // Each line is either still there, in order, or it was a comment.
    for(const line of code.split("\n")){ if(line===left[at]||line.trimStart()===left[at]){ at++; continue; } assert.match(line.trim(),/^(\/\/|\/\*|\*|$)|\*\/$/,f+": "+line.trim().slice(0,80)); }
    assert.equal(at,left.length,f);
  }
});

test("the live check accepts a newer commit that holds the one it was asked about",()=>{
  const { movedOn }=require("../scripts/observe-deployment.js"), asked=[];
  /** A pretend git. */
  const git=args=>{ asked.push(args[0]); if(args.includes("old")) throw new Error("not an ancestor"); };
  assert.equal(movedOn("a","b",git),true); assert.deepEqual(asked,["fetch","merge-base"]);
  assert.equal(movedOn("a","old",git),false);
  assert.equal(movedOn("a","a",git),false); assert.equal(movedOn("a",null,git),false);
});
test("the live check never holds up the deploy it is waiting for, and still fails when a checked commit stays off the site",()=>{
  const { plan, PATIENCE }=require("../scripts/live-plan.js"), now=Date.parse("2026-12-22T22:00:00Z"), run={sha:"a".repeat(40),finished:"2026-12-22T21:50:00Z"}, old={...run,finished:new Date(now-PATIENCE-1000).toISOString()};
  assert.deepEqual(plan({event:"workflow_run",run,since:[],now}),{sha:run.sha,letGo:true}); assert.equal(plan({event:"workflow_run",run:old,since:[],now}).letGo,true);
  assert.equal(plan({event:"schedule",run,since:[],now}).letGo,true,"Render may still be deploying"); assert.equal(plan({event:"schedule",run:old,since:["Record story narration [skip ci]"],now}).letGo,false);
  assert.match(plan({event:"schedule",run:old,since:["Another change"],now}).why,/newer commit/); assert.match(plan({event:"schedule",run:null,since:[],now}).why,/No commit/);
  const flow=fs.readFileSync(path.join(__dirname,"../.github/workflows/live-site.yml"),"utf8"); assert.match(flow,/head_sha == github\.sha/); assert.match(flow,/timeout-minutes: 6\b/); assert.match(flow,/LIVE_WAIT_MS: .*'40000'/);
});
