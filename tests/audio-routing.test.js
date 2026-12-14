"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js"),R=require("../src/recorded-voice.js");
function fixture(){
 const queue=[],notices=[],requests=[];
 const synth={getVoices:()=>[{localService:true,lang:"en-US"}],cancel(){},resume(){},speak(u){queue.push(u);}};
 class U{constructor(text){this.text=text;}}
 return {queue,notices,requests,ctl:A.controller(synth,U,t=>notices.push(t),{request:r=>requests.push(r)})};
}
test("authored opt-in retries failed local voice with platform default only once",()=>{
 const m=fixture();m.ctl.setSystemVoice(true);m.ctl.speak("Authored",{authored:true});
 assert.ok(m.queue[0].voice);m.queue[0].onerror();assert.equal(m.queue.length,2);assert.equal(m.queue[1].voice,undefined);
 m.queue[1].onerror();assert.equal(m.queue.length,2);assert.equal(m.ctl.isActive(),false);
});
test("private speech never retries with system default even when opted in",()=>{
 const m=fixture();m.ctl.setSystemVoice(true);m.ctl.speak("private",{systemDefault:true});
 m.queue[0].onerror();assert.equal(m.queue.length,1);assert.equal(m.ctl.isActive(),false);
});
test("watchdog retries only the current not-started authored chunk",()=>{
 const m=fixture();m.ctl.setSystemVoice(true);m.ctl.speak("Authored",{authored:true});
 const old=m.requests[0];old();assert.equal(m.queue.length,2);old();assert.equal(m.queue.length,2);
 m.ctl.stop();m.requests[1]();assert.equal(m.queue.length,2);
});
test("explicit system route skips enumerated local voice",()=>{
 const m=fixture();m.ctl.setSystemVoice(true);m.ctl.speak("Authored",{authored:true,systemDefault:true});
 assert.equal(m.queue[0].voice,undefined);
});
test("recorded media is a nonempty authored MP3",()=>{
 const b=Buffer.from(R.sample.split(",")[1],"base64");assert.equal(b.length,1412);assert.equal(b.subarray(0,3).toString(),"ID3");
});
test("recorded media stop rejects stale playback callbacks",async()=>{
 let resolve,media,notes=[];
 const p=R.player(()=>media={play:()=>new Promise(r=>resolve=r),pause(){}},t=>notes.push(t));
 assert.equal(p.play(),true);p.stop();resolve();await Promise.resolve();media.onended();assert.equal(notes.length,1);
});

test("reported English system voice remains first fallback and can recover to default",()=>{
 const queue=[],remote={localService:false,lang:"en-US",default:true};
 const ctl=A.controller({getVoices:()=>[remote],cancel(){},speak(u){queue.push(u);}},class U{constructor(text){this.text=text;}});
 ctl.setSystemVoice(true);ctl.speak("Authored",{authored:true});
 assert.equal(queue[0].voice,remote);queue[0].onerror();assert.equal(queue[1].voice,undefined);
});
