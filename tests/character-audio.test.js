"use strict";
/** Clear speech slows authored narration only, and never bypasses the local-voice rule for private messages. */
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js");
/** The character voices in a page of their own. */
function fixture(voices){
 const queue=[],synth={getVoices:()=>voices,cancel(){},speak(u){queue.push(u);}};
 class U{constructor(text){this.text=text;}}
 return {queue,ctl:A.controller(synth,U)};
}
test("clear authored narration slows selected rate without changing private speech",()=>{
 const {queue,ctl}=fixture([{localService:true,lang:"en-US"}]);
 ctl.setRate(1);ctl.speak("Authored",{authored:true,tone:"clear"});ctl.speak("Private",{tone:"clear"});
 assert.equal(queue[0].rate,.9);assert.equal(queue[1].rate,1);
 ctl.setRate(.6);ctl.speak("Bounded",{authored:true,tone:"clear"});assert.equal(queue[2].rate,.6);
});
test("clear speech does not bypass local-only policy for private messages",()=>{
 const {queue,ctl}=fixture([{localService:false,lang:"en-US"}]);
 ctl.setSystemVoice(true);assert.equal(ctl.speak("Private",{tone:"clear"}),false);assert.equal(queue.length,0);
 assert.equal(ctl.speak("Authored",{authored:true,tone:"clear"}),true);
});
