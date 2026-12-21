"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const kit=require("../src/story-voice.js");
const index=require("../src/story-voice-index.js");
const {recorded,linesOf}=require("../scripts/story-voices.js");
const folder=path.join(__dirname,"..","media/voices/stories");

test("a line is found by its exact words only",()=>{
  const packed=kit.keyFor("Hello there.")+",20,150 "+kit.keyFor("Bye.")+",215,60";
  assert.deepEqual(kit.find(packed,"Bye."),{start:2.15,length:.6});
  assert.equal(kit.find(packed,"Bye"),null);
  assert.equal(kit.find(undefined,"Bye."),null);
});

test("the highlighted word moves forward from the first word to the last",()=>{
  const text="Robin shows you the job board. You like animals.";
  const at=Array.from({length:50},(_,i)=>kit.wordAt(text,i/50));
  assert.equal(at[0],0);
  assert.equal(at.at(-1),text.lastIndexOf("animals"));
  assert.ok(at.every((v,i)=>!i||v>=at[i-1]));
  assert.equal(new Set(at).size,9,"every word gets a turn");
});

test("no two story lines share a key",()=>{
  const texts=new Set(recorded().flatMap(s=>linesOf(s).map(l=>l.text)));
  assert.equal(new Set([...texts].map(kit.keyFor)).size,texts.size);
});

test("recordings match the stories, stay small and are nearly complete",{skip:!Object.keys(index).length&&"nothing recorded yet"},()=>{
  let lines=0, found=0, bytes=0;
  for(const story of recorded()) for(const line of linesOf(story)){ lines++; if(kit.find(index[story.id],line.text)) found++; }
  for(const id of Object.keys(index)) bytes+=fs.statSync(path.join(folder,id+".mp3")).size;
  // A changed line falls back to the device's voice. Past a tenth, run the Story voices workflow again.
  assert.ok(found/lines>=.9,found+" of "+lines+" lines have a recording");
  // jsDelivr stops serving a repository that grows past 50 MB.
  assert.ok(bytes<12e6,(bytes/1e6).toFixed(1)+" MB of story voices");
});
