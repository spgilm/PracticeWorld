"use strict";
/** Runs sw.js in a sandbox with a pretend network and cache store (roadmap item 95). */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const code=fs.readFileSync(path.join(__dirname,"..","sw.js"),"utf8");
const ORIGIN="https://site.test/";

/** With `quick`, waiting for the network takes a moment instead of seconds. */
function browser(files,quick){
  const stores=new Map(), asked=[], handlers={};
  /** The whole address of a request. */
  const key=r=>new URL(typeof r==="string"?r:r.url,ORIGIN).href;
  const network={up:true,hold:null};
  /** The pretend internet: it can be off, or have another version. */
  const fetchFile=async request=>{
    const name=key(request).slice(ORIGIN.length)||"index.html"; asked.push(name);
    if(!network.up) throw new TypeError("Failed to fetch");
    if(network.hold?.name===name) await network.hold.until;
    if(network.trouble) return new Response("trouble",{status:503});
    return files[name]===undefined?new Response("no",{status:404}):new Response(files[name]);
  };
  /** A pretend cache that remembers what is put in it. */
  const open=async name=>{
    if(!stores.has(name)) stores.set(name,new Map());
    const map=stores.get(name);
    return {map,put:async(r,response)=>{ map.set(key(r),await response.text()); },match:async r=>map.has(key(r))?new Response(map.get(key(r))):undefined,
      keys:async()=>[...map.keys()].map(url=>({url})),delete:async r=>map.delete(key(r)),addAll:async list=>{ for(const p of list){ const r=await fetchFile(p); if(!r.ok) throw new Error(p); map.set(key(p),await r.text()); } }};
  };
  const caches={open,keys:async()=>[...stores.keys()],delete:async n=>stores.delete(n),match:async r=>{ for(const m of stores.values()) if(m.has(key(r))) return new Response(m.get(key(r))); }};
  const self={location:{origin:ORIGIN.slice(0,-1),href:ORIGIN+"sw.js"},addEventListener:(type,fn)=>{ handlers[type]=fn; },skipWaiting(){},clients:{claim(){}}};
  vm.runInNewContext(code,{self,caches,fetch:fetchFile,Response,URL,Promise,JSON,Object,Array,RegExp,Error,Set,Headers,TextDecoder,Date,setTimeout:(fn,ms,...rest)=>setTimeout(fn,quick&&ms>=1000?20:ms,...rest)});
  /** Fires an event and waits for everything it asked to wait for. */
  async function fire(type,event={}){ const jobs=[]; handlers[type]({...event,waitUntil:p=>jobs.push(p),respondWith:p=>jobs.push(p)}); const got=await Promise.all(jobs); return got[0]; }
  /** Sends a message to the service worker and waits for what it says. */
  const tell=(type,more={})=>{ const said=[]; return fire("message",{data:{type,...more},ports:[{postMessage:m=>said.push(JSON.parse(JSON.stringify(m)))}]}).then(()=>said); };
  return {stores,asked,network,handlers,fire,tell};
}
/** The list of files with their fingerprints. */
const list=entries=>JSON.stringify(Object.entries(entries).map(([p,sha256])=>({path:p,sha256})));
/** A small site to save. */
const site=()=>({
  "index.html":'<script defer src="src/app.js"></script>',"style.css":"css","manifest.webmanifest":"{}","src/icons/icon-192.png":"png","src/app.js":"app",
  "src/states/MA.js":"ma","src/dialogue-clips-0.js":"voice","screenshots/home.png":"shot","about.html":"about",
  "manifest.json":list({"index.html":"1","src/app.js":"1","src/states/MA.js":"1","src/dialogue-clips-0.js":"1","screenshots/home.png":"1","about.html":"1"})
});
const CORE="practiceworld-offline-v2", VOICES="practiceworld-voices-v1";
/** The page and its first scripts: the place that counts now, as a list of names or one file's words. */
const firstPlace=b=>b.stores.get(JSON.parse(b.stores.get(CORE).get(ORIGIN+"offline-first.json")).cache);
/** The files that are saved on the device. */
const saved=(b,name)=>[...(b.stores.get(name)||new Map()).keys()].map(u=>u.slice(ORIGIN.length)).sort();

test("installing saves the page and its scripts, and drops older saved copies but keeps voices",async()=>{
  const b=browser(site());
  b.stores.set("practiceworld-offline-v1",new Map()); b.stores.set("practiceworld-voices-v1",new Map());
  await b.fire("install"); await b.fire("activate");
  assert.deepEqual([...b.stores.keys()].map(n=>n.replace(/first-.*/,"first")).sort(),["practiceworld-first",CORE,VOICES]);
  assert.equal(firstPlace(b).get(ORIGIN+"src/app.js"),"app");
});

test("extras save states and pages, but not voices or screenshots",async()=>{
  const b=browser(site());
  const [answer]=await b.tell("extras");
  assert.deepEqual(answer,{done:{total:3,saved:3,failed:0}});
  assert.deepEqual(saved(b,CORE),["about.html","offline-list.json","offline-record.json","src/app.js","src/states/MA.js"]);
});

test("a second run fetches only files that changed",async()=>{
  const files=site(), b=browser(files);
  await b.tell("extras"); b.asked.length=0;
  files["src/states/MA.js"]="ma, new"; files["manifest.json"]=files["manifest.json"].replace('"src/states/MA.js","sha256":"1"','"src/states/MA.js","sha256":"2"');
  await b.tell("extras");
  assert.deepEqual(b.asked,["manifest.json","src/states/MA.js"]);
  assert.equal(b.stores.get("practiceworld-offline-v2").get(ORIGIN+"src/states/MA.js"),"ma, new");
});

test("voices are saved on request, counted, kept up to date and removable",async()=>{
  const files=site(), b=browser(files);
  assert.deepEqual(await b.tell("status"),[{done:{voices:0,everything:false,missing:null}}]);
  const said=await b.tell("voices");
  assert.deepEqual(said.at(-1),{done:{total:1,saved:1,failed:0}});
  assert.ok(said.some(m=>m.progress));
  assert.deepEqual(await b.tell("status"),[{done:{voices:1,everything:false,missing:null}}]);
  files["src/dialogue-clips-0.js"]="voice, new"; files["manifest.json"]=files["manifest.json"].replace('"src/dialogue-clips-0.js","sha256":"1"','"src/dialogue-clips-0.js","sha256":"2"');
  await b.tell("extras");
  assert.equal(b.stores.get("practiceworld-voices-v1").get(ORIGIN+"src/dialogue-clips-0.js"),"voice, new");
  await b.tell("remove-voices");
  assert.deepEqual(await b.tell("status"),[{done:{voices:0,everything:true,missing:[]}}]);
});

test("a file that fails is reported and tried again next time",async()=>{
  const files=site(), b=browser(files);
  delete files["about.html"];
  assert.deepEqual((await b.tell("extras"))[0].done,{total:3,saved:2,failed:1});
  files["about.html"]="about";
  assert.deepEqual((await b.tell("extras"))[0].done,{total:3,saved:3,failed:0});
});

test("offline, pages and saved files still open; an unknown file fails cleanly",async()=>{
  const b=browser(site());
  await b.fire("install"); await b.tell("extras"); b.network.up=false;
  /** Asks for one file through the service worker. */
  const get=(p,mode="no-cors")=>b.fire("fetch",{request:{method:"GET",url:ORIGIN+p,mode}});
  assert.equal(await (await get("src/states/MA.js")).text(),"ma");
  assert.match(await (await get("somewhere","navigate")).text(),/src\/app\.js/);
  assert.equal((await get("src/missing.js")).type,"error");
});

test("the page can ask whether every activity is saved, and a visit that ended halfway says no",async()=>{
  const files=site(), b=browser(files), all=async()=>(await b.tell("status"))[0].done.everything;
  await b.fire("install"); assert.equal(await all(),false,"the first files alone aren't everything");
  delete files["about.html"]; await b.tell("extras"); assert.equal(await all(),false); files["about.html"]="about"; await b.tell("extras"); assert.equal(await all(),true);
  // A new version arrives, and the connection goes away in the middle of it.
  files["src/states/MA.js"]="ma 2"; files["manifest.json"]=files["manifest.json"].replace('"src/states/MA.js","sha256":"1"','"src/states/MA.js","sha256":"2"');
  let go; b.network.hold={name:"src/states/MA.js",until:new Promise(done=>{ go=done; })}; const halfway=b.tell("extras"); await new Promise(done=>setTimeout(done,20));
  assert.equal(await all(),false); go(); await halfway; assert.equal(await all(),true);
});
test("a site with trouble, or an answer that never comes, opens the saved copy",async()=>{
  const b=browser(site(),true), get=(p,mode="no-cors")=>b.fire("fetch",{request:{method:"GET",url:ORIGIN+p,mode}});
  await b.fire("install"); await b.tell("extras");
  b.network.trouble=true; assert.equal(await (await get("src/states/MA.js")).text(),"ma"); assert.equal((await get("src/missing.js")).status,503,"without a copy, the answer is passed on"); b.network.trouble=false;
  // Nothing comes, and nothing says so. The page and its scripts come from the same saved set.
  const ask=(p,mode)=>{ let send; const got=new Promise(done=>{ send=done; }); b.handlers.fetch({request:{method:"GET",url:ORIGIN+p,mode},waitUntil(){},respondWith:send}); return got; };
  b.network.hold={name:"index.html",until:new Promise(()=>{})}; assert.match(await (await ask("","navigate")).text(),/src\/app\.js/);
  b.network.hold={name:"src/app.js",until:new Promise(()=>{})}; assert.equal(await (await ask("src/app.js","no-cors")).text(),"app");
  b.network.hold={name:"src/states/MA.js",until:new Promise(()=>{})}; assert.equal(await (await ask("src/states/MA.js","no-cors")).text(),"ma");
});
test("a page from the network waits for its own scripts and doesn't mix in older ones",async()=>{
  const files=site(), b=browser(files,true); await b.fire("install"); files["src/app.js"]="app 2"; let go;
  b.network.hold={name:"src/app.js",until:new Promise(done=>{ go=done; })}; let send; const got=new Promise(done=>{ send=done; });
  b.handlers.fetch({request:{method:"GET",url:ORIGIN+"src/app.js",mode:"no-cors"},waitUntil(){},respondWith:send}); await new Promise(done=>setTimeout(done,60)); go(); assert.equal(await (await got).text(),"app 2");
});
test("unknown requests from a page are ignored",async()=>{
  const b=browser(site());
  assert.deepEqual(await b.tell("constructor"),[]);
  assert.deepEqual(await b.tell("nothing"),[]);
});

test("a new version that stops downloading halfway leaves the whole older one, and the next visit gets all of the new one",async()=>{
  const files=site(), b=browser(files), now=p=>firstPlace(b).get(ORIGIN+p);
  files["index.html"]='<script defer src="src/app.js"></script><script defer src="src/more.js"></script>'; files["src/more.js"]="more";
  files["manifest.json"]=list({"index.html":"1","src/app.js":"1","src/more.js":"1","src/states/MA.js":"1"});
  await b.fire("install");
  const old={page:now("index.html"),app:now("src/app.js"),more:now("src/more.js")};
  // A new version goes live, and one of its files doesn't arrive.
  files["index.html"]+="<!-- 2 -->"; files["src/app.js"]="app 2"; const more=files["src/more.js"]; delete files["src/more.js"];
  files["manifest.json"]=list({"index.html":"2","src/app.js":"2","src/more.js":"2","src/states/MA.js":"1"});
  /** Opens a page or a file through the service worker. */
  const visit=p=>b.fire("fetch",{request:{method:"GET",url:ORIGIN+p,mode:p?"no-cors":"navigate"}});
  assert.match(await (await visit("")).text(),/2/,"online, the new page shows"); assert.equal(await (await visit("src/app.js")).text(),"app 2");
  await b.tell("extras");
  assert.deepEqual({page:now("index.html"),app:now("src/app.js"),more:now("src/more.js")},old,"nothing from the new version is mixed in");
  assert.equal(now(""),old.page);
  files["src/more.js"]=more+" 2";
  await b.tell("extras");
  assert.match(now("index.html"),/2/); assert.equal(now("src/app.js"),"app 2"); assert.equal(now("src/more.js"),"more 2"); assert.match(now(""),/2/);
  b.asked.length=0; await b.tell("extras");
  assert.deepEqual(b.asked,["manifest.json"],"and then nothing is asked for again");
});

test("every part that loads later is saved for offline use, or is a voice someone asks for",()=>{
  const {lazy}=require("../src/loader.js"), {isExtra,isVoice}=vm.runInNewContext(code+";({isExtra,isVoice})",{self:{addEventListener(){},skipWaiting(){}},caches:{},URL});
  for(const [name,files] of Object.entries(lazy)){
    assert.ok(isExtra("src/bundles/"+name+".js"),name);
    for(const f of files) assert.ok(isExtra(f)||isVoice(f),f);
  }
});

test("saving for offline use waits while the page is asking for something",async()=>{
  const b=browser(site()); let go; b.network.hold={name:"src/app.js",until:new Promise(done=>{ go=done; })};
  const page=b.fire("fetch",{request:{method:"GET",url:ORIGIN+"src/app.js",mode:"no-cors"}});
  const saving=b.tell("extras");
  await new Promise(done=>setTimeout(done,60));
  assert.deepEqual(b.asked,["src/app.js","manifest.json"],"nothing else is downloaded yet");
  b.network.hold=null; go();
  assert.equal(await (await page).text(),"app");
  assert.deepEqual((await saving)[0].done,{total:3,saved:3,failed:0});
});

/* ---- When the connection drops (roadmap items 961 to 980) ---- */
const K=require("../src/offline-kit.js"), D=require("../src/doors.js"), L=require("../src/loader.js"), T=require("../src/topics.js");
/** The pictures of the menu with the function each one opens, read from the file, because they are only made in a browser. */
const tiles=[...fs.readFileSync(path.join(__dirname,"../src/doors.js"),"utf8").split("const tiles = [")[1].split("// Which function each picture opens")[0]
  .matchAll(/\[\s*"([a-z0-9-]+)",\s*"([^"]+)",\s*"[a-z]+",\s*"[a-z]+",\s*([\s\S]*?)\n?\s*\],?\n/g)].map(m=>[m[1],m[2],"","",{toString:()=>m[3]}]);

test("every picture of the menu says which files it needs, except the two that are always here (961)",()=>{
  assert.ok(tiles.length>110,tiles.length+" pictures");
  assert.deepEqual(tiles.filter(t=>!K.groupOf(t[0],tiles,D.groups)).map(t=>t[0]),["pick-for-me","talk-board"]);
  assert.equal(K.groupOf("ride-bus",tiles,D.groups),"rideBus");
  // What a group needs comes along.
  assert.ok(L.filesOf("rideBus").includes("src/ride-bus.js")&&L.filesOf("rideBus").includes("src/town-art.js"));
  const files=["a","b","c"];
  assert.deepEqual([[],["b"],files].map(lacking=>K.standing(files,lacking)),["ready","partly","missing"]);
  assert.match(K.words("Ride the bus","partly",false),/part of it is saved.*back online/); assert.doesNotMatch(K.words("Ride the bus","partly",true),/back online/);
});
test("room is only yes when there is some to spare, and no size or no answer is unknown (964)",()=>{
  assert.deepEqual([K.fits(100,200),K.fits(100,110),K.fits(null,200),K.fits(100,null)],["yes","no","unknown","unknown"]);
  assert.deepEqual([K.size(300),K.size(5e5),K.size(14e6)],["1 KB","488 KB","13.4 MB"]);
});
test("another activity comes from the same page of the menu (968)",()=>{
  const topics=[...T.practice,...T.play,T.town], home=K.sameTopic("smoke-alarm",topics);
  assert.ok(home.includes("washer")&&!home.includes("smoke-alarm")&&!home.includes("fishing")); assert.deepEqual(K.sameTopic("nothing",topics),[]);
});
test("a lost file is named by the activities that need it, a few at a time (980)",()=>{
  const filesOf=id=>({one:["x","y"],two:["y"],three:["z"]})[id], three=[["one","One"],["two","Two"],["three","Three"]];
  assert.deepEqual(K.affected(["y"],three,filesOf).map(a=>a.label),["One","Two"]);
  assert.equal(K.some(["A","B","C","D","E"]),"A, B, C and 2 more"); assert.equal(K.some(["A","B"]),"A, B");
});
/** A site with two activities and sizes. */
const bigger=()=>{ const files=site(); Object.assign(files,{"src/bundles/a.js":"aaaa","src/bundles/b.js":"bb","src/bundles/offline.js":"help"});
  files["manifest.json"]=JSON.stringify(["index.html","src/app.js","src/states/MA.js","src/dialogue-clips-0.js","about.html","src/bundles/a.js","src/bundles/b.js","src/bundles/offline.js"].map(p=>({path:p,sha256:"1",bytes:files[p].length}))); return files; };
test("one activity is saved before the rest, and it can be asked what is there and what is still to come (961, 962, 964)",async()=>{
  const b=browser(bigger()), one=async(type,more)=>(await b.tell(type,more)).at(-1).done;
  await b.fire("install"); assert.ok(firstPlace(b).has(ORIGIN+"src/bundles/offline.js"),"the help comes with the first files");
  const paths=["src/bundles/a.js","src/bundles/offline.js"];
  assert.deepEqual(await one("lacking",{paths}),["src/bundles/a.js"]);
  assert.equal(await one("size",{paths:["src/bundles/a.js"]}),4); assert.equal(await one("size",{of:"voices"}),5);
  const all=await one("size");
  assert.deepEqual(await one("some",{paths}),{total:1,saved:1,failed:0});
  assert.deepEqual(await one("lacking",{paths}),[]); assert.equal(await one("size"),all-4);
  assert.equal((await one("status")).everything,false,"one activity isn't everything");
  b.asked.length=0; await one("extras"); assert.ok(!b.asked.includes("src/bundles/a.js"),"it isn't fetched twice"); assert.equal((await one("status")).everything,true);
  assert.deepEqual(await one("lacking",{paths:[5,null,"src/none.js"]}),["src/none.js"]);
});
test("two tabs share one download, and both hear how far it is (979)",async()=>{
  const b=browser(bigger()); let go; b.network.hold={name:"src/bundles/a.js",until:new Promise(done=>{ go=done; })};
  const [x,y]=[b.tell("extras",{report:true}),b.tell("extras",{report:true})]; const alone=b.tell("some",{paths:["src/bundles/a.js"]});
  await new Promise(done=>setTimeout(done,30)); go();
  const [first,second,third]=await Promise.all([x,y,alone]);
  assert.equal(b.asked.filter(p=>p==="src/bundles/a.js").length,1); assert.equal(b.asked.filter(p=>p==="src/bundles/b.js").length,1);
  assert.deepEqual(first.at(-1),second.at(-1)); assert.ok(second.some(m=>m.progress)); assert.equal(third.at(-1).done.saved,1);
});
test("a file the browser took away is noticed, and only that one is fetched again (980)",async()=>{
  const b=browser(bigger()); await b.fire("install"); await b.tell("extras");
  b.stores.get(CORE).delete(ORIGIN+"src/bundles/b.js");
  assert.deepEqual((await b.tell("status"))[0].done,{voices:0,everything:false,missing:["src/bundles/b.js"]});
  assert.equal((await b.tell("size"))[0].done,2,"what is gone counts as still to come");
  b.asked.length=0; await b.tell("some",{paths:["src/bundles/b.js"]}); assert.deepEqual(b.asked,["manifest.json","src/bundles/b.js"]);
  assert.equal((await b.tell("status"))[0].done.everything,true);
  // When one of the first files is gone, nothing would open. The whole set is saved again.
  firstPlace(b).delete(ORIGIN+"src/app.js"); assert.equal((await b.tell("status"))[0].done.everything,false);
  await b.tell("extras"); assert.equal((await b.tell("status"))[0].done.everything,true); assert.equal(firstPlace(b).get(ORIGIN+"src/app.js"),"app");
});
test("a download that stops goes on where it was, also after the browser closed (963)",async()=>{
  const files=bigger(); for(let i=0;i<20;i++) files["src/x"+i+".js"]="x";
  files["manifest.json"]=JSON.stringify([...JSON.parse(files["manifest.json"]),...Array.from({length:20},(_,i)=>({path:"src/x"+i+".js",sha256:"1",bytes:1}))]);
  const b=browser(files); let go; b.network.hold={name:"src/x19.js",until:new Promise(done=>{ go=done; })};
  const first=b.tell("extras"); await new Promise(done=>setTimeout(done,60));
  // The browser closes here. What was written down is all that a new start knows.
  const kept=JSON.parse(b.stores.get(CORE).get(ORIGIN+"offline-record.json")); assert.ok(Object.keys(kept).length>=16,Object.keys(kept).length+" files are written down"); go(); await first;
});
test("a first set that stops while it is written never counts, and older places are cleaned up (977)",async()=>{
  const files=site(), b=browser(files); await b.fire("install"); const place=JSON.parse(b.stores.get(CORE).get(ORIGIN+"offline-first.json")).cache;
  // Something that was left halfway two days ago, and something another version is still writing.
  const old="practiceworld-first-"+(Date.now()-2*864e5).toString(36)+"-0", fresh="practiceworld-first-"+Date.now().toString(36)+"-9";
  b.stores.set(old,new Map([[ORIGIN+"index.html","half"]])); b.stores.set(fresh,new Map([[ORIGIN+"index.html","half"]]));
  await b.fire("activate"); assert.ok(!b.stores.has(old)&&b.stores.has(fresh)&&b.stores.has(place));
  b.network.up=false; assert.match(await (await b.fire("fetch",{request:{method:"GET",url:ORIGIN,mode:"navigate"}})).text(),/src\/app\.js/);
});
test("a copy from before December 31 still opens, and moves to its own place with the next version",async()=>{
  const files=site(), b=browser(files), core=new Map([["index.html",'<script defer src="src/app.js"></script>'],["","old page"],["src/app.js","app"],["offline-first.json",JSON.stringify({names:["index.html","src/app.js"],version:"old"})]].map(([k,v])=>[ORIGIN+k,v]));
  b.stores.set(CORE,core); const get=(p,mode="no-cors")=>b.fire("fetch",{request:{method:"GET",url:ORIGIN+p,mode}});
  b.network.up=false; assert.equal(await (await get("src/app.js")).text(),"app"); assert.match(await (await get("","navigate")).text(),/src\/app\.js/);
  b.network.up=true; await b.tell("extras"); assert.equal(firstPlace(b).get(ORIGIN+"src/app.js"),"app"); assert.ok(!core.has(ORIGIN+"src/app.js")&&!core.has(ORIGIN+"index.html"));
});
