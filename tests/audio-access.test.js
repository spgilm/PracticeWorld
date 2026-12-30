/** Choosing a voice: the selected local voice first, remote voices ignored, and a fallback when none fits. */
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js");
/** A pretend voice of this device. */
const voice=(voiceURI,lang="en-US",localService=true)=>({voiceURI,lang,localService});
for(const [name,pitch] of Object.entries({Jordan:.94,Sam:1.08,Alex:.88,Morgan:1.12,Casey:1.02,Riley:.98}))test("character "+name+" pitch profile",()=>assert.equal(A.profile(name),pitch));
for(const n of [undefined,null,"unknown","__proto__","constructor"])test("neutral profile "+n,()=>assert.equal(A.profile(n),1));
for(const [name,voices,count] of [["empty",[],0],["undefined",undefined,0],["invalid",[null,{},voice("x",null)],0],["remote",[voice("x","en-US",false)],0],["French",[voice("x","fr-FR")],0],["English",[voice("x","en-GB")],1],["mixed",[voice("a"),voice("b","en-GB"),voice("c","en-US",false)],2],["case",[voice("x","EN-us")],1]])test("voice inventory "+name,()=>assert.equal(A.voiceList(voices).length,count));
test("selected local URI preferred",()=>{const a=voice("a"),b=voice("b","en-GB");assert.equal(A.chooseVoice([a,b],"b"),b);});
test("remote requested URI ignored",()=>{const a=voice("a"),b=voice("b","en-US",false);assert.equal(A.chooseVoice([a,b],"b"),a);});
test("missing selected URI falls back",()=>{const a=voice("a");assert.equal(A.chooseVoice([a],"missing"),a);});
test("no voice returns null",()=>assert.equal(A.chooseVoice([]),null));
test("availability singular",()=>assert.match(A.voiceStatus([voice("a")]),/1 local English speech voice is/));
test("availability plural",()=>assert.match(A.voiceStatus([voice("a"),voice("b")]),/2 local English speech voices are/));
test("availability no voice",()=>assert.match(A.voiceStatus([]),/No local/));
for(const [label,meta,expected] of [[" Go ",{},"Go"],["Go",{disabled:true},"Go. Unavailable"],["Choice",{pressed:true},"Choice. Selected"],["Choice",{pressed:false},"Choice"],["Audio",{checked:true},"Audio. On"],["Audio",{checked:false},"Audio. Off"],["Speed",{selected:" Normal "},"Speed. Current selection: Normal"],["Choice",{disabled:true,pressed:false},"Choice. Unavailable"]])test("spoken control "+expected,()=>assert.equal(A.controlText(label,meta),expected));
test("line collection preserves order",()=>assert.deepEqual(A.uniqueLines(["a"," b ","a"]),["a","b","a"]));
test("line collection skips adjacent duplicate and blank",()=>assert.deepEqual(A.uniqueLines(["a"," a "," ","b"]),["a","b"]));
/** A pretend voice service whose voices can change. */
function mock(voices){const utterances=[],notes=[];let available=voices;class U{constructor(text){this.text=text;}}const c=A.controller({getVoices:()=>available,cancel(){},speak:u=>utterances.push(u)},U,t=>notes.push(t));return {c,utterances,notes,set:v=>available=v};}
for(const name of ["Jordan","Sam","Alex","Morgan","Casey","Riley"])test("utterance uses "+name+" profile",()=>{const m=mock([voice("a")]);m.c.speak("hello",{character:name});assert.equal(m.utterances[0].pitch,A.profile(name));});
test("neutral draft speech",()=>{const m=mock([voice("a")]);m.c.speak("hello",{character:"Alex"});m.c.speak("draft");assert.equal(m.utterances[1].pitch,1);});
test("selected local voice used",()=>{const m=mock([voice("a"),voice("b")]);m.c.setVoice("b");m.c.speak("hello");assert.equal(m.utterances[0].voice.voiceURI,"b");});
test("voice disappears between requests",()=>{const m=mock([voice("a"),voice("b")]);m.c.setVoice("b");m.set([voice("a")]);m.c.speak("hello");assert.equal(m.utterances[0].voice.voiceURI,"a");});
test("late local voice usable after failed attempt",()=>{const m=mock([]);assert.equal(m.c.speak("hello"),false);m.set([voice("a")]);assert.equal(m.c.speak("hello"),true);});
test("late remote voice not usable",()=>{const m=mock([]);m.set([voice("a","en-US",false)]);assert.equal(m.c.speak("hello"),false);});
test("invalid voice ID object rejected",()=>assert.throws(()=>mock([]).c.setVoice({})));
test("invalid oversized voice ID rejected",()=>assert.throws(()=>mock([]).c.setVoice("x".repeat(513))));
test("all chunks keep character pitch",()=>{const m=mock([voice("a")]);m.c.speak("word ".repeat(100),{character:"Alex"});m.utterances[0].onend();assert.equal(m.utterances[1].pitch,.88);});
test("voice query exception handled",()=>{const n=[];const c=A.controller({cancel(){},getVoices(){throw Error("device");}},class{},t=>n.push(t));assert.equal(c.speak("hello"),false);assert.match(n[0],/Unable to inspect/);});
