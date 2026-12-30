"use strict";
/** Acting in stories: faces and hands follow what a line says, and only the right person moves. */
const test=require("node:test");
const assert=require("node:assert/strict");
const A=require("../src/acting.js"), props=require("../src/character-props.js"), {stories}=require("../src/job-community.js");

test("faces and hands follow what a line says about someone",()=>{
  assert.deepEqual(A.read("Rosa smiles and says thank you.",["Rosa"]),{Rosa:{feeling:"happy"}});
  assert.deepEqual(A.read("You say, “Please stop. I don’t like that.” Casey shrugs.",["Casey"]),{Casey:{feeling:"confused",doing:"shrug"}});
  assert.deepEqual(A.read("Walt says it slowly and points to the shelf.",["Walt","Lee"]),{Walt:{doing:"point"}});
  assert.equal(A.read("Lee looks away. That is a lot of questions.",["Lee"]).Lee.feeling,"worried");
  assert.equal(A.read("Sam brings a burger. He looks upset.",["Sam"]).Sam.feeling,"sad");
});
test("nobody changes without a cue, and words inside quotes don't name the speaker's friends",()=>{
  assert.deepEqual(A.read("You count the boxes.",["Drew"]),{});
  assert.deepEqual(A.read("He says thank you.",["Nia"]),{},"someone else is meant");
  assert.deepEqual(A.read("",["Drew"]),{});
});
test("the person quoted is the one whose mouth moves",()=>{
  const line="Walt says, “Welcome! Let me show you around.” Lee waves.";
  assert.equal(A.speaker(line,line.indexOf("Let"),["Walt","Lee"]),"Walt");
  assert.equal(A.speaker(line,2,["Walt","Lee"]),null);
  assert.equal(A.speaker(line,line.indexOf("waves"),["Walt","Lee"]),null);
  assert.equal(A.speaker("You say, “Please stop.”",12,["Casey"]),null);
});
test("every gesture has a drawing, and stories only show people who are there",()=>{
  for(const g of props.gestures) assert.match(props.arm(g,"#a00","#0a0",true),/<path/);
  for(const s of stories) for(const n of Object.values(s.nodes)) for(const c of n.choices||[]){ const seen=A.read(c.feedback,s.cast); for(const [who,{doing}] of Object.entries(seen)){ assert.ok(s.cast.includes(who)); if(doing) assert.ok(props.known(doing)); } }
});

test("a story's pictures show its own time of day, not the player's clock",()=>{
  /** The hour of the day at each step of a small story. */
  const at=(text,more={})=>A.hour({start:"a",nodes:{a:{text,choices:[]},b:{text:"You talk.",time:more.time},c:{text:more.later||"You go home."}},...more},["a","b","c"].slice(0,more.steps||1));
  assert.equal(at("It's 11 pm. Music from next door is loud."),"night");
  assert.equal(at("You wake up with a fever. Your shift starts at 10."),"morning");
  assert.equal(at("Rosa asks where the bread is."),"day");
  assert.equal(at("The movie is loud.",{hour:"night"}),"night");
  assert.equal(at("Rosa asks where the bread is.",{time:"That night",steps:2}),"night");
  assert.equal(at("It's 11 pm. Music is loud.",{time:"The next morning",steps:2}),"morning");
  assert.equal(at("It's 11 pm. Music is loud.",{time:"Ten minutes later",steps:2}),"night","a short wait keeps the hour");
  assert.equal(at("Andre and Mei come over.",{later:"It’s 10 pm, and you are all laughing.",steps:3}),"night");
});
