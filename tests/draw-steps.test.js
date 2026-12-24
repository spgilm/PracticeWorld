/** Every step of every trip: big enough for a finger, inside the picture, and no label on top of another. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const D=require("../scripts/draw-steps.js"), loader=require("../src/loader.js");

for(const name of Object.keys(D.TRIPS)) test(name+": nothing is too small, cut off or covered",()=>{
  assert.ok(loader.lazy[name],name+" is a group in src/loader.js");
  for(const mobility of [undefined,"wheelchair"]){
    const steps=D.walk(name,mobility);
    assert.ok(steps.length>5);
    steps.forEach((step,i)=>{
      const where=name+", step "+(i+1)+" ("+step.words+")";
      assert.ok(step.targets.length,where+" has something to press");
      assert.equal(new Set(step.targets.map(t=>t.id)).size,step.targets.length,where);
      assert.deepEqual(D.problems(step),[],where);
      assert.doesNotMatch(step.art,/undefined|NaN/,where);
    });
  }
});

test("a small area, a cut label and two labels in one place are noticed",()=>{
  const step={targets:[{id:"a",name:"A",tag:"A",x:0,y:0,w:90,h:200},{id:"b",name:"B",tag:"B",x:40,y:50,w:200,h:100,tx:60,ty:100},{id:"c",name:"C",tag:"C",x:600,y:340,w:140,h:96,ty:420}]};
  const found=D.problems(step).join("\n");
  for(const part of ["too small","overlap","outside","cut off"]) assert.match(found,new RegExp(part));
});
