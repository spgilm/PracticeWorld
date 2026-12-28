"use strict";
/** The guided visit: every stop has words, a source file and a screen, and windows grow from the tapped tile. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const {stops}=require("../src/visit.js"), notes=require("../src/build-notes.js"), arrive=require("../src/ui-arrive.js");
const root=path.join(__dirname,"..");

test("every stop of the guided visit has words, a real source file and a screen",()=>{
  const runner=fs.readFileSync(path.join(root,"src/ui-visit.js"),"utf8");
  assert.equal(new Set(stops.map(s=>s.id)).size,stops.length);
  for(const s of stops){
    assert.ok(s.title&&s.text&&s.made,s.id);
    assert.ok(fs.existsSync(path.join(root,s.file)),s.file);
    assert.match(runner,new RegExp("\\b"+s.id+"\"?:\\s*(async )?\\(\\)\\s*=>"),s.id+" has a screen");
    assert.doesNotMatch(notes.fill(s.text+s.made,{}),/[{}]/);
  }
});

test("a window grows from the middle of the tile that was tapped",()=>{
  assert.equal(arrive.placeOver({left:0,top:0,width:100,height:60},{left:100,top:100,width:400,height:400}),"translate(-250px,-270px) scale(0.250)");
  assert.match(arrive.placeOver({left:0,top:0,width:10,height:10},{left:0,top:0,width:1000,height:10}),/scale\(0\.200\)$/);
});
