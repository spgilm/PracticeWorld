"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js");
function mock(voices=[]){const calls=[],queue=[];const synth={getVoices(){calls.push("voices");return voices;},cancel(){calls.push("cancel");},resume(){calls.push("resume");},speak(u){calls.push("speak");queue.push(u);}};class U{constructor(text){this.text=text;}}return {calls,queue,ctl:A.controller(synth,U)};}
test("opted-in simple phone narration uses the bare default utterance without idle cancellation or voice enumeration",()=>{
 const m=mock();m.ctl.setSystemVoice(true);assert.equal(m.ctl.speak("An authored instruction",{authored:true,simplePhone:true}),true);
 assert.deepEqual(m.calls,["speak"]);assert.deepEqual(Object.keys(m.queue[0]).sort(),["onend","onerror","onstart","text"]);m.queue[0].onend();assert.equal(m.ctl.isActive(),false);
});
test("simple phone speech does not bypass system permission or local-only private speech",()=>{
 const m=mock();assert.equal(m.ctl.speak("Authored",{authored:true,simplePhone:true}),false);
 m.ctl.setSystemVoice(true);assert.equal(m.ctl.speak("Private",{simplePhone:true}),false);assert.equal(m.queue.length,0);
 const n=mock([{localService:true,lang:"en-US"}]);n.ctl.setSystemVoice(true);assert.equal(n.ctl.speak("Private",{simplePhone:true}),true);assert.equal(n.queue[0].voice.localService,true);
});
test("simple speech cancels owned narration and rejects stale callbacks",()=>{
 const m=mock();m.ctl.setSystemVoice(true);const options={authored:true,simplePhone:true};
 m.ctl.speak("First",options);m.ctl.speak("Second",options);assert.deepEqual(m.calls,["speak","cancel","speak"]);m.queue[0].onend();assert.equal(m.ctl.isActive(),true);m.ctl.stop();m.queue[1].onend();assert.equal(m.ctl.isActive(),false);
});
