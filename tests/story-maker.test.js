"use strict";
/** The story maker: templates that play, saving and sharing, and broken or hostile links made safe. */
const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("../src/story-maker.js"), E=require("../src/engine.js"), link=require("../src/link-code.js"), {placeKinds}=require("../src/job-community.js");
/** A pretend browser storage, so nothing real is saved. */
const box=()=>{ const m=new Map(); return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}; };

test("every template is a finished story that plays to its end",()=>{
  for(const t of M.templates){
    const s=M.clean(t.story); assert.deepEqual(M.problems(s),[],t.id);
    const story=M.compile(s); assert.ok(E.validate(story)); assert.deepEqual(E.endings(story),["end"]);
  }
  for(const [id] of M.places) assert.ok(placeKinds.includes(id),id);
});
test("a story survives saving, sharing and loading",async()=>{
  const storage=box(), s={...M.clean(M.templates[0].story),id:M.newId(.25)};
  M.save(storage,[s]);
  assert.deepEqual(M.load(storage),[s]);
  const code=await link.pack({v:1,story:s});
  assert.match(code,/^z\.[A-Za-z0-9_-]+$/);
  assert.deepEqual(M.clean((await link.unpack(code)).story),s);
});
test("broken, huge and hostile links are refused or made safe",async()=>{
  for(const bad of ["","z.","z.!!!","x.abc","z."+"A".repeat(5000),null,42]) assert.equal(await link.unpack(bad),null,String(bad).slice(0,20));
  const big=await link.pack({v:1,story:{parts:"x".repeat(100000)}}); assert.equal(await link.unpack(big),null,"a small code that unpacks into something huge");
  const s=M.clean({title:"<img src=x onerror=alert(1)>",place:"../secret",cast:["Mallory","Lee","Lee","Rosa","Sam"],parts:[{text:"a\u0000b",choices:[{label:"x",next:0},{label:"y",next:99}]}],ending:{}});
  assert.doesNotMatch(JSON.stringify(s),/[<>]/);
  assert.equal(s.place,"home"); assert.deepEqual(s.cast,["Lee","Rosa"]);
  assert.deepEqual(s.parts[0].choices.map(c=>c.next),["end","end"],"parts only lead forward");
  for(const junk of [null,1,"x",{},{parts:[]},{parts:"no"}]) assert.equal(M.clean(junk),null);
  assert.equal(await link.pack({a:Array.from({length:9000},(_,i)=>i*7919)}),null,"too long for a link");
});
test("problems say what is missing and where",()=>{
  const s=M.blank(), found=M.problems(s).map(p=>p.text);
  assert.ok(found.includes("Give the story a name.")&&found.includes("Part 1: say what happens."));
  const lost=M.clean(M.templates[1].story); for(const c of lost.parts[0].choices) c.next=M.END;
  assert.match(M.problems(lost)[0].text,/Part 2: nothing leads here yet/);
  const twice=M.clean(M.templates[1].story); twice.parts[0].choices[1].label=twice.parts[0].choices[0].label.toUpperCase();
  assert.match(M.problems(twice)[0].text,/two answers are the same/);
});
