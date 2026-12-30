"use strict";
/** Search: the saved list matches the app, everyday words find the right place, and small slips still match. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const S=require("../src/search-index.js"), list=require("../src/search-list.js");
const entries=list.map(([type,id,title,words,scene])=>({type,id,title,words,scene})), prepared=S.prepare(entries);
/** The first things that search finds. */
const top=(text,n=5)=>S.find(prepared,text).slice(0,n).map(e=>e.type+":"+e.id);

test("the saved list matches the stories, places, recipes, jobs and courses",()=>{
  assert.equal(fs.readFileSync(path.join(__dirname,"../src/search-list.js"),"utf8"),require("../scripts/search-list.js").text(),"run node scripts/search-list.js after adding content");
  assert.equal(new Set(list.map(r=>r[0]+":"+r[1])).size,list.length);
});

test("everyday words lead to the right place",()=>{
  const wanted={bus:"hobby:transit",sick:"place:urgentcare",haircut:"place:salon",doctor:"steps:doctor",rent:"place:apartmentoffice",fire:"story:em-fire",movie:"place:theater",eggs:"recipe:eggs",
    pharmacy:"place:pharmacy",seizure:"course:seizure",cashier:"job:cashier",mail:"place:postoffice"};
  for(const [word,id] of Object.entries(wanted)){
    if(!entries.some(e=>e.type+":"+e.id===id)) continue;
    assert.ok(top(word,6).includes(id),word+" → "+top(word,6).join(", "));
  }
  for(const word of ["money","job","boss","friend","dating","scam","teeth","laundry","shopping","cook","dog","lost","bully","art","interview","work","phone","clean","lunch","911"]) assert.ok(top(word).length,word);
});

test("one slip in a word still matches, and nonsense doesn't",()=>{
  for(const [typed,id] of [["pharmcy","place:pharmacy"],["laundrey","steps:laundry"],["seizrue","course:seizure"],["resturant","place:restaurant"]]) assert.ok(top(typed).includes(id),typed+" → "+top(typed));
  assert.deepEqual(top("zzzz"),[]); assert.deepEqual(top("   "),[]);
  assert.ok(S.near("recipe","recpie")); assert.ok(!S.near("bus","bug"),"short words must match exactly");
});

test("every word has to fit, small words don't count and accents don't matter",()=>{
  assert.equal(top("how do i cook scrambled eggs")[0],"recipe:eggs");
  assert.equal(top("the café")[0].split(":")[0],"go");
  assert.ok(S.find(prepared,"call in sick")[0].title==="Call in sick");
});

test("everyday words point at words that exist in titles",()=>{
  const have=new Set(entries.flatMap(e=>S.plain(e.title+" "+e.words).split(" ")));
  const dead=Object.entries(S.also).filter(([,to])=>!to.some(w=>[...have].some(h=>h.startsWith(w)))).map(([w])=>w);
  assert.ok(dead.length<=6,"no match for: "+dead.join(", "));
});
