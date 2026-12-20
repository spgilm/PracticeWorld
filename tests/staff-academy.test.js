"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const engine=require("../src/engine.js");
const {sources,states,courses}=require("../src/staff-academy.js");

test("staff academy courses are complete and point to known sources",()=>{
  assert.ok(courses.length>=10);
  assert.equal(new Set(courses.map(c=>c.id)).size,courses.length);
  for(const c of courses){
    assert.ok(c.points.length>=3 && c.summary && c.cast.length,c.id);
    assert.ok(c.check.length>=3,c.id);
    for(const [prompt,options,correct,why] of c.check){
      assert.ok(prompt && why && options.length>=2 && Object.hasOwn(options,correct),c.id+": "+prompt);
      assert.equal(new Set(options).size,options.length);
    }
    for(const key of c.refs) assert.ok(sources[key],c.id+" "+key);
    if(c.rule) for(const state of Object.values(states)) assert.ok(state.rules[c.rule]?.length && state.sources[c.rule].every(k=>sources[k]),c.id);
  }
  for(const [title,href] of Object.values(sources)) assert.ok(title && /^https:\/\//.test(href));
});

for(const c of courses) test(c.title+" practice reaches several outcomes",()=>{
  const outcomes=new Set();
  (function visit(state){
    const node=c.scenario.nodes[state.node];
    if(node.end){ outcomes.add(state.node); assert.ok(state.history.length>=2); return; }
    node.choices.forEach((_,i)=>visit(engine.select(c.scenario,state,i)));
  })(engine.begin(c.scenario));
  assert.ok(outcomes.size>=3);
});

test("Massachusetts reporting rules name the right agencies, numbers and deadline",()=>{
  const abuse=states.MA.rules.abuse.join(" ");
  for(const fact of ["CPPD","formerly DPPC","1-800-426-9009","1-800-922-2275","1-800-792-5200","1-800-462-5540","within 48 hours","911"])
    assert.ok(abuse.includes(fact),fact);
  assert.match(states.MA.rules.medication.join(" "),/MAP certified/);
});

test("New England and New York rules name the right agencies and numbers",()=>{
  const facts={
    RI:["401-462-2629","24 hours","401-462-0555","1-800-742-4453","911"],
    CT:["1-844-878-8923","voicemail","1-800-842-2288","1-888-385-4225","Form 255","46a-11b"],
    NH:["1-800-949-0470","603-271-7014","1-800-894-5533","immediately","911"],
    NY:["1-855-373-2122","immediately","711","1-800-635-1522","911"]
  };
  for(const [key,list] of Object.entries(facts)){
    const text=states[key].rules.abuse.join(" ");
    for(const fact of list) assert.ok(text.includes(fact),key+" "+fact);
    for(const rule of ["abuse","incidents","medication"]) assert.ok(states[key].rules[rule].length && states[key].sources[rule].length,key+" "+rule);
  }
  assert.match(states.CT.rules.medication.join(" "),/every two years/);
  assert.match(states.NH.rules.medication.join(" "),/8 hours/);
});

test("every state rule set was checked in the last 12 months",()=>{
  const now=Date.now(), year=365*24*60*60*1000;
  for(const [key,state] of Object.entries(states)){
    assert.match(state.checked||"",/^\d{4}-\d{2}-\d{2}$/,key+" needs a checked date");
    const age=now-Date.parse(state.checked+"T00:00:00Z");
    assert.ok(age<year,key+" rules were last checked "+state.checked+". Re-check the sources and update the date.");
  }
});
