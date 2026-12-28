"use strict";
/** The staff academy: complete courses, known sources and each state's reporting rules. */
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

test("each state's reporting rules name the right agencies and numbers",()=>{
  const facts={
    RI:["401-462-2629","24 hours","401-462-0555","1-800-742-4453","911"],
    CT:["1-844-878-8923","voicemail","1-800-842-2288","1-888-385-4225","Form 255","46a-11b"],
    NH:["1-800-949-0470","603-271-7014","1-800-894-5533","immediately","911"],
    NY:["1-855-373-2122","immediately","711","1-800-635-1522","911"],
    ME:["1-800-624-8404","immediately","1-800-452-1999","every 4 years","911"],
    VT:["1-800-564-1612","two business days","1-800-649-5285","911"],
    NJ:["1-800-832-9173","press 1","1-855-835-5277","1-877-652-2873","911"],
    PA:["1-800-490-8505","48 hours","717-265-7887","1-800-932-0313","911"],
    DE:["1-888-277-4302","24 hours","48 hours","1-800-292-9582","911"],
    MD:["1-800-917-7383","in writing","911"],
    DC:["202-541-3950","202-671-7233","911"],
    VA:["1-888-832-3858","1-800-552-7096","CHRIS","within 24 hours","911"],
    WV:["1-800-352-6513","24 hours","48 hours","State Police","911"],
    NC:["108A-102","7B-301","county department of social services","within 24 hours","911"],
    SC:["1-866-200-6066","SLED","1-888-227-3487","911"],
    GA:["1-866-552-4464","press 3","1-855-422-4453","911"],
    FL:["1-800-962-2873","immediately","911"],
    AL:["1-800-458-7214","county DHR","911"],
    MS:["1-844-437-6282","within 8 hours","within 24 hours","1-800-222-8000","911"],
    TN:["1-888-633-1313","4 hours","1-888-277-8366","1-877-237-0004","911"],
    KY:["1-877-597-2331","911"],
    AR:["1-800-482-8049","1-800-482-5964","911"],
    LA:["1-800-898-4910","1-833-577-6532","1-855-452-5437","24 hours","911"],
    TX:["1-800-647-7418","1 hour","1-800-458-9858","1-800-252-5400","911"],
    OK:["1-800-522-3511","immediately","911"],
    OH:["county board","1-855-644-6277","under 21","911"],
    MI:["1-855-444-3911","immediately","72 hours","911"],
    IN:["1-800-992-6978","1-800-800-5556","911"],
    IL:["1-800-368-1463","4 hours","1-866-800-1409","1-800-252-2873","911"],
    WI:["county","tribe","911"],
    MN:["1-844-880-1574","immediately","911"],
    IA:["1-800-362-2178","235B.3","911"],
    MO:["1-800-392-0210","1-800-392-3738","immediately","911"],
    ND:["1-855-462-5465","1-833-958-3500","protection and advocacy","911"],
    SD:["1-833-663-9673","1-877-244-0864","911"],
    NE:["1-800-652-1999","911"],
    KS:["1-800-922-5330","immediately","911"],
    MT:["1-844-277-9300","1-866-820-5437","911"],
    WY:["1-800-457-3659","law enforcement","911"],
    CO:["county","1-844-264-5437","911"],
    UT:["1-800-371-7897","1-855-323-3237","911"],
    ID:["aging.idaho.gov/apsreport","1-855-552-5437","911"],
    NM:["1-800-445-6242","immediately","1-866-654-3219","911"],
    AZ:["1-877-767-2385","1-888-767-2445","immediately","911"],
    NV:["702-486-6930","1-888-729-0571","911"],
    CA:["1-833-401-0832","zip code","county","911"],
    OR:["1-855-503-7233","immediately","911"],
    WA:["1-866-363-4276","immediately","911"],
    AK:["907-269-3666","1-800-478-4444","911"],
    HI:["808-832-5115","808-832-5300","1-888-380-3088","911"]
  };
  for(const [key,list] of Object.entries(facts)){
    const text=states[key].rules.abuse.join(" ");
    for(const fact of list) assert.ok(text.includes(fact),key+" "+fact);
    for(const rule of ["abuse","incidents","medication"]) assert.ok(states[key].rules[rule].length && states[key].sources[rule].length,key+" "+rule);
  }
  assert.match(states.CT.rules.medication.join(" "),/every two years/);
  assert.match(states.NH.rules.medication.join(" "),/8 hours/);
  // Every state after Massachusetts has its phone numbers and deadlines spelled out above.
  assert.deepEqual(Object.keys(states).filter(k=>k!=="MA"&&!facts[k]),[]);
});

test("every state rule set was checked in the last 12 months",()=>{
  const now=Date.now(), year=365*24*60*60*1000;
  for(const [key,state] of Object.entries(states)){
    assert.match(state.checked||"",/^\d{4}-\d{2}-\d{2}$/,key+" needs a checked date");
    const age=now-Date.parse(state.checked+"T00:00:00Z");
    assert.ok(age<year,key+" rules were last checked "+state.checked+". Re-check the sources and update the date.");
  }
});

test("the state index matches the state files, and every state passes the rule checks",()=>{
  const fs=require("node:fs"),path=require("node:path");
  const index=require("../src/states/index.js");
  const dir=path.join(__dirname,"../src/states");
  const files=fs.readdirSync(dir).filter(f=>/^[A-Z]{2}\.js$/.test(f)).map(f=>f.slice(0,2)).sort();
  assert.deepEqual(index.list.map(s=>s.code).sort(),files);
  for(const s of index.list){
    assert.ok(fs.existsSync(path.join(dir,s.code+"-lang.js")),s.code+" needs a -lang file");
    assert.ok(index.regions.includes(s.region),s.code);
    assert.equal(states[s.code].name,s.name); assert.equal(states[s.code].checked,s.checked);
    for(const rule of ["abuse","incidents","medication"]){
      assert.ok(states[s.code].rules[rule].length,s.code+" "+rule);
      for(const key of states[s.code].sources[rule]) assert.ok(states[s.code].refs[key]&&sources[key],s.code+" "+key);
    }
    for(const [,href] of Object.values(states[s.code].refs)) assert.match(href,/^https:\/\//);
  }
  // All 50 states and DC, in the four Census regions.
  assert.equal(index.TOTAL,51); assert.equal(index.list.length,index.TOTAL);
  assert.deepEqual(index.grouped().map(([region,states])=>[region,states.length]),[["Northeast",9],["Midwest",12],["South",17],["West",13]]);
  assert.deepEqual(index.grouped("york").map(([r,l])=>[r,l.map(s=>s.code)]),[["Northeast",["NY"]]]);
});

test("course packs 3a and 3b cite sources and rotate the three answers",()=>{
  for(const id of ["aging","autism","sensory","decisions","alternatives","inclusion","transport","infection","evv","grief"]){
    const c=courses.find(item=>item.id===id);
    assert.ok(c?.refs.length,id);
    assert.deepEqual(c.check.map(row=>row[2]).sort(),[0,1,2],id);
    assert.ok(c.check.every(row=>row[1].length===3),id);
  }
});

test("fire safety keeps a known toast alarm distinct from unexplained smoke, including in the scored check",()=>{
  const fire=courses.find(c=>c.id==="fire-safety"), points=fire.points.join(" ");
  assert.match(points,/no fire.*hush button.*Leave the battery in.*If unsure, get out now/);
  const [,choices,correct,why]=fire.check.find(([prompt])=>prompt.includes("You don’t know why"));
  assert.match(choices[correct],/Get out now.*911 from outside/);
  assert.match(why,/stay outside/);
  const [,night,answer]=fire.check.find(([prompt])=>prompt.includes("hearing aids"));
  assert.match(night[answer],/shakes the bed/);
  assert.ok(fire.refs.includes("usfaEscape"));
});

test("every ending gets Harjit a working alarm following its instructions",()=>{
  const {nodes}=courses.find(c=>c.id==="fire-safety").scenario;
  assert.match(nodes.told.text,/battery alarm/);
  for(const id of ["moved","hush","repair"]){
    assert.ok(nodes[id].end);
    assert.match(nodes[id].text,/instructions/);
    assert.match(nodes[id].text,/test/);
  }
  assert.match(nodes.hush.text,/both ways out/);
  assert.match(nodes.moved.text,/every month/);
});
