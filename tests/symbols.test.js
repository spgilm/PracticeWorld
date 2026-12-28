"use strict";
/** Symbols: every activity, step and picture has one, with lookups and the CC BY-SA notice. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const kit=require("../src/day.js");
const symbols=require("../src/symbols.js");
const folder=path.join(__dirname,"..","src","symbols");

test("every My day activity, step and choosable picture has a bundled symbol",()=>{
  for(const item of kit.library){
    assert.ok(symbols.activity[item.id],item.id);
    for(const step of item.steps) assert.ok(symbols.step[step.label],item.id+": "+step.label);
  }
  for(const [emoji,name] of kit.pictures) assert.ok(symbols.picture[emoji],name);
});

test("symbol lookups prefer the library entry and fall back to the chosen picture",()=>{
  assert.equal(symbols.forActivity({id:"bus",emoji:"🚌"}),"src/symbols/bus.svg");
  const custom=kit.makeCustom("Art class","🎨",[{label:"Get my paints",emoji:"🎨"}]);
  assert.equal(symbols.forActivity(custom),"src/symbols/paint_to.svg");
  assert.equal(symbols.forStep(custom.steps[0]),"src/symbols/paint_to.svg");
  assert.equal(symbols.forActivity({id:"x",emoji:"🦄"}),null);
});

test("referenced symbol files exist, are SVG and carry the CC BY-SA notice",()=>{
  const names=new Set([...Object.values(symbols.activity),...Object.values(symbols.step),
    ...Object.values(symbols.picture),...Object.values(symbols.support)]);
  for(const name of names){
    assert.match(name,/^[a-z0-9_]+$/);
    const svg=fs.readFileSync(path.join(folder,name+".svg"),"utf8");
    assert.match(svg,/^<svg[\s>]/,name);
    assert.doesNotMatch(svg,/<script|javascript:|https?:\/\/(?!www\.w3\.org)/i,name);
  }
  assert.match(fs.readFileSync(path.join(folder,"LICENSE.md"),"utf8"),/Attribution-ShareAlike 4\.0/);
});
