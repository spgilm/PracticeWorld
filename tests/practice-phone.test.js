"use strict";
/** The practice phone and its apps (roadmap items 131–137, 139 and 140). */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const P=require("../src/practice-phone.js"), S=require("../src/scam-check.js"), K=require("../src/sign-in-practice.js"), F=require("../src/fix-it.js"), O=require("../src/online-shop.js"), L=require("../src/pay-list.js"), B=require("../src/bank-app.js"), A=require("../src/ai-smarts.js"), C=require("../src/sharing-circles.js"), E=require("../src/engine.js"), G=require("../src/game-sort.js");
const {stories}=require("../src/job-community.js");

test("every app on the phone opens something, and saved phone data is cleaned",()=>{
  const code=fs.readFileSync(path.join(__dirname,"../src/ui-phone-apps.js"),"utf8"), made=code.slice(code.lastIndexOf("return {"));
  for(const [id] of P.apps) assert.match(made,new RegExp("\\b"+id+"\\b"),id);
  for(const [,id] of code.matchAll(/openSkillsPractice\(\s*"([a-z-]+)"\)/g)) assert.ok(stories.some(s=>s.id==="skill-"+id),id);
  assert.deepEqual(P.clean({seen:["ok-1",5,"<b>","ok-1"],waiting:"<x>"}),{seen:["ok-1"],waiting:""});
  assert.deepEqual(P.clean("junk"),{seen:[],waiting:""});
});
test("messages arrive once each before any comes back",()=>{
  let state=P.clean(null); const got=[];
  for(let i=0;i<S.messages.length;i++){ state=P.arrive(state,S.messages); got.push(state.waiting); }
  assert.equal(new Set(got).size,S.messages.length);
  state=P.arrive(state,S.messages); assert.ok(S.find(state.waiting)); assert.equal(state.seen.length,1);
});
test("every scam shows two clues or more, real messages show none, and asking is always right",()=>{
  assert.equal(S.messages.length,30);
  assert.equal(new Set(S.messages.map(m=>m.id)).size,30);
  for(const m of S.messages){
    if(m.answer==="scam") assert.ok(m.clues.length>=2,m.id); else assert.equal(m.clues.length,0,m.id);
    for(const c of m.clues) assert.ok(S.clues[c],m.id+" "+c);
    assert.ok(S.check(m,"ask").ok,m.id);
    assert.ok(S.check(m,m.answer).ok);
    const wrong=S.check(m,m.answer==="ok"?"scam":"ok"); assert.ok(!wrong.ok); assert.doesNotMatch(wrong.message,/your fault|you should have|wrong!/i);
    // Links in the examples can never lead anywhere.
    for(const [link] of m.text.matchAll(/\b[a-z-]+\.(com|net|org|info|example)\b/g)) assert.match(link,/\.example$/,m.id);
  }
});
test("password strength counts different pictures, and codes have six digits",()=>{
  assert.equal(K.strength([]).level,0); assert.equal(K.strength([1]).level,1); assert.equal(K.strength([1,1,2]).level,1); assert.equal(K.strength([1,2]).level,2); assert.equal(K.strength([1,2,3]).level,3);
  assert.equal(K.password([0,3,6]),"cactus-pancake-sock");
  for(const r of [0,.5,.999999]) assert.match(K.code(()=>r),/^\d{6}$/);
  assert.equal(K.askers.filter(a=>a.share).length,1);
});
test("each fix ends in fixed or ask for help within six steps",()=>{
  for(const p of F.problems){
    assert.ok(p.steps.length<=6,p.id);
    let at=0, last; for(let i=0;i<10;i++){ last=F.answer(p,at,false); if(last.end) break; at=last.step; }
    assert.equal(last.end,"help",p.id); assert.equal(F.answer(p,0,true).end,"fixed");
  }
});
test("shop totals, free shipping, budget and refunds add up",()=>{
  assert.deepEqual(O.total([]),{goods:0,shipping:0,total:0});
  assert.deepEqual(O.total(["lamp"]),{goods:1850,shipping:499,total:2349});
  assert.equal(O.total(["lamp","backpack"]).shipping,0);
  assert.ok(O.budget(["lamp"],4000).ok); assert.ok(!O.budget(["blanket","lamp"],4000).ok);
  assert.equal(O.refund(["lamp"],"lamp",true),2349); assert.equal(O.refund(["lamp"],"lamp",false),1850); assert.equal(O.refund(["lamp"],"mug",true),0);
});
test("subscriptions add up by month and year, and the reminder is the day before",()=>{
  const all=L.list.map(x=>x.id), t=L.totals(all); assert.equal(t.month,599+1599+499+199+1299); assert.equal(t.year,t.month*12);
  assert.equal(L.totals([]).month,0);
  assert.equal(L.remindOn(new Date(2026,11,28),7).toDateString(),new Date(2027,0,3).toDateString());
  assert.match(L.small.print,/\$12\.99/);
});
test("the bank balance is always the start plus every line, and a payment can't go below zero",()=>{
  let s=B.first(); const start=B.balance(s);
  assert.equal(start,B.START+s.lines.reduce((n,x)=>n+x.amount,0));
  assert.ok(!B.checkSend(s,start+1).ok); assert.ok(B.checkSend(s,start).warn); assert.ok(!B.checkSend(s,0).ok);
  assert.equal(B.send(s,"sam-r",start+1),s,"nothing is sent");
  s=B.send(s,"sam-r",1200); assert.equal(B.balance(s),start-1200);
  s=B.report(s); assert.equal(B.balance(s),start-1200+2999); assert.equal(B.report(s),s,"only once");
});
test("each AI example says how to check, and the helper chat is a complete script",()=>{
  for(const x of A.examples) assert.ok(x.check.length>20,x.id);
  assert.ok(E.validate(A.chat)); assert.equal(E.endings(A.chat).length,5);
});
test("private things are never fine for everyone",()=>{
  for(const id of C.privateThings){ const item=C.set.items.find(x=>x[0]===id); assert.ok(item,id); assert.ok(![item[3]].flat().includes(C.ALL),id); }
  let s=G.hold(G.start(C.set),"dog"); assert.equal(G.drop(s,"me").event,"try"); assert.equal(G.drop(s,"trust").event,"placed"); assert.equal(G.drop(s,"all").event,"placed");
});
