"use strict";
/**
 * What a visit starts with (index.html) and what comes later (src/loader.js) share one global scope. A function that comes later isn't
 * there yet when the first files run, so a call to one is a mistake unless a door (src/doors.js) stands in for it or its files have loaded.
 */
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."), read=f=>fs.readFileSync(path.join(root,f),"utf8");
const {slim}=require("../scripts/bundle.js"), {groups}=require("../src/doors.js"), loader=require("../src/loader.js"), {lazy,order}=loader;
const first=[...read("index.html").matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1]);
/** The names of the functions in a file. */
const functionsOf=file=>[...read(file).matchAll(/^(?:async )?function (\w+)\(/gm)].map(m=>m[1]);
const modes=/const townScreens = \{([\s\S]*?)\};/.exec(read("src/app.js"))[1], town=[...modes.matchAll(/=> (\w+)\(\)/g)].map(m=>m[1]);

/** Calls that are right: each one runs only after its group has loaded. */
const AFTER_LOADING={
  "src/app.js":[...town,"renderCommunicationLab","renderAdventure","renderLeisure","renderPersonal","renderCafePlay","renderMarketPlay","renderMyTools","renderAvatarEditor","renderRecreation"],
  "src/ui-cartoon.js":["decorateTown"], "src/ui-recreation.js":["fillQuietSpace"], "src/ui-day.js":["videoPicker","showStepVideo","readWithHighlight"], "src/deep-link.js":["showStaffAcademy"], "src/ui-pages.js":["showFours"]
};

test("the first files call nothing that comes later, except through a door or after loading it",()=>{
  const doors=new Set(Object.values(groups).flat()), here=new Set(first.flatMap(functionsOf)), code=first.map(f=>[f,slim(read(f))]), found=[];
  for(const [group,files] of Object.entries(lazy)) for(const name of files.flatMap(functionsOf)) if(!here.has(name)&&!doors.has(name))
    for(const [file,text] of code) if(new RegExp("(?<![\\w.])"+name+"\\(").test(text)) found.push({file,name,group});
  assert.deepEqual(found.filter(x=>!AFTER_LOADING[x.file]?.includes(x.name)),[]);
  // A call that is gone leaves this list, too.
  for(const [file,names] of Object.entries(AFTER_LOADING)) for(const name of names) assert.ok(found.some(x=>x.file===file&&x.name===name),name+" in "+file);
});
test("every control that is in the page from the start is handled from the start",()=>{
  // "Test sounds" once came with the town. On Home it did nothing.
  const code=first.map(f=>slim(read(f))).join("\n"), body=read("index.html").split("</head>")[1];
  const ids=[...body.matchAll(/<(?:button|input|select|textarea)\b[^>]*?\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(ids.length>=15); for(const id of ids) assert.match(code,new RegExp("[\"'`#]"+id+"\\b"),id);
});
test("every page has an icon and a description, the app's own page too",()=>{
  for(const page of fs.readdirSync(root).filter(f=>f.endsWith(".html"))){ assert.match(read(page),/<link rel="icon" href="[^"]+">/,page); assert.match(read(page),/<meta name="description" content="[^"]{40,}">/,page); }
});
test("every screen of the town is drawn by a function that comes with the town",()=>{
  const later=lazy.townWalk.flatMap(functionsOf);
  assert.ok(town.length>=10); for(const name of town) assert.ok(later.includes(name),name);
});
test("the rules of the town start up in the order they load",()=>{
  // The rules come first and need no page. Drawing (ui-…) runs in the browser tests.
  const rules=order("townWalk").flatMap(g=>lazy[g]).filter(f=>!/\/ui-/.test(f)), box={console}; box.globalThis=box; vm.createContext(box);
  // What they use from the first files.
  for(const f of ["src/data.js","src/kitchen.js","src/daily.js","src/downtown.js"]) vm.runInContext(read(f),box,{filename:f});
  for(const f of rules) vm.runInContext(read(f),box,{filename:f});
  for(const kit of ["practiceEngine","characterKit","lifeSim","exploreKit","spatialKit","roomPlay","roomViewKit","contextPlay","scenePlay","followupKit","skillPlay","skillRoom","learnerDialogue"]) assert.equal(typeof box[kit],"object",kit);
});
test("the loader knows when a group is ready",async()=>{
  assert.equal(loader.ready("townWalk"),false);
  const had=globalThis.document, tags=[];
  globalThis.document={createElement:()=>({remove(){}}),head:{append:x=>{ tags.push(x.src||x.href); if(x.src) queueMicrotask(()=>x.onload()); }}};
  try { const job=loader.loadGroup("surprise"); assert.equal(loader.ready("surprise"),false,"not before its files have run"); await job; assert.equal(loader.ready("surprise"),true); assert.equal(loader.ready("words"),false); }
  finally { globalThis.document=had; }
  for(const f of lazy.surprise) assert.ok(tags.some(t=>t.endsWith(f)),f);
});
