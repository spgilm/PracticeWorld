"use strict";
/** Speech routing: one retry with the platform voice for authored lines, never for private speech. */
const {test}=require("node:test"),assert=require("node:assert/strict"),A=require("../src/audio.js"),R=require("../src/recorded-voice.js");
/** The audio files in a page of their own, with pretend voices. */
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

test("reported default local English voice is preferred, unless a named local voice was chosen",()=>{
 const first={localService:true,lang:"en-US",voiceURI:"first"},preferred={localService:true,lang:"en_GB",voiceURI:"preferred",default:true},remote={localService:false,lang:"en-US",voiceURI:"remote",default:true};
 assert.equal(A.chooseVoice([first,remote,preferred]),preferred);
 assert.equal(A.chooseVoice([first,remote,preferred],"first"),first);
 assert.equal(A.chooseVoice([preferred],"remote"),preferred);
 assert.equal(A.chooseVoice([{localService:true,lang:"en_US"}]).lang,"en_US");
});
/** The same with several voices to pick from. */
function multi(voices){
 const queue=[],requests=[],started=[],notices=[];
 const ctl=A.controller({getVoices:()=>voices,cancel(){},resume(){},speak:u=>queue.push(u)},class U{constructor(text){this.text=text;}},t=>notices.push(t),{request:(retry,hasAlternative)=>requests.push({retry,hasAlternative}),start:(_,voice)=>started.push(voice)});
 return {ctl,queue,requests,started,notices};
}
/** A voice that is on the device. */
const local=id=>({localService:true,lang:"en-US",voiceURI:id});
test("private speech retries another named local voice if the first does not start",()=>{
 const a=local("a"),b=local("b"),remote={localService:false,lang:"en-US",voiceURI:"remote"};
 const m=multi([a,remote,b]);m.ctl.setSystemVoice(true);m.ctl.setVoice("a");m.ctl.speak("Private");
 assert.equal(m.queue[0].voice,a);assert.equal(m.requests[0].hasAlternative,true);
 m.requests[0].retry();assert.equal(m.queue[1].voice,b);
 m.queue[0].onerror();assert.equal(m.queue.length,2);
 m.queue[1].onstart();assert.deepEqual(m.started,[b]);
 m.queue[1].onend();assert.equal(m.ctl.isActive(),false);
});
test("exhausting local voices never sends a private message to a default or remote route",()=>{
 const a=local("a"),b=local("b");const m=multi([a,b,{localService:false,lang:"en-US",default:true}]);
 m.ctl.setSystemVoice(true);m.ctl.speak("Private",{systemDefault:true});
 m.queue[0].onerror();m.queue[1].onerror();
 assert.deepEqual(m.queue.map(u=>u.voice),[a,b]);assert.equal(m.ctl.isActive(),false);
});
test("a started utterance is not repeated on another voice, and stop invalidates retries",()=>{
 const m=multi([local("a"),local("b")]);m.ctl.speak("Private");
 m.queue[0].onstart();m.queue[0].onerror();assert.equal(m.queue.length,1);
 m.ctl.speak("Next");const retry=m.requests[1].retry;m.ctl.stop();retry();assert.equal(m.queue.length,2);
});
test("local retries are distinct and bounded to five voices, then authored default",()=>{
 const voices=Array.from({length:9},(_,i)=>local(String(i)));
 const m=multi([voices[0],{...voices[0]},...voices.slice(1)]);
 m.ctl.setSystemVoice(true);m.ctl.speak("Authored",{authored:true});
 for(let i=0;i<6;i++)m.queue[i].onerror();
 assert.deepEqual(m.queue.map(u=>u.voice?.voiceURI),["0","1","2","3","4",undefined]);
 assert.equal(m.ctl.isActive(),false);
});
