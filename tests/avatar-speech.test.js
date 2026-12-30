"use strict";
/** The avatar's mouth moves only while it is really speaking, and stops for good when speech stops. */
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js");
/** The talking face in a page of its own, with a pretend voice. */
function fixture(){
 const queue=[],starts=[],stops=[];
 const synth={getVoices:()=>[{localService:true,lang:"en-US"}],cancel(){},speak(u){queue.push(u);}};
 class U{constructor(text){this.text=text;}}
 return {queue,starts,stops,ctl:A.controller(synth,U,()=>{},{start:s=>starts.push(s.character),stop:()=>stops.push("stop")})};
}
test("avatar speech starts only on actual utterance start callback",()=>{
 const m=fixture();m.ctl.speak("Hello",{authored:true,character:"Jordan"});assert.deepEqual(m.starts,[]);
 m.queue[0].onstart();assert.deepEqual(m.starts,["Jordan"]);
});
test("stale avatar start callback after replacement is ignored",()=>{
 const m=fixture();m.ctl.speak("First",{authored:true,character:"Jordan"});m.ctl.speak("Second",{authored:true,character:"Sam"});
 m.queue[0].onstart();m.queue[1].onstart();assert.deepEqual(m.starts,["Sam"]);
});
test("stopped speech cannot restart avatar mouth",()=>{
 const m=fixture();m.ctl.speak("Hello",{authored:true,character:"Jordan"});m.ctl.stop();
 m.queue[0].onstart();assert.deepEqual(m.starts,[]);assert.equal(m.ctl.isActive(),false);
});
