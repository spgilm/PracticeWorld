"use strict";
/** Staff academy finishing touches: openings, glossary links, narration voices and team counts. */
const test=require("node:test");
const assert=require("node:assert/strict");
const {courses}=require("../src/staff-academy.js");
const terms=require("../src/glossary.js");
const {scenes}=require("../src/course-scenes.js");
const team=require("../src/team-dashboard.js");
const catalog={courses:courses.map(c=>c.id),states:require("../src/states/index.js").list.map(s=>s.code),shifts:require("../src/shift-sim.js").shifts};

test("each course has a visual opening and glossary links are valid",()=>{
  assert.deepEqual(Object.keys(scenes).sort(),catalog.courses.slice().sort());
  assert.ok(terms.terms.length>=104,"a word went missing"); assert.equal(new Set(terms.terms.map(t=>t.line)).size,terms.terms.length);
  assert.ok(terms.terms.some(t=>t.id==="scams" && t.line.startsWith("Scam — ")));
  for(const term of terms.terms){
    assert.ok(catalog.courses.includes(term.id),term.id);
    assert.equal(term.line.split(" — ").length,2);
  }
  assert.equal(terms.search("PRN",s=>s)[0].id,"medication");
  assert.ok(terms.search("medicacao",s=>"Medicação").length);
});

test("staff narration selects a local matching voice or local English and reports unavailable speech",()=>{
  require("../src/staff-lang-glossary.js");
  const language=require("../src/i18n.js");
  const spoken=[],voices=[{localService:false,lang:"es-ES"}];
  globalThis.speechSynthesis={getVoices:()=>voices};
  globalThis.SpeechSynthesisUtterance=function(){};
  globalThis.practiceAudio={voiceList:require("../src/audio.js").voiceList,readAuthored:(...args)=>{spoken.push(args);return true;}};
  language.set("es");
  assert.equal(language.voiceRoute(),null);
  voices.push({localService:true,lang:"en-US"});
  const line=terms.terms[0].line;
  language.read(line);
  assert.equal(spoken[0][0],line);
  voices.push({localService:true,lang:"es-MX"});
  assert.equal(language.voiceRoute(),"es");
  language.read(line);
  assert.match(spoken[1][0],/Discapacidades/);
  assert.equal(spoken[1][1].lang,"es-US");
  assert.equal(spoken[0][1].systemDefault,false);
  assert.equal(spoken[1][1].systemDefault,false);
  voices.length=0;
  assert.equal(language.voiceRoute(),null);
  assert.equal(language.read(line),true);
  assert.match(spoken[2][0],/Discapacidades/);
  assert.deepEqual(spoken[2][1],{lang:"es-US",systemDefault:true});
  delete globalThis.speechSynthesis;
  assert.equal(language.systemVoiceAvailable(),false);
  assert.equal(language.read(line),false);
  assert.equal(spoken.length,3);
});

test("team counts use newest records, ignore unknown and repeated courses, and exclude extra fields",()=>{
  const examples=team.examples();
  const updated={...examples[0],created:examples[0].created+1,courses:["grief","grief","retired"],name:"Private",notes:["Private"]};
  const result=team.combine([updated,...examples,null],catalog);
  assert.equal(result.people.length,3);
  assert.equal(result.duplicates,1);
  assert.equal(result.rejected,1);
  assert.equal(result.unknown,1);
  assert.equal(result.counts.find(c=>c.id==="grief").count,1);
  assert.equal(result.counts.find(c=>c.id==="reporting").count,0);
  assert.doesNotMatch(JSON.stringify(result),/Private/);
  assert.equal(team.combine(examples,catalog).counts.find(c=>c.id==="communication").count,2);
});
test("reject invalid dates, scores, codes and state rules; keep only recent history",()=>{
  const [person]=team.examples();
  for(const change of [{code:"a person"},{format:"v0"},{state:"XX"},{history:[null]},
    {history:[{...person.history[0],right:7}]},{history:[{...person.history[0],date:"2026-02-31"}]}]){
    assert.equal(team.clean({...person,...change},catalog),null);
  }
  assert.equal(team.clean({...person,history:Array(40).fill(person.history[0])},catalog).history.length,30);
});
