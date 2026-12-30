"use strict";
/** Stories that can go more than one way (roadmap items 216–230): the engine, the map of a story and the authored branches. */
const test=require("node:test"), assert=require("node:assert/strict");
const E=require("../src/engine.js"), M=require("../src/story-map.js"), {auditGraph}=require("../scripts/scenario-audit.js");
const {placeKinds,stories}=require("../src/job-community.js"), paths=require("../src/story-paths.js"), sets=["life","places","work","jobs","care","more"].map(name=>require("../src/story-paths-"+name+".js"));
const eventStories=Object.values(require("../src/town-event-stories.js")).flat(), texts=require("../src/phone-sims.js").texts;

/** One answer of a small story. */
const pick=(label,next,feedback,more)=>({label,next,feedback,...more});
/** A small story to test with. */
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
  assert.equal(eventStories.length,36);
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

test("one act can end with Andre, and asking about the sale book never buys it (756, 758)",()=>{
  const late=eventStories.find(s=>s.id==="ev-talent-late"), books=eventStories.find(s=>s.id==="ev-books-swap");
  /** Follow the words on a choice through the same story engine as the player. */
  function press(s,state,label){
    const index=s.nodes[state.node].choices.findIndex(c=>c.label===label);
    assert.notEqual(index,-1,label);
    return E.select(s,state,index);
  }
  const door=press(late,E.begin(late),"Go home, because I missed it"), seat=press(late,door,"Stay for one act");
  const bye=press(late,seat,"Wave goodbye after Andre’s act");
  assert.equal(late.nodes[bye.node].end,true);
  assert.match(late.nodes[bye.node].text,/one act.*two acts still to go/);
  const talk=press(late,seat,"Say “I missed that one. I liked Andre!”");
  assert.match(late.nodes[talk.node].text,/Two more acts/);
  assert.equal(press(late,talk,"Leave now, between two acts").node,bye.node);
  assert.equal(press(late,talk,"Stay for one more act, then leave").node,"left");
  assert.equal(press(late,talk,"Stay to the end").node,"stayed");

  const no=E.select(books,E.begin(books),0,1);
  assert.equal(no.node,"no");
  const table=press(books,no,"Ask Omar for a train book");
  assert.match(books.nodes[table.node].text,/costs [$]1/);
  assert.equal(press(books,table,"Put it back").node,"kept");
  assert.equal(press(books,table,"Buy it for $1").node,"found");
});

test("the text threads with a friend and a supervisor go on for several turns and can go another way",()=>{
  for(const id of ["text-friend","text-supervisor"]){
    const s=texts.find(t=>t.id===id), report=auditGraph(s);
    assert.ok(report.steps.max>=3&&report.endings.length>=5,id); assert.deepEqual(report.missing.edges,[]);
    assert.ok(Object.values(s.nodes).some(n=>n.choices?.some(c=>c.or)),id);
  }
});

test("every work and community story was given more ways to go, and each change belongs to one set",()=>{
  const ids=sets.flatMap(set=>Object.keys(set));
  assert.equal(new Set(ids).size,ids.length); assert.ok(ids.length>=234,ids.length+" of "+stories.length+" stories");
  const names=new Set([...stories,...eventStories].flatMap(s=>s.cast));
  let other=0;
  for(const s of stories){
    const report=auditGraph(s), nodes=Object.values(s.nodes);
    for(const list of Object.values(report.missing)) assert.deepEqual(list,[],s.id);
    for(const n of nodes){
      if(n.at) assert.ok([...placeKinds,"bowling"].includes(n.at),s.id+" "+n.at);
      for(const who of n.with||[]) assert.ok(names.has(who),s.id+" "+who);
      if(n.end) continue;
      assert.ok(n.choices.length<=4,s.id); assert.equal(new Set(n.choices.map(c=>c.label)).size,n.choices.length,s.id);
    }
    if(!ids.includes(s.id)) continue;
    assert.ok(s.branched,s.id); assert.ok(report.steps.max>=3,s.id+" is "+report.steps.max+" steps"); assert.ok(report.endings.length>=3,s.id+" has "+report.endings.length+" endings");
    // Loss has no surprises. Everything else can go another way.
    if(s.group==="loss") assert.ok(nodes.every(n=>(n.choices||[]).every(c=>!c.or)),s.id);
    else assert.ok(nodes.some(n=>n.choices?.some(c=>c.or)),s.id+" always goes the same way");
    other+=nodes.flatMap(n=>n.choices||[]).filter(c=>c.or).length;
  }
  assert.ok(other>=240,other+" choices can go another way");
});

test("a change names a story and a step that exist, and leaves the first story as it was",()=>{
  /** A story without anything to check. */
  const plain=()=>({id:"s",nodes:{a:{text:"A",choices:[pick("1","b","f"),pick("2","b","f")]},b:{text:"B",end:true}}}), first=plain(), before=JSON.stringify(first.nodes), kept=first.nodes;
  paths.apply([first],{s:{"a.0":[{next:"c",feedback:"g"}],"a.1":{sets:"x"},"a+":pick("3","b","f"),"b~":{time:"Later"},c:{text:"C",end:true}}});
  assert.equal(JSON.stringify(kept),before);
  assert.deepEqual(first.nodes.a.choices.map(c=>[c.label,c.or?.length,c.sets]),[["1",1,undefined],["2",undefined,"x"],["3",undefined,undefined]]);
  assert.equal(first.nodes.b.time,"Later");
  paths.apply([first],{s:{c:null}}); assert.ok(!("c" in first.nodes));
  assert.throws(()=>paths.apply([plain()],{other:{}}),/No story/);
  for(const key of ["z+","a.7","z~"]) assert.throws(()=>paths.apply([plain()],{s:{[key]:{}}}),/No such step/);
});

test("a choice in one chapter opens or closes a choice in a later one",()=>{
  const {arcs,flagsFrom,arcOf}=require("../src/chapters.js"), job=arcOf("first-job").chapters, labels=(ch,facts)=>E.look(ch,E.begin(ch,facts)).choices.map(c=>c.label);
  assert.ok(!labels(job[2],[]).some(l=>/owes me one/.test(l))); assert.ok(labels(job[2],["helpedAlex"]).some(l=>/owes me one/.test(l)));
  assert.ok(labels(job[4],[]).some(l=>/sorry about the price tags/.test(l))); assert.ok(!labels(job[4],["owned"]).some(l=>/sorry about the price tags/.test(l)));
  // Only what the chapter reads comes along, and a false flag takes a fact back.
  assert.deepEqual(E.begin(job[2],["helpedAlex","nothing"]).facts,["helpedAlex"]);
  const undo={id:"u",start:"a",carries:["x"],nodes:{a:{text:"A",choices:[pick("no","b","f",{sets:{x:false,y:true}}),pick("stay","b","f")]},b:{text:"B",end:true,when:[{has:"x",text:"X"},{has:"y",text:"Y"}]}}};
  assert.equal(E.look(undo,E.select(undo,E.begin(undo,["x"]),0)).text,"Y"); assert.equal(E.look(undo,E.select(undo,E.begin(undo,["x"]),1)).text,"X");
  // The flags of the way it went are the ones that are kept.
  const first=job[0], went=E.select(first,E.begin(first),0,1), met=E.select(first,went,1);
  assert.deepEqual(flagsFrom(first,met.history),{metAlex:true});
  let carried=0;
  for(const arc of arcs){
    const before=new Set(["visitCard","hospitalCard"]);
    for(const ch of arc.chapters){
      const report=auditGraph(ch); for(const list of Object.values(report.missing)) assert.deepEqual(list,[],ch.id);
      assert.ok(report.steps.max>=3,ch.id); assert.ok(Object.values(ch.nodes).some(n=>n.choices?.some(c=>c.or)),ch.id+" always goes the same way");
      for(const fact of ch.carries||[]){ carried++; assert.ok(before.has(fact),ch.id+" reads "+fact+", which no earlier chapter sets"); }
      for(const n of Object.values(ch.nodes)) for(const c of n.choices||[]) for(const r of E.responses(c)) for(const [name,on] of Object.entries(r.sets||{})) if(on) before.add(name);
    }
  }
  assert.ok(carried>=20,carried+" choices carry into a later chapter");
});

test("the follow-up button is only on stories whose follow-up was written for them",()=>{
  const code=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-story-player.js"),"utf8"), list=/ownFollowups = new Set\(\s*(\[[^\]]*\])/.exec(code)[1];
  assert.deepEqual(JSON.parse(list).map(id=>"skill-"+id).sort(),[...require("../src/scenario-depth.js").pilotIds].sort());
});

test("every pretend call, text, post and conversation can go another way, with a cue and a speaker on each step",()=>{
  const sims=require("../src/phone-sims.js").all(), talks=require("../src/convo.js").list;
  for(const s of [...sims,...talks]){
    const report=auditGraph(s); for(const list of Object.values(report.missing)) assert.deepEqual(list,[],s.id);
    assert.ok(Object.values(s.nodes).some(n=>n.choices?.some(c=>c.or)),s.id+" always goes the same way");
    for(const n of Object.values(s.nodes)){ assert.ok(n.cue,s.id); assert.ok(n.speaker==="Narrator"||s.cast.includes(n.speaker),s.id+" "+n.speaker); }
  }
});

test("a saved place keeps only the choices, opens at the same step, and is let go when it is old or the story has changed",()=>{
  const P=require("../src/story-places.js"), day=86400000, s=story(), start=E.begin(s), path=[start,E.select(s,start,0,2)], all=P.save({},s,path,100*day);
  assert.deepEqual(all.walk,{picks:[[0,2]],at:"b",facts:[],day:100});
  const back=P.open(all,s,130*day); assert.deepEqual(back,path); assert.equal(E.look(s,back.at(-1)).text,"An hour later, you walk together.");
  assert.equal(P.open(all,s,161*day),null,"61 days later");
  assert.equal(P.open({},s,0),null); assert.equal(P.open({walk:{picks:[[9,0]],at:"b",day:100}},s,100*day),null); assert.equal(P.open({walk:{picks:"x"}},s,100*day),null); assert.equal(P.open([],s,0),null);
  const changed=story(); changed.nodes.a.choices[0].or.pop(); changed.nodes.b.when=undefined; assert.equal(P.open(all,changed,100*day),null);
  assert.equal(P.open(P.save({},s,[start,E.select(s,start,0,1)],0),s,0),null,"a finished story has no place to go back to");
  let many={}; for(let i=0;i<30;i++) many=P.save(many,{...s,id:"s"+i},path,0); assert.equal(Object.keys(many).length,P.MOST); assert.ok(many.s29&&!many.s0);
  assert.deepEqual(Object.keys(P.drop(all,"walk")),[]);
  // A chapter keeps what it started with.
  const job=require("../src/chapters.js").arcOf("first-job").chapters[2], begun=E.begin(job,["helpedAlex"]), went=[begun,E.select(job,begun,job.nodes.start.choices.findIndex(c=>c.needs==="helpedAlex"))];
  assert.equal(P.open(P.save({},job,went,0),job,0).at(-1).node,"alexhelps");
});

test("every staff scenario can go another way, and no answer leads to a new kind of ending",()=>{
  const {courses}=require("../src/staff-academy.js"), {paths:more}=require("../src/staff-branches.js"), open=courses.filter(c=>c.scenario.nodes.start.choices.some(x=>x.or));
  assert.ok(courses.length>=49); assert.equal(open.length,courses.length); assert.equal(Object.keys(more).length,courses.length);
  assert.equal(open.find(c=>c.id==="scams").scenario.id,"academy-scams");
  assert.deepEqual(Object.keys(more).sort(),open.map(c=>c.scenario.id).sort());
  for(const c of open){
    const report=auditGraph(c.scenario); for(const list of Object.values(report.missing)) assert.deepEqual(list,[],c.id);
    assert.equal(c.scenario.nodes.another.choices.length,2,c.id); assert.ok(report.steps.max>=3,c.id);
  }
});
