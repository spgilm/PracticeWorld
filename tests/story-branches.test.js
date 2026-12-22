"use strict";
/** Stories that can go more than one way (roadmap items 216–230): the engine, the map of a story and the authored branches. */
const test=require("node:test"), assert=require("node:assert/strict");
const E=require("../src/engine.js"), M=require("../src/story-map.js"), {auditGraph}=require("../scripts/scenario-audit.js");
const {placeKinds}=require("../src/job-community.js"), eventStories=Object.values(require("../src/town-event-stories.js")).flat(), texts=require("../src/phone-sims.js").texts;

const pick=(label,next,feedback,more)=>({label,next,feedback,...more});
const story=()=>({id:"walk",title:"A walk",setting:"park",cast:["Nia"],start:"a",nodes:{
  a:{text:"Ask Nia to walk with you?",choices:[
    pick("Ask her","b","“Yes!” says Nia.",{sets:"asked",or:[{next:"no",feedback:"“Not today,” says Nia."},{next:"b",feedback:"“In an hour,” says Nia.",sets:"later",mood:{Nia:"tired"}}]}),
    pick("Go alone","c","You put on your shoes.")]},
  b:{text:"You walk together.",time:"That afternoon",at:"street",with:["Nia"],when:[{has:"later",text:"An hour later, you walk together."}],choices:[pick("Go far","c","You see the lake."),pick("Go home","home","You turn back.")]},
  no:{text:"She said no. That’s okay.",end:true}, c:{text:"A good walk.",end:true}, home:{text:"A short walk.",end:true}}});

test("a choice can go more than one way, and each way has its own next step, words, facts and faces",()=>{
  const s=story(), start=E.begin(s), first=E.select(s,start,0), second=E.select(s,start,0,1), third=E.select(s,start,0,2);
  assert.deepEqual([first.node,second.node,third.node],["b","no","b"]);
  assert.deepEqual(first.history,[{label:"Ask her",feedback:"“Yes!” says Nia."}]);
  assert.deepEqual(third.history,[{label:"Ask her",feedback:"“In an hour,” says Nia.",way:2}]);
  assert.deepEqual([first.facts,second.facts,third.facts],[["asked"],undefined,["later"]]);
  assert.deepEqual(third.mood,{Nia:"tired"});
  assert.equal(E.look(s,third).text,"An hour later, you walk together.");
  for(const way of [3,-1,.5,"1"]) assert.throws(()=>E.select(s,start,0,way),/Invalid transition/);
  assert.deepEqual(E.endings(s).sort(),["c","home","no"]);
});

test("a step that no way leads to, a broken way and an empty list of ways are refused",()=>{
  for(const [change,error] of [[s=>{delete s.nodes.a.choices[0].or;},/Unknown fact|Unreachable/],[s=>{s.nodes.a.choices[0].or[0].next="gone";},/Invalid choice/],[s=>{s.nodes.a.choices[0].or=[];},/Invalid choice/],
    [s=>{s.nodes.a.choices[0].or[0].next="a";},/Cycle/],[s=>{s.nodes.b.time=" ";},/Invalid node/],[s=>{s.nodes.b.with=[];},/Invalid node/]]){
    const s=story(); change(s); assert.throws(()=>E.validate(s),error);
  }
});

test("the first time goes as written, then the same choice shows something new while there is something new",()=>{
  const s=story(), start=E.begin(s);
  assert.equal(E.wayFor(s,start,0),0);
  assert.equal(E.wayFor(s,start,1,["c"],[0]),0,"a choice with one response");
  assert.equal(E.wayFor(s,start,0,["c","home"]),1,"the only ending left is the one where she says no");
  assert.equal(E.wayFor(s,start,0,[],[0]),1);
  assert.equal(E.wayFor(s,start,0,[],[0,1]),2);
  assert.equal(E.wayFor(s,start,0,["c","home","no"],[0,1,2]),0,"round again when all is found");
  assert.equal(E.wayFor(s,start,0,["c","home","no"]),0);
  // “Try a different way” also points at a choice that can go another way.
  const path=[start,E.select(s,start,0)]; path.push(E.select(s,path[1],0));
  assert.equal(E.otherWay(s,path,["c","home"]),0);
  assert.equal(E.otherWay(s,path,["c","home","no"]),-1);
});

test("the audit walks every way and names one that can't happen",()=>{
  const s=story(), report=auditGraph(s);
  assert.equal(report.edgeCount,6); assert.deepEqual(report.missing,{nodes:[],edges:[],variants:[],responses:[]});
  assert.deepEqual(report.endings,["c","home","no"]);
});

test("the map has a row for each step, never points up, and marks where you went and what you found",()=>{
  for(const s of [story(),...eventStories]){
    const path=[E.begin(s)]; while(!E.look(s,path.at(-1)).end) path.push(E.select(s,path.at(-1),E.look(s,path.at(-1)).choices[0].index));
    const other=E.endings(s).find(id=>id!==path.at(-1).node), map=M.layout(s,path,[path.at(-1).node,other]), dot=Object.fromEntries(map.dots.map(d=>[d.id,d]));
    assert.equal(map.dots.length,Object.keys(s.nodes).length,s.id);
    for(const l of map.lines) assert.ok(dot[l.to].row>dot[l.from].row,s.id+" "+l.from+" to "+l.to);
    assert.equal(map.lines.filter(l=>l.taken).length,path.length-1,s.id);
    assert.equal(dot[path.at(-1).node].state,"here"); assert.equal(dot[other].state,"found"); assert.equal(dot[s.start].state,"taken");
    assert.equal(new Set(map.dots.map(d=>d.row+" "+d.x)).size,map.dots.length,s.id+" has two dots in one place");
    for(const d of map.dots) assert.ok(d.x>=0&&d.x<=map.width-1&&d.row<map.rows,s.id);
    assert.ok(map.width<=8,s.id+" is "+map.width+" wide, too small to see on a phone");
  }
});

test("each town event story has three or more steps and endings, a choice that can go another way, and no dead branch",()=>{
  assert.equal(eventStories.length,32);
  let later=0, remembers=0;
  for(const s of eventStories){
    const report=auditGraph(s), nodes=Object.values(s.nodes), known=new Set([...s.cast,...nodes.flatMap(n=>n.with||[])]);
    assert.ok(report.steps.max>=3,s.id); assert.ok(report.endings.length>=3,s.id);
    for(const list of Object.values(report.missing)) assert.deepEqual(list,[],s.id);
    assert.ok(nodes.some(n=>n.choices?.some(c=>c.or)),s.id+" always goes the same way");
    for(const n of nodes){
      if(n.at) assert.ok([...placeKinds,"bowling"].includes(n.at),s.id+" "+n.at);
      for(const c of n.choices||[]) for(const r of E.responses(c)) for(const who of Object.keys(r.mood||{})) assert.ok(known.has(who),s.id+" "+who);
      assert.ok((n.choices||[]).length<=4,s.id);
    }
    later+=nodes.some(n=>n.time); remembers+=nodes.some(n=>n.when);
  }
  assert.ok(later>=28,later+" stories go on to a later time"); assert.ok(remembers>=14,remembers+" stories remember a choice");
});

test("the text threads with a friend and a supervisor go on for several turns and can go another way",()=>{
  for(const id of ["text-friend","text-supervisor"]){
    const s=texts.find(t=>t.id===id), report=auditGraph(s);
    assert.ok(report.steps.max>=3&&report.endings.length>=5,id); assert.deepEqual(report.missing.edges,[]);
    assert.ok(Object.values(s.nodes).some(n=>n.choices?.some(c=>c.or)),id);
  }
});
