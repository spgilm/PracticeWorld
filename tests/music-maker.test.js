"use strict";
/** Music maker: pads, saving and loading, even beats in every mood, and song ideas from a number. */
const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("../src/music-maker.js");
/** A pretend browser storage, so nothing real is saved. */
const box=()=>{ const m=new Map(); return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}; };

test("a pad turns on and off, and songs save and load",()=>{
  let s=M.empty(); assert.equal(M.count(s),0);
  s=M.toggle(s,"drum",0); s=M.toggle(s,"high",7); assert.equal(M.count(s),2); assert.equal(M.count(M.toggle(s,"drum",0)),1);
  const store=box(); assert.ok(M.save(store,[{...s,name:"Song 1"}])); assert.deepEqual(M.load(store),[{...s,name:"Song 1"}]);
  store.setItem(M.KEY,'[{"name":"<i>x","mood":"evil","beats":{"drum":[1,true]}},null,5]'); const [x,...rest]=M.load(store);
  assert.equal(rest.length,0); assert.equal(x.mood,"happy"); assert.equal(x.name,"ix"); assert.deepEqual(x.beats.drum,[false,true,false,false,false,false,false,false]);
});
test("beats are evenly spaced in every mood, and every tune has a note for each beat",()=>{
  for(const mood of Object.keys(M.moods)){
    const s={...M.empty(),mood}, gap=M.at(s,1);
    for(let i=1;i<M.STEPS;i++) assert.ok(Math.abs(M.at(s,i)-M.at(s,i-1)-gap)<1e-9);
    for(const row of ["low","high"]){ assert.equal(M.moods[mood][row].length,M.STEPS); assert.ok(M.moods[mood][row].every(hz=>hz>80&&hz<1000)); }
    assert.ok(gap>.2,"never faster than five beats a second");
  }
});
test("ideas are different from each other and the same for the same number",()=>{
  assert.equal(new Set(Array.from({length:40},(_,i)=>JSON.stringify(M.idea(i)))).size,40);
  assert.deepEqual(M.idea(7),M.idea(7)); assert.ok(M.count(M.idea(7))>8);
});
