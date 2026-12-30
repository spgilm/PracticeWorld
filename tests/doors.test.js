"use strict";
/** Doors to features that load later: each leads to its function, passes on its arguments and opens the last thing picked. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const root=path.join(__dirname,"..");
const doors=require("../src/doors.js"), loader=require("../src/loader.js");
/** The text of a file in the project. */
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const first=[...read("index.html").matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);

test("every door leads to a function in its group, and nothing in the first load defines it too",()=>{
  for(const [group,names] of Object.entries(doors.groups)){
    assert.ok(loader.lazy[group],group);
    const code=loader.lazy[group].map(read).join("\n");
    for(const name of names){
      assert.match(code,new RegExp("^(async )?function "+name+"\\(","m"),name+" in "+group);
      for(const file of first) assert.doesNotMatch(read(file),new RegExp("^(async )?function "+name+"\\(","m"),name+" in "+file);
    }
  }
});

/** A loader for one door. `arrive` lets the files come, or fail. */
function waiting(open=()=>"open"){
  const calls=[]; let arrive;
  const files=new Promise((yes,no)=>{ arrive=ok=>ok===false?no(new Error("no")):yes(); });
  globalThis.practiceLoader={busy:job=>job,loadGroup:()=>files.then(()=>{ globalThis.openThing=(...a)=>{ calls.push(a); return open(...a); }; })};
  const stand=globalThis.openThing=doors.door("openThing","things");
  return {stand,calls,arrive,end(){ delete globalThis.openThing; delete globalThis.practiceLoader; }};
}
test("a door passes on what it was given and steps aside",async()=>{
  const w=waiting(), first=w.stand("x",1); w.arrive();
  assert.equal(await first,"open"); assert.deepEqual(w.calls,[["x",1]]); assert.notEqual(globalThis.openThing,w.stand); w.end();
});
test("while something loads, the last thing someone picked is the one that opens",async()=>{
  // "Do laundry" and then "Tidy the room" are the same door. The first tap used to win.
  const w=waiting(), jobs=[w.stand("laundry"),w.stand("tidy")]; w.arrive(); await Promise.all(jobs);
  assert.deepEqual(w.calls,[["tidy"]]); w.end();
});
test("someone who leaves while something loads isn't pulled back to it",async()=>{
  const w=waiting(), job=w.stand("laundry"); doors.leave(); w.arrive();
  assert.equal(await job,undefined); assert.deepEqual(w.calls,[]); w.end();
});
test("a pick is over when the page or the window on top has changed",async()=>{
  let page="play", top=null; const had=[globalThis.document,globalThis.mainPages,globalThis.mode];
  globalThis.document={querySelectorAll:()=>top?[top]:[],querySelector:()=>null}; globalThis.mainPages={now:()=>page}; globalThis.mode="home";
  try{
    /** Lets everything that waits have its turn. */
    const later=()=>new Promise(done=>setTimeout(done)); let wanted=doors.pick(); await later(); assert.equal(wanted(),true); page="home"; assert.equal(wanted(),false);
    // The tap that picks something may close its own window. That isn't leaving.
    top={}; wanted=doors.pick(); top=null; await later(); assert.equal(wanted(),true); top={}; assert.equal(wanted(),false,"a window opened on top");
  } finally { [globalThis.document,globalThis.mainPages,globalThis.mode]=had; }
});
test("a door that can't load can be tried again, unless someone has left",async()=>{
  const warn=console.warn, offer=doors.offerRetry, offers=[]; console.warn=()=>{}; doors.offerRetry=run=>offers.push(run);
  let w=waiting(), job=w.stand("x"); w.arrive(false); assert.equal(await job,undefined); assert.equal(offers.length,1,"a way to try again is offered");
  globalThis.practiceLoader.loadGroup=()=>Promise.resolve().then(()=>{ globalThis.openThing=a=>"open "+a; }); assert.equal(await offers[0](),"open x"); w.end();
  w=waiting(); job=w.stand("x"); doors.leave(); w.arrive(false); await job; assert.equal(offers.length,1,"no note about something nobody wants any more"); w.end();
  doors.offerRetry=offer; console.warn=warn;
});

test("the story list matches the stories",()=>{
  assert.equal(read("src/story-list.js"),require("../scripts/story-list.js").text(),"run node scripts/story-list.js after adding or renaming a story");
});
