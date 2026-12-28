"use strict";
/** My tools: symbols for every option, the hurt, feelings, stuck, change and check-in messages. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const k=require("../src/my-tools.js");

test("every tool and picture option has a bundled symbol and unique ids",()=>{
  for(const list of [k.tools,k.answers,k.body,k.feelings,k.breakChoices]){
    assert.equal(new Set(list.map(([id])=>id)).size,list.length);
    for(const [,label,emoji,symbol] of list){
      assert.ok(label && emoji,label);
      assert.ok(fs.existsSync(path.join(__dirname,"..","src","symbols",symbol+".svg")),symbol);
    }
  }
  assert.equal(k.tools.length,10);
});

test("what hurts builds a plain message and flags emergencies",()=>{
  assert.deepEqual(k.painMessage("stomach","sharp","lot"),{text:"My stomach feels sharp. A lot.",emergency:false});
  assert.equal(k.painMessage("mouth","hurts").text,"My mouth or teeth hurts.");
  assert.equal(k.painMessage("head").text,"My head hurts.");
  assert.equal(k.painMessage(null,"itchy").text,"Something feels itchy.");
  assert.deepEqual(k.painMessage("chest",null,"emergency"),{text:"My chest hurts. This is an emergency. I need help now.",emergency:true});
  assert.equal(k.painMessage().text,"");
});

test("feelings scale by strength and only hard, strong feelings suggest calm",()=>{
  assert.deepEqual(k.feelingMessage("worried","little"),{text:"I feel a little worried.",calm:false});
  assert.deepEqual(k.feelingMessage("mad","toomuch"),{text:"I feel too mad. I need help to calm down.",calm:true});
  assert.equal(k.feelingMessage("happy","lot").calm,false);
  assert.equal(k.feelingMessage("sad").text,"I feel sad.");
  assert.equal(k.feelingMessage(null,"lot").text,"");
});

test("stuck, change and check-in messages read as one request",()=>{
  assert.equal(k.stuckMessage("hard","smaller"),"I'm stuck. It feels too hard. Can we make it smaller?");
  assert.equal(k.stuckMessage(null,"how"),"I'm stuck. Can you show me how?");
  assert.equal(k.changeMessage("later","Lunch"),"Can I move Lunch later?");
  assert.equal(k.changeMessage("skip"),"Can I skip my plan today?");
  assert.equal(k.changeMessage("unknown","Lunch"),"");
  assert.equal(k.checkInMessage("okay","low","drink"),"I feel okay. I have low energy. I need a drink.");
  assert.equal(k.checkInMessage("help",null,"nothing"),"I need help. I don't need anything right now.");
});

test("break timers are guides that can be extended and never go negative",()=>{
  const t=k.startBreak(5,1000);
  assert.equal(k.remaining(t,1000),300000);
  assert.equal(k.clock(k.remaining(t,1000+1500)),"4:59");
  assert.equal(k.remaining(t,10**9),0);
  const later=k.extend(t,2,1000+300000+60000);
  assert.equal(k.remaining(later,1000+300000+60000),120000);
  assert.throws(()=>k.startBreak(7,0));
});

test("the choice wheel needs 2 to 8 named choices and picks each one fairly",()=>{
  assert.deepEqual([...k.wheelChoices([" Walk ","Music"])],["Walk","Music"]);
  for(const bad of [["One"],Array(9).fill("x"),["A",""],"Walk"]) assert.throws(()=>k.wheelChoices(bad));
  const four=k.wheelChoices(["A","B","C","D"]);
  assert.deepEqual([0,.25,.5,.999999].map(r=>k.spin(four,r)),[0,1,2,3]);
});

test("About me, goals and wheel choices save only known short fields and never crash on bad data",()=>{
  const raw=k.saveTools({likes:"  Music   and walks ",secret:"x",hard:"y".repeat(300)},[{text:"Ride the bus",done:true},{text:" "},...Array(6).fill({text:"Goal"})],["Tea","Walk"]);
  const data=k.restoreTools(raw);
  assert.deepEqual(Object.keys(data.about),["likes","hard"]);
  assert.equal(data.about.likes,"Music and walks");
  assert.equal(data.about.hard.length,200);
  assert.equal(data.goals.length,5);
  assert.deepEqual(data.goals[0],{text:"Ride the bus",done:true});
  assert.deepEqual([...data.wheel],["Tea","Walk"]);
  for(const bad of ["{",null,'{"version":2}','{"version":1,"wheel":["only one"]}']){
    const fresh=k.restoreTools(bad);
    assert.deepEqual(fresh.goals,[]);
    assert.deepEqual([...fresh.wheel],[...k.defaultWheel]);
  }
});
