/** Read-aloud text: whitespace, splitting into parts and keeping words whole. */
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js");
/** A pretend voice service that writes down what it is asked. */
function mock(voices=[{localService:true,lang:"en-US"}]){const queue=[];let cancels=0;const s={getVoices:()=>voices,cancel:()=>cancels++,speak:u=>queue.push(u)};class U{constructor(text){this.text=text;}}const notices=[];return {ctl:A.controller(s,U,t=>notices.push(t)),queue,notices,cancels:()=>cancels};}
test("normalizes whitespace",()=>assert.equal(A.clean(" a \n b "),"a b"));
test("blank has no chunks",()=>assert.deepEqual(A.chunks(" "),[]));
test("chunks preserve words",()=>{const t="one two three four five six seven eight";assert.equal(A.chunks(t,20).join(" "),t);});
test("long word bounded",()=>assert.ok(A.chunks("x".repeat(99),20).every(x=>x.length<=20)));
test("invalid chunk bound",()=>assert.throws(()=>A.chunks("x",0)));
test("exact local voice preferred",()=>{const a={localService:true,lang:"en-GB"},b={localService:true,lang:"en-US"};assert.equal(A.localVoice([a,b],"en-US"),b);});
test("other local English dialect",()=>{const v={localService:true,lang:"en-GB"};assert.equal(A.localVoice([v],"en-US"),v);});
test("remote voice not used",()=>assert.equal(A.localVoice([{localService:false,lang:"en-US"}],"en-US"),null));
test("wrong language not used",()=>assert.equal(A.localVoice([{localService:true,lang:"fr-FR"}],"en-US"),null));
test("speech uses local voice",()=>{const m=mock();assert.equal(m.ctl.speak("hello"),true);assert.equal(m.queue[0].voice.localService,true);});
test("empty speech does not queue",()=>{const m=mock();assert.equal(m.ctl.speak(" "),false);assert.equal(m.queue.length,0);});
test("no local voice explains blocker",()=>{const m=mock([]);assert.equal(m.ctl.speak("hello"),false);assert.match(m.notices[0],/No local/);});
test("unsupported device reports",()=>{const n=[];assert.equal(A.controller(null,null,x=>n.push(x)).speak("hello"),false);assert.match(n[0],/unavailable/);});
test("stop cancels pending chunks",()=>{const m=mock();m.ctl.speak("word ".repeat(100));m.ctl.stop();m.queue[0].onend();assert.equal(m.queue.length,1);assert.equal(m.ctl.isActive(),false);});
test("new speech invalidates old callbacks",()=>{const m=mock();m.ctl.speak("word ".repeat(100));m.ctl.speak("new");m.queue[0].onend();assert.equal(m.queue.length,2);assert.equal(m.queue[1].text,"new");});
test("sequential chunks",()=>{const m=mock();m.ctl.speak("word ".repeat(100));m.queue[0].onend();assert.equal(m.queue.length,2);});
test("completion clears active",()=>{const m=mock();m.ctl.speak("hello");m.queue[0].onend();assert.equal(m.ctl.isActive(),false);});
test("speech error clears active",()=>{const m=mock();m.ctl.speak("hello");m.queue[0].onerror();assert.equal(m.ctl.isActive(),false);assert.match(m.notices[0],/stopped/);});
test("stale error does not affect new speech",()=>{const m=mock();m.ctl.speak("old");m.ctl.speak("new");m.queue[0].onerror();assert.equal(m.ctl.isActive(),true);assert.equal(m.notices.length,0);});
test("rate adjustable",()=>{const m=mock();m.ctl.setRate(.75);m.ctl.speak("hello");assert.equal(m.queue[0].rate,.75);});
test("rate bounded",()=>assert.throws(()=>mock().ctl.setRate(3)));
test("cancel called on replacement",()=>{const m=mock();m.ctl.speak("first");m.ctl.speak("second");assert.equal(m.cancels(),2);});

test("duplicate completion cannot queue extra speech",()=>{const m=mock();m.ctl.speak("word ".repeat(150));m.queue[0].onend();m.queue[0].onend();assert.equal(m.queue.length,2);});
test("error followed by completion does not restart narration",()=>{const m=mock();m.ctl.speak("word ".repeat(150));m.queue[0].onerror();m.queue[0].onend();assert.equal(m.queue.length,1);assert.equal(m.ctl.isActive(),false);});
