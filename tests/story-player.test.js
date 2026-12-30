"use strict";
/** Stories that remember, help levels, own words and practice that comes back (roadmap items 111–114 and 119). */
const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("../src/engine.js"), {stories,placeKinds}=require("../src/job-community.js"), deep=require("../src/story-deep.js");
const levels=require("../src/story-levels.js"), say=require("../src/say-it.js"), back=require("../src/come-back.js"), suggest=require("../src/suggest.js");
/** A story by its name. */
const story=id=>stories.find(s=>s.id===id);

test("twelve stories remember what happened, reach every ending and never leave fewer than two choices",()=>{
  assert.equal(Object.keys(deep.stories).length,12);
  for(const id of Object.keys(deep.stories)){
    const s=story(id); assert.ok(s?.deep,id);
    const ends=Object.keys(s.nodes).filter(k=>s.nodes[k].end);
    assert.deepEqual(E.endings(s).sort(),ends.sort(),id);
    assert.ok(ends.length>=3,id);
    assert.ok(Object.values(s.nodes).some(n=>n.when),id+" has a line that depends on the past");
    const seen=new Set();
    (function walk(state){
      const key=state.node+(state.facts||[]).join(); if(seen.has(key)) return; seen.add(key);
      const view=E.look(s,state); if(view.end) return;
      assert.ok(view.choices.length>=2&&view.choices.length<=4,id+" "+state.node);
      for(const c of view.choices) walk(E.select(s,state,c.index));
    })(E.begin(s));
    for(const n of Object.values(s.nodes)) for(const c of n.choices||[]) for(const who of Object.keys(c.mood||{})) assert.ok(s.cast.includes(who),id+" "+who);
  }
});

test("a fact changes a later line and which choices are offered",()=>{
  const s=story("skill-customer");
  /** Goes through the story with these answers. */
  const walk=labels=>labels.reduce((state,label)=>E.select(s,state,E.look(s,state).choices.find(c=>c.label===label).index),E.begin(s));
  const plain=walk(["Say “Aisle 4” and point","Walk with her to aisle 4","Tell her and offer another kind","Say “Have a nice party!” and go back to work"]);
  const extra=walk(["Say “Aisle 4” and point","Walk with her to aisle 4","Ask a coworker if there is more in the back","Say “Have a nice party!” and go back to work"]);
  assert.equal(plain.node,extra.node);
  assert.notEqual(E.look(s,plain).text,E.look(s,extra).text);
  const day=story("skill-first-day"), after={id:day.id,node:"after",history:[]};
  assert.equal(E.look(day,after).choices.length,2);
  assert.equal(E.look(day,{...after,facts:["lee"]}).choices.length,3);
  assert.throws(()=>E.select(day,after,2),/Invalid transition/);
});

test("a condition on something that never happens is refused",()=>{
  const bad={id:"x",start:"a",nodes:{a:{text:"A",choices:[{label:"1",feedback:"f",next:"b"},{label:"2",feedback:"f",next:"b"}]},b:{text:"B",end:true,when:[{has:"never",text:"C"}]}}};
  assert.throws(()=>E.validate(bad),/Unknown fact/);
});

test("another way points at the latest choice that leads somewhere new",()=>{
  const s=story("skill-co-feedback"), path=[E.begin(s)];
  while(!E.look(s,path.at(-1)).end) path.push(E.select(s,path.at(-1),E.look(s,path.at(-1)).choices[0].index));
  assert.equal(E.otherWay(s,path,["told"]),path.length-2);
  assert.equal(E.otherWay(s,path,E.endings(s)),-1);
});

test("choices are mixed evenly and the same way each time",()=>{
  const list=["a","b","c"]; const first={a:0,b:0,c:0};
  for(let i=0;i<3000;i++){ const m=levels.mix(list,"s"+i); first[m[0]]++; assert.equal(new Set(m).size,3); }
  for(const n of Object.values(first)) assert.ok(n>850&&n<1150,JSON.stringify(first));
  assert.deepEqual(levels.mix(list,"x"),levels.mix(list,"x"));
  assert.deepEqual(list,["a","b","c"]);
});

test("every place has a surprise that fits, and each one has three answers that work",()=>{
  for(const s of levels.surprises){ assert.equal(s.choices.length,3,s.id); for(const p of s.places) assert.ok(placeKinds.includes(p),p); }
  for(const s of stories) for(let turn=0;turn<4;turn++) assert.ok(levels.surprise(s,turn).text,s.id);
});

test("own words reach the choice someone means",()=>{
  const cases={
    "skill-first-day":[["go say hi to walt","Find Walt and say hello"],["find my boss walt","Find Walt and say hello"],["I'd stock shelves","Start stocking a shelf on my own"],["stock a shelf by myself","Start stocking a shelf on my own"]],
    "skill-bus-late":[["look at the app","Check the bus app or sign for updates"],["check for updates on my phone app","Check the bus app or sign for updates"],["go home","Walk away and go home"],["I would just leave and go home","Walk away and go home"]],
    "skill-coworker":[["please stop","Calmly ask Casey to stop"],["ask him to stop","Calmly ask Casey to stop"],["scream at casey","Yell at Casey"],["leave for a bit","Walk away for now"]],
    "skill-apt-repair":[["fill in the form request","Fill out a repair request"],["tell ray when I see him in the hallway","Tell Ray in the hallway"]],
    "skill-vol-pantry":[["check the dates","Check dates and sort by type"],["put it all on a shelf","Put everything on one shelf"]],
    "skill-doctor":[["my stomach hurts","Say my stomach has hurt for three days"],["show my note","Show the note I made at home"],["I'm fine","Say I’m fine"]],
    "skill-rest-wrong":[["tell sam","Tell Sam kindly"],["yell","Get angry"]],
    "skill-new-friend":[["invite lee for coffee","Invite Lee to get coffee after class"],["phone lee tonight","Call Lee ten times tonight"]],
    "skill-food-rush":[["breathe and do one at a time","Take a slow breath and do one order at a time"],["three at once","Try to do three orders at once"]]
  };
  for(const [id,list] of Object.entries(cases)){
    const s=story(id), choices=E.look(s,E.begin(s)).choices;
    for(const [said,want] of list){ const hit=say.match(choices,said); assert.ok(hit,id+": “"+said+"” was not understood"); assert.equal(choices[hit.at].label,want,id+": “"+said+"”"); }
    for(const odd of ["","   ","purple elephants","the of and","asdf"]) assert.equal(say.match(choices,odd),null,odd);
  }
});

test("each choice's own words always find it, in every story",()=>{
  let asked=0, unclear=0;
  for(const s of stories) for(const n of Object.values(s.nodes)) if(n.choices) n.choices.forEach((c,i)=>{ asked++; const hit=say.match(n.choices,c.label); if(!hit) unclear++; else assert.equal(hit.at,i,s.id+": "+c.label); });
  assert.ok(unclear/asked<.05,unclear+" of "+asked+" were unclear");
});

test("practice comes back after about 2, 7 and 21 days with another story about the same thing",()=>{
  const list=[{id:"a",title:"A",group:"g"},{id:"b",title:"B",group:"g"},{id:"z",title:"Z",group:"h"}], did=(date,id)=>({type:"story-ended",date,id});
  const one=[did("2026-12-01","a")];
  assert.equal(back.due(one,list,"2026-12-02"),null);
  assert.deepEqual(back.due(one,list,"2026-12-03"),{id:"b",title:"B",of:"A"});
  const two=[...one,did("2026-12-03","b")];
  assert.equal(back.due(two,list,"2026-12-09"),null);
  assert.equal(back.due(two,list,"2026-12-10").id,"a");
  const four=[...two,did("2026-12-10","a"),did("2027-01-02","a")];
  assert.equal(back.due(four,list,"2027-06-01"),null,"after three times it stops asking");
  assert.equal(back.days("2026-12-30","2027-01-02"),3);
  assert.equal(back.due([{type:"game-tried",date:"2026-01-01",id:"a"}],list,"2026-12-01"),null);
});

test("what comes back is offered first, and Something else still moves on",()=>{
  const c=[{id:"x",label:"X"},{id:"again:b",label:"B",due:true}];
  assert.equal(suggest.pick(c,"2026-12-22").id,"again:b");
  assert.equal(suggest.pick(c,"2026-12-22",{dismissed:["again:b"]}).id,"x");
});
test("an unclear answer offers one or two close choices, and a clear or strange one offers none",()=>{
  const choices=stories.find(s=>s.id==="skill-roommate").nodes.start.choices, near=text=>say.maybe(choices,text).map(at=>choices[at].label);
  assert.deepEqual(near("write a note about the dishes"),["Leave a mean note","Ask Sam to talk about a dish plan"]); assert.equal(say.match(choices,"write a note about the dishes"),null);
  for(const text of ["wash them","purple elephants","",null]) assert.deepEqual(near(text),[],String(text));
  for(const s of stories) for(const n of Object.values(s.nodes)) if(n.choices) assert.ok(say.maybe(n.choices,n.choices.map(c=>c.label).join(" ")).length<=2);
});
