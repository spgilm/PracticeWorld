"use strict";
/** My day: the starter routine, the activity library, Later, Done and Undo, and First/Then. */
const test=require("node:test");
const assert=require("node:assert/strict");
const kit=require("../src/day.js"), notes=require("../src/staff-notes.js");
/** The names of the activities, in order. */
const ids=rows=>rows.map(row=>row.id);
const day1=new Date(2026,11,19,9,0), day2=new Date(2026,11,20,7,30);

test("starter day is a realistic adult routine taken from the library",()=>{
  const rows=kit.initial();
  assert.deepEqual(ids(rows),kit.starterIds);
  assert.deepEqual(ids(rows),["get-dressed","breakfast","brush-teeth","bus","lunch","laundry","free-time","bedtime"]);
  for(const row of rows){
    assert.equal(row.completed,false);
    assert.equal(row.steps,kit.find(row.id).steps);
  }
  assert.equal(rows.find(row=>row.id==="laundry").practice,"daily:laundry");
});

test("library activities are unique, grouped, stepped and link only to known practice",()=>{
  const groupIds=new Set(kit.groups.map(([id])=>id));
  assert.equal(new Set(ids(kit.library)).size,kit.library.length);
  assert.ok(kit.library.length>=40);
  for(const item of kit.library){
    assert.ok(groupIds.has(item.group),item.id);
    assert.ok(item.label && item.emoji && item.summary,item.id);
    assert.ok(item.steps.length>=3 && item.steps.length<=8,item.id);
    for(const step of item.steps) assert.ok(step.label && step.emoji && !step.label.startsWith(" "),item.id);
    if(item.practice) assert.ok(kit.practiceTargets.includes(item.practice),item.id);
  }
  for(const group of groupIds) assert.ok(kit.library.some(item=>item.group===group),group);
  assert.equal(new Set(kit.pictures.map(([emoji])=>emoji)).size,kit.pictures.length);
});

test("Later preserves identity, order and completion until an explicit Done or Undo",()=>{
  const rows=Object.freeze(kit.initial().map(Object.freeze));
  const later=kit.change(rows,"get-dressed","later");
  assert.deepEqual(later,[...rows.slice(1),rows[0]]);
  assert.deepEqual(kit.change(kit.change(later,"breakfast","toggle"),"breakfast","toggle"),later);
  assert.throws(()=>kit.change(rows,"missing","toggle"));
  assert.throws(()=>kit.change(rows,"breakfast","launch"));
});
test("First/Then and next unfinished preview retain both AccessFlow policies",()=>{
  for(let n=0;n<=6;n++)for(let mask=0;mask<2**n;mask++){
    const rows=Array.from({length:n},(_,i)=>({id:i,completed:!!(mask&(1<<i))}));
    const remaining=rows.filter(row=>!row.completed);
    const first=remaining[0]??null;
    for(const nextIncomplete of [true,false]){
      const then=nextIncomplete?remaining[1]:first&&rows[first.id+1];
      assert.deepEqual(kit.getFirstThenActivities(rows,{nextIncomplete}),{first,then:then??null,allDone:n>0&&!first});
    }
  }
});
test("training validates every answer and supports retry",()=>{
  assert.throws(()=>notes.grade([1,2]));
  assert.throws(()=>notes.grade([1,2,3]));
  assert.deepEqual(notes.grade([1,2,1]),{correct:2,total:3,passed:false});
  assert.deepEqual(notes.grade([1,2,0]),{correct:3,total:3,passed:true});
});
test("practice records are immutable and source-specific",()=>{
  const time=new Date(0);
  const note=notes.record(0,1,time);
  assert.ok(Object.isFrozen(note));
  assert.equal(note.recordedAt,time.toISOString());
  assert.equal(note.source,"Member report");
  assert.notEqual(note.text,notes.record(1,1,time).text);
  assert.throws(()=>notes.record(0,"private text",time));
});
test("reordering keeps existing completion and handles stale references",()=>{
  const rows=Object.freeze(kit.change(kit.initial(),"breakfast","toggle").map(Object.freeze));
  const next=kit.moveActivity(rows,"breakfast",-1);
  assert.equal(next[0],rows[1]);
  assert.equal(next[0].completed,true);
  assert.equal(next[1],rows[0]);
  assert.deepEqual(next.slice(2),rows.slice(2));
  assert.equal(kit.moveActivity(rows,"get-dressed",-1),rows);
  assert.equal(kit.moveActivity(rows,"retired",-1),rows);
  assert.equal(kit.moveActivity(rows,"bedtime",1),rows);
  assert.throws(()=>kit.moveActivity(rows,"lunch",2));
});

test("day choices support an empty day, reversible removal and person-made activities",()=>{
  let state={rows:kit.initial(),removed:[]};
  const custom=[kit.makeCustom("Art class","🎨",[{label:"Get my paints",emoji:"🎨"}])];
  /** Puts an activity on the day or takes it off. */
  const set=(id,on)=>{state=kit.includeActivity(state.rows,state.removed,id,on,custom);};
  state.rows=kit.change(state.rows,"breakfast","toggle");
  const completed=state.rows[1];
  for(const id of kit.starterIds)set(id,false);
  assert.deepEqual(state.rows,[]);
  assert.equal(kit.getFirstThenActivities(state.rows).allDone,false);
  set("breakfast",true);set("breakfast",true);set("custom-1",true);set("bank",true);
  assert.deepEqual(ids(state.rows),["breakfast","custom-1","bank"]);
  assert.equal(state.rows[0],completed);
  assert.equal(state.rows[1].label,"Art class");
  assert.throws(()=>set("missing",true));
  assert.throws(()=>set("bank","no"));
});

test("people can make their own activity from short text and the closed picture set",()=>{
  const steps=[{label:"  Get   my bag ",emoji:"💼"},{label:"Walk to class",emoji:"🚶"}];
  const first=kit.makeCustom(" Art class ","🎨",steps);
  assert.equal(first.id,"custom-1");
  assert.equal(first.label,"Art class");
  assert.deepEqual(first.steps.map(step=>step.label),["Get my bag","Walk to class"]);
  assert.equal(kit.makeCustom("Gym","🏃",steps,[first,{id:"custom-7"}]).id,"custom-8");
  for(const [label,emoji,list] of [["","🎨",steps],["x".repeat(41),"🎨",steps],["Art","<b>",steps],["Art","🎨",[]],
    ["Art","🎨",Array(9).fill(steps[0])],["Art","🎨",[{label:"",emoji:"🎨"}]],["Art","🎨",[{label:"Paint",emoji:"🦄"}]],["Art","🎨","steps"]])
    assert.throws(()=>kit.makeCustom(label,emoji,list));
  assert.throws(()=>kit.makeCustom("Art","🎨",steps,Array.from({length:20},(_,i)=>({id:"custom-"+(i+1)}))));
});

test("step positions are clamped to the activity",()=>{
  const row=kit.initial()[0];
  assert.deepEqual(kit.stepAt(row,0),{index:0,total:5,step:row.steps[0],first:true,last:false});
  assert.equal(kit.stepAt(row,4).last,true);
  assert.equal(kit.stepAt(row,99).index,4);
  assert.equal(kit.stepAt(row,-3).index,0);
  assert.equal(kit.stepAt(row,"x").index,0);
});

test("saved days keep order, view, own activities and same-day done marks only",()=>{
  const custom=[kit.makeCustom("Art class","🎨",[{label:"Paint",emoji:"🎨"}])];
  let rows=[...kit.initial().slice(0,3)];
  rows=kit.includeActivity(rows,[],"custom-1",true,custom).rows;
  rows=kit.change(kit.change(rows,"breakfast","toggle"),"custom-1","toggle");
  rows=kit.moveActivity(rows,"custom-1",-1);
  const raw=kit.savePlan({rows,view:"focus",custom},day1);
  const data=JSON.parse(raw);
  assert.equal(data.date,"2026-12-19");
  assert.deepEqual(data.rows,[["get-dressed",false],["breakfast",true],["custom-1",true],["brush-teeth",false]]);
  assert.ok(!raw.includes("summary"));
  const same=kit.restorePlan(raw,new Date(2026,11,19,22,0));
  assert.deepEqual(ids(same.rows),ids(rows));
  assert.deepEqual(same.rows.map(row=>row.completed),[false,true,true,false]);
  assert.equal(same.view,"focus");
  assert.equal(same.custom[0].label,"Art class");
  const next=kit.restorePlan(raw,day2);
  assert.deepEqual(ids(next.rows),ids(rows));
  assert.ok(next.rows.every(row=>!row.completed));
  assert.deepEqual(kit.restorePlan(kit.savePlan({rows:[],view:"full",custom:[]},day1),day1).rows,[]);
});

test("unreadable or edited saved days never crash and drop only the bad entries",()=>{
  for(const raw of ["{",null,"[]",'{"version":1,"ids":[]}','{"version":2,"rows":"x"}']){
    const day=kit.restorePlan(raw,day1);
    assert.deepEqual(ids(day.rows),kit.starterIds);
    assert.match(day.warning,/starter day/);
  }
  const raw=JSON.stringify({version:2,date:"2026-12-19",view:"sideways",rows:[["bank",true],["bank",false],["retired",true],"x",["custom-2",false],["custom-3",false]],
    custom:[{id:"custom-2",label:"Gym",emoji:"🏃",steps:[["Warm up","🏃"]]},{id:"custom-3",label:"",emoji:"🏃",steps:[["Warm up","🏃"]]},{id:"evil",label:"Gym",emoji:"🏃",steps:[]}]});
  const day=kit.restorePlan(raw,day1);
  assert.deepEqual(ids(day.rows),["bank","custom-2"]);
  assert.equal(day.rows[0].completed,true);
  assert.equal(day.view,"full");
  assert.deepEqual(ids(day.custom),["custom-2"]);
  assert.equal(day.warning,undefined);
});

test("sensory examples retain source and reject out-of-range or coerced event IDs",()=>{
  const time=new Date();
  assert.equal(notes.record(0,3,time).text,"Alex asked for headphones.");
  assert.equal(notes.record(1,2,time).text,"Alex put on headphones.");
  for(const id of [-1,4,"2",null,1.5]) assert.throws(()=>notes.record(0,id,time));
  assert.throws(()=>notes.record(2,0,time));
});

test("lessons have two distinct choices, explanatory feedback and verified source keys",()=>{
  const {student,staff,references}=require("../src/lessons.js");
  for(const course of [student,staff]){
    assert.equal(new Set(course.map(item=>item.title)).size,course.length);
    for(const lesson of course){
      assert.ok(lesson.steps.length>=2);
      if(lesson.emergency) assert.ok(lesson.refs.length);
      for(const key of lesson.refs || []) assert.match(references[key][1],/^https:\/\//);
      for(const [prompt,answers,index,why] of lesson.steps){
        assert.equal(answers.length,2);
        assert.equal(new Set(answers).size,2);
        assert.ok(prompt && answers[index] && why);
      }
    }
  }
});

test("every role practice branch reaches an outcome with a replayable history",()=>{
  const engine=require("../src/engine.js");
  const courses=require("../src/role-practice.js");
  for(const course of Object.values(courses)){
    assert.equal(course.length,4);
    for(const story of course){
      const outcomes=new Set();
      /** Walks every path of the story, noting the endings reached. */
      function visit(state){
        const node=story.nodes[state.node];
        if(node.end){
          outcomes.add(state.node);
          assert.ok(state.history.length>=2);
          return;
        }
        const before=state.history.slice();
        node.choices.forEach((choice,index)=>engine.responses(choice).forEach((response,way)=>{
          const next=engine.select(story,state,index,way);
          assert.equal(next.history.at(-1).feedback,response.feedback);
          visit(next);
          assert.deepEqual(state.history,before);
        }));
      }
      visit(engine.begin(story));
      assert.ok(outcomes.size>=2);
    }
  }
});
