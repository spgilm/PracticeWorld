"use strict";
/** Optional accounts: signed out by default, nothing loads at startup, guest and offline cases, and friendly errors. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const kit=require("../src/account.js");

/** A pretend browser storage, so nothing real is saved. */
const memory=()=>{ const m=new Map(); return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),get length(){return m.size;},key:i=>[...m.keys()][i]??null}; };
/** A pretend Supabase library that records what was called. */
function fakeLib(behavior={}){
  const calls=[];
  /** What to tell when someone signs in or out. */
  let listener=()=>{};
  const user={id:"u1",is_anonymous:true,email:""};
  /** A pretend sign-in library that records each call and answers as `behavior` says. */
  const lib={createClient:(url,key,opts)=>{ calls.push(["create",url,key,opts.auth.storageKey,opts.auth.flowType]); return {
    auth:{
      onAuthStateChange:f=>{ listener=f; },
      getSession:async()=>({data:{session:behavior.session?{user}:null}}),
      signInAnonymously:async()=>{ calls.push(["guest"]); if(behavior.guestError) return {error:{message:behavior.guestError}}; listener("SIGNED_IN",{user}); return {data:{user}}; },
      signInWithOtp:async a=>{ calls.push(["otp",a.email,a.options.emailRedirectTo]); return {}; },
      signOut:async()=>{ calls.push(["out"]); listener("SIGNED_OUT",null); return {}; },
      updateUser:async a=>{ calls.push(["update",a.email]); return {}; }
    },
    from:t=>({upsert:async(row,o)=>{ calls.push(["upsert",t,row.id,o.ignoreDuplicates]); return {}; }}),
    rpc:async name=>{ calls.push(["rpc",name]); return {}; }
  }; }};
  return {lib,calls};
}
/** An account with a pretend service and a pretend storage. */
const make=(over={})=>{ const f=fakeLib(over.behavior); let loads=0; const storage=over.storage||memory();
  const acct=kit.create({storage,online:()=>over.online!==false,loadLibrary:async()=>{ loads++; if(over.fail) throw new Error("Failed to fetch"); return f.lib; },redirect:()=>"https://practiceworld.onrender.com/",demo:()=>!!over.demo});
  return {acct,calls:f.calls,loads:()=>loads,storage}; };

test("signed out is the default and nothing loads at startup",async()=>{
  const {acct,loads}=make();
  assert.deepEqual(acct.snapshot(),{status:"signed-out",message:"",user:null,loaded:false});
  await acct.restore();
  assert.equal(loads(),0);
  assert.equal(acct.client(),null);
});

test("a saved sign-in loads the library once and restores the user",async()=>{
  const storage=memory(); storage.setItem(kit.CONFIG.storageKey,"{}");
  const {acct,loads,calls}=make({storage,behavior:{session:true}});
  const s=await acct.restore();
  assert.equal(s.status,"signed-in"); assert.equal(s.user.guest,true);
  await acct.restore();
  assert.equal(loads(),1);
  assert.deepEqual(calls[0],["create",kit.CONFIG.url,kit.CONFIG.key,"pw-account-session","pkce"]);
});

test("guest sign-in makes a profile row; a disabled guest switch gets friendly words",async()=>{
  const ok=make();
  const s=await ok.acct.guest();
  assert.equal(s.status,"signed-in");
  assert.deepEqual(ok.calls.find(c=>c[0]==="upsert"),["upsert","profiles","u1",true]);
  const off=make({behavior:{guestError:"Anonymous sign-ins are disabled"}});
  const t=await off.acct.guest();
  assert.equal(t.status,"signed-out");
  assert.match(t.message,/Guest sign-in isn't turned on yet/);
  assert.doesNotMatch(t.message,/Anonymous sign-ins are disabled/);
});

test("offline: no library load and a friendly message",async()=>{
  const {acct,loads}=make({online:false});
  const s=await acct.guest();
  assert.equal(loads(),0);
  assert.equal(s.status,"offline");
  assert.match(s.message,/You're offline\. PracticeWorld still works on this device/);
});

test("email links check the address first and return to the app",async()=>{
  const {acct,calls,loads}=make();
  const bad=await acct.email("not-an-email");
  assert.match(bad.message,/Check the email address/); assert.equal(loads(),0);
  const s=await acct.email(" avery@example.com ");
  assert.deepEqual(calls.find(c=>c[0]==="otp"),["otp","avery@example.com","https://practiceworld.onrender.com/"]);
  assert.match(s.message,/Check your email/);
});

test("demo mode keeps accounts off; delete calls only the owner's function",async()=>{
  const demo=make({demo:true});
  const s=await demo.acct.guest();
  assert.equal(demo.loads(),0); assert.match(s.message,/demo mode/);
  const real=make(); await real.acct.guest();
  const d=await real.acct.deleteAccount();
  assert.ok(real.calls.some(c=>c[0]==="rpc"&&c[1]==="pw_delete_my_account"));
  assert.equal(d.status,"signed-out"); assert.match(d.message,/Everything on this device is still here/);
});

test("the session key stays out of backups, demo and player switching",()=>{
  assert.ok(!kit.CONFIG.storageKey.startsWith("practiceworld."));
  assert.match(kit.CONFIG.lib,/@supabase\/supabase-js@\d+\.\d+\.\d+\//);
  assert.match(kit.CONFIG.integrity,/^sha384-[A-Za-z0-9+/]{64}$/);
  assert.match(kit.CONFIG.key,/^sb_publishable_/);
});

test("every table in the migrations has row-level security, and the keep-alive calls the ping",()=>{
  const dir=path.join(__dirname,"../supabase/migrations");
  const sql=fs.readdirSync(dir).sort().map(f=>fs.readFileSync(path.join(dir,f),"utf8")).join("\n");
  const tables=[...sql.matchAll(/create table public\.(\w+)/g)].map(m=>m[1]);
  assert.ok(tables.length>=2);
  for(const t of tables) assert.match(sql,new RegExp("alter table public\\."+t+" enable row level security"),t);
  assert.match(sql,/function public\.pw_ping\(\)/);
  const wf=fs.readFileSync(path.join(__dirname,"../.github/workflows/supabase-keepalive.yml"),"utf8");
  assert.match(wf,/rpc\/pw_ping/); assert.doesNotMatch(wf,/service_role|sb_secret_/);
});
