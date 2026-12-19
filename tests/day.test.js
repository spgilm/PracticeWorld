"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const kit=require("../src/day.js");

test("Later preserves identity, order and completion until an explicit Done or Undo",()=>{
  const rows=Object.freeze(kit.initial().map(Object.freeze));
  const later=kit.change(rows,"cafe","later");
  assert.deepEqual(later,[...rows.slice(1),rows[0]]);
  assert.deepEqual(kit.change(kit.change(later,"friend","toggle"),"friend","toggle"),later);
  assert.throws(()=>kit.change(rows,"missing","toggle"));
  assert.throws(()=>kit.change(rows,"friend","launch"));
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
  assert.throws(()=>kit.grade([1,2]));
  assert.throws(()=>kit.grade([1,2,3]));
  assert.deepEqual(kit.grade([1,2,1]),{correct:2,total:3,passed:false});
  assert.deepEqual(kit.grade([1,2,0]),{correct:3,total:3,passed:true});
});
test("practice records are immutable and source-specific",()=>{
  const time=new Date(0);
  const note=kit.record(0,1,time);
  assert.ok(Object.isFrozen(note));
  assert.equal(note.recordedAt,time.toISOString());
  assert.equal(note.source,"Member report");
  assert.notEqual(note.text,kit.record(1,1,time).text);
  assert.throws(()=>kit.record(0,"private text",time));
});
test("staff reordering keeps existing completion and handles stale references",()=>{
  const rows=Object.freeze(kit.change(kit.initial(),"friend","toggle").map(Object.freeze));
  const next=kit.moveActivity(rows,"friend",-1);
  assert.equal(next[0],rows[1]);
  assert.equal(next[0].completed,true);
  assert.equal(next[1],rows[0]);
  assert.deepEqual(next.slice(2),rows.slice(2));
  assert.equal(kit.moveActivity(rows,"cafe",-1),rows);
  assert.equal(kit.moveActivity(rows,"retired",-1),rows);
});

test("day choices support an empty day, reversible removal and unique launches",()=>{
  let state={rows:kit.initial(),removed:[]};
  const set=(id,on)=>{state=kit.includeActivity(state.rows,state.removed,id,on);};
  state.rows=kit.change(state.rows,"friend","toggle");
  const completed=state.rows[1];
  for(const [id] of kit.catalog)set(id,false);
  assert.deepEqual(state.rows,[]);
  assert.equal(kit.getFirstThenActivities(state.rows).allDone,false);
  for(const [id] of kit.choices){set(id,true);set(id,true);}
  assert.equal(state.rows.length,8);
  assert.equal(state.removed.length,0);
  assert.equal(state.rows[1],completed);
  assert.equal(state.rows[1].completed,true);
  assert.throws(()=>set("missing",true));
  assert.throws(()=>set("friend","no"));
});

test("moving down preserves completion and stops at the last row",()=>{
  const rows=Object.freeze(kit.change(kit.initial(),"bowling","toggle"));
  const next=kit.moveActivity(rows,"bowling",1);
  assert.equal(next.at(-1),rows[2]);
  assert.equal(kit.moveActivity(next,"bowling",1),next);
  assert.deepEqual(kit.moveActivity(next,"bowling",-1),rows);
  assert.throws(()=>kit.moveActivity(rows,"bowling",2));
});

test("schedule templates keep order and view without progress or private fields",()=>{
  const rows=[{id:"garden",completed:true,note:"private"},{id:"pet"}];
  const raw=kit.savePlan(rows,"focus");
  assert.deepEqual(JSON.parse(raw),{ids:["garden","pet"],view:"focus"});
  const restored=kit.restorePlan(raw);
  assert.deepEqual(restored.rows.map(row=>row.completed),[false,false]);
  assert.equal(restored.rows[0].label,"Grow a garden");
  assert.deepEqual(kit.restorePlan(kit.savePlan([],"full")).rows,[]);
  for(const ids of [["pet","pet"],["unknown"],[{}],null,"garden"])
    assert.throws(()=>kit.restorePlan(JSON.stringify({ids,view:"full"})));
  assert.throws(()=>kit.restorePlan('{"ids":[],"view":"unknown"}'));
});

test("sensory examples retain source and reject out-of-range or coerced event IDs",()=>{
  const time=new Date();
  assert.equal(kit.record(0,3,time).text,"Alex asked for headphones.");
  assert.equal(kit.record(1,2,time).text,"Alex put on headphones.");
  for(const id of [-1,4,"2",null,1.5]) assert.throws(()=>kit.record(0,id,time));
  assert.throws(()=>kit.record(2,0,time));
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
      function visit(state){
        const node=story.nodes[state.node];
        if(node.end){
          outcomes.add(state.node);
          assert.ok(state.history.length>=2);
          return;
        }
        const before=state.history.slice();
        node.choices.forEach((choice,index)=>{
          const next=engine.select(story,state,index);
          assert.equal(next.history.at(-1).feedback,choice.feedback);
          visit(next);
          assert.deepEqual(state.history,before);
        });
      }
      visit(engine.begin(story));
      assert.ok(outcomes.size>=2);
    }
  }
});
