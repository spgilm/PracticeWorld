/** The avatar's look: saved data is cleaned, can be erased, and falls back to defaults. */
const test=require("node:test"),assert=require("node:assert/strict"),A=require("../src/avatar.js");
for(const [key,values] of Object.entries(A.options))test(key+" choices are bounded and immutable",()=>{const s=A.start();for(const [id] of values){const n=A.update(s,key,id);assert.equal(n[key],id);assert.deepEqual({...n,[key]:s[key]},s);}assert.throws(()=>A.update(s,key,"not-an-option"));});
test("appearance sanitizer drops unknown data and prototype fields",()=>{const s=A.sanitize(JSON.parse('{"skin":"deep","style":"braids","eyes":"green","name":"private","__proto__":{"outfit":"gold"},"hair":"invalid"}'));assert.equal(s.skin,"deep");assert.equal(s.style,"braids");assert.equal(s.eyes,"green");assert.equal(s.hair,"dark");assert.equal(s.outfit,"teal");assert.equal(Object.hasOwn(s,"name"),false);assert.equal(Object.hasOwn(s,"__proto__"),false);});
test("avatar persistence is explicit and can be erased",()=>{const m=new Map(),storage={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};const n=A.update(A.start(),"glasses","round");assert.equal(m.size,0);assert.deepEqual(A.load(storage),A.start());A.save(storage,{...n,name:"not saved"});assert.deepEqual(A.load(storage),n);assert.equal(JSON.parse([...m.values()][0]).name,undefined);A.forget(storage);assert.deepEqual(A.load(storage),A.start());});
test("invalid or inaccessible storage falls back to defaults",()=>{assert.deepEqual(A.load({getItem:()=>"{bad"}),A.start());assert.deepEqual(A.load({getItem:()=>{throw Error("blocked");}}),A.start());});
test("palette colors are finite authored hex colors",()=>{for(const key of ["skin","hair","eyes","outfit"])for(const [id] of A.options[key])assert.match(A.color(A.update(A.start(),key,id),key),/^#[0-9a-f]{6}$/i);});
test("older saved appearances keep their original choices and gain new defaults",()=>{
 const profile=A.load({getItem:()=>JSON.stringify({skin:"deep",top:"bomber",style:"bun"})});
 assert.deepEqual(profile,{...A.start(),skin:"deep",top:"bomber",style:"bun"});
 assert.equal(profile.face,"oval");assert.equal(A.color(profile,"shoes"),"#29364d");
});

test("age look defaults to adult and older adults can choose white hair and mobility or communication aids",()=>{
  const s=A.start();
  assert.equal(s.age,"adult");
  assert.deepEqual(A.options.age.map(([id])=>id),["younger","adult","older"]);
  assert.equal(A.color(A.update(s,"hair","white"),"hair"),"#e6e2dc");
  for(const id of ["cane","device"]) assert.equal(A.update(s,"accessory",id).accessory,id);
  assert.equal(A.sanitize({age:"ancient"}).age,"adult");
});

test("mobility defaults to walking and wheelchair users can be drawn",()=>{
  const s=A.start();
  assert.equal(s.mobility,"walking");
  assert.equal(A.update(s,"mobility","wheelchair").mobility,"wheelchair");
  assert.equal(A.sanitize({mobility:"jetpack"}).mobility,"walking");
});
