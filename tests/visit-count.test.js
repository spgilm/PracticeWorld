"use strict";
/** Visit counts: allowlisted names only, once per session, and never with the switch on, Do Not Track or GPC. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const V=require("../src/visit-count.js");
/** A pretend browser storage, so nothing real is saved. */
const memory=()=>{ const m=new Map(); return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}; };
/** A visit counter that writes down what it would send. */
const make=(privacy={})=>{ const sent=[]; const c=V.create({session:memory(),send:f=>sent.push(f),privacy:()=>({dnt:null,gpc:undefined,off:false,automated:false,...privacy})}); return {c,sent}; };

test("only allowlisted names are kept, and the app's allowlist matches the database's",()=>{
  const {c}=make();
  c.note("course"); c.note("person-name"); c.note(undefined); c.note("course");
  assert.deepEqual(c.seen(),["visit","course"]);
  const sql=fs.readFileSync(path.join(__dirname,"../supabase/migrations/004_counts.sql"),"utf8");
  const db=[...sql.match(/allowed constant text\[\] := array\[([^\]]+)\]/)[1].matchAll(/'([a-z-]+)'/g)].map(m=>m[1]);
  assert.deepEqual([...db].sort(),[...V.ALLOW].sort());
  for(const f of Object.values(V.EVENTS)) assert.ok(V.ALLOW.includes(f),f);
});

test("sent at most once per session",()=>{
  const {c,sent}=make();
  c.note("story");
  assert.equal(c.flush(),true); assert.equal(c.flush(),false);
  assert.deepEqual(sent,[["visit","story"]]);
  const session=memory(); session.setItem(V.SENT,"1");
  const again=[]; const d=V.create({session,send:f=>again.push(f),privacy:()=>({})});
  assert.equal(d.flush(),false); assert.deepEqual(again,[]);
});

test("never sent with the switch on, Do Not Track, Global Privacy Control or automated testing",()=>{
  for(const p of [{off:true},{dnt:"1"},{gpc:true},{automated:true}]){
    const {c,sent}=make(p);
    assert.equal(c.flush(),false,JSON.stringify(p)); assert.deepEqual(sent,[]);
  }
});

test("the stats page reads totals only and stays small",()=>{
  const html=["stats.html","stats.js"].map(f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8")).join("\n");
  assert.match(html,/rpc\/pw_totals/); assert.doesNotMatch(html,/pw_bump|sync_blobs|profiles/);
  assert.ok(Buffer.byteLength(html)<20000);
});
