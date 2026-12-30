"use strict";
/** Typing with switches (roadmap item 191). */
const test=require("node:test"), assert=require("node:assert/strict");
const K=require("../src/switch-keyboard.js");
test("keys: every letter, number and mark once, and the most used letters are the fewest steps away",()=>{
  const all=K.ROWS.flat(); assert.equal(new Set(all).size,all.length); for(const c of "abcdefghijklmnopqrstuvwxyz0123456789.,?’") assert.ok(all.includes(c),c); assert.ok(K.ROWS.every((r,i)=>r.length===(i?6:5)),"Space is as wide as two keys");
  /** How many steps a switch user needs for these letters. */
  const mean=s=>[...s].reduce((n,c)=>n+K.reach(c),0)/s.length; assert.ok(mean("etaoinsr")<mean("dlucmhfg")&&mean("dlucmhfg")<mean("kjxqzvbp"));
});
test("typing: capitals at the start of a sentence, a big I, marks close up, and words are deleted whole",()=>{
  let t=""; for(const k of ["i","space","a","m","space"]) t=K.type(t,k); assert.equal(t,"I am "); t=K.accept(t+"ti","tired"); assert.equal(t,"I am tired "); t=K.type(t,"."); assert.equal(t,"I am tired. "); assert.equal(K.type(t,"g"),"I am tired. G"); assert.equal(K.type("I am tired","word"),"I am "); assert.equal(K.type("Hi","delete"),"H"); assert.equal(K.type("my name is ","s",true),"my name is S"); assert.equal(K.type("a ","space"),"a ");
});
test("guesses: at most four, no repeats, own words before common ones, and they fit what was typed",()=>{
  for(const text of ["","I ","I w","I want to ","th","Zz","my n","I am tired. "]){ const g=K.guesses(text); assert.ok(g.length<=4); assert.equal(new Set(g.map(w=>w.toLowerCase())).size,g.length); const now=K.part(text).toLowerCase(); assert.ok(g.every(w=>w.toLowerCase().startsWith(now)),text+" → "+g); }
  assert.ok(K.guesses("I ").includes("want")); assert.equal(K.guesses("I see q",["quokka"])[0],"quokka"); assert.equal(K.guesses("")[0],"I"); assert.deepEqual(K.wordsFrom(["Can I see the menu?","the menu","a"]),["Can","see","the","menu"]);
});
test("ten everyday sentences take far fewer presses than letter by letter",()=>{
  const list=["I want to go home.","I need help please.","Can you help me?","I like my job.","My name is Sam.","I feel tired today.","What time is lunch?","Thank you for the coffee.","I am going to the store.","See you tomorrow."], sum=list.reduce((n,s)=>n+K.presses(s),0), plain=list.reduce((n,s)=>n+2*s.length,0);
  assert.ok(Number.isFinite(sum)); assert.ok(sum/list.length<=24,"average "+sum/list.length); assert.ok(sum<plain*.65,sum+" of "+plain);
});
