import test from "node:test";
import assert from "node:assert/strict";
import {localVoice} from "./local-voice-client.mjs";
function fixture(){
 const workers=[];
 const client=localVoice(()=>{
  const w={terminated:0,postMessage(message){this.message=message;},terminate(){this.terminated++;}};
  workers.push(w);return w;
 });
 return {client,workers};
}
function audio(w){return {data:{type:"audio",id:w.message.id,pcm:new Int16Array([1,2]),heapBytes:16777216}};}
test("stop terminates active worker and rejects pending synthesis exactly once",async()=>{
 const {client,workers}=fixture();
 const p=client.synthesize("First sentence");
 const rejection=assert.rejects(p,/Speech canceled/);
 const w=workers[0];client.stop();client.stop();
 await rejection;assert.equal(w.terminated,1);
});
test("late messages from terminated worker cannot settle replacement request",async()=>{
 const {client,workers}=fixture();
 const first=client.synthesize("First sentence");
 const rejected=assert.rejects(first,/Speech canceled/);
 const old=workers[0];const late=old.onmessage;
 const second=client.synthesize("Second sentence");
 await rejected;assert.equal(old.terminated,1);
 let settled=false;second.then(()=>{settled=true;});
 late(audio(old));await Promise.resolve();assert.equal(settled,false);
 const fresh=workers[1];fresh.onmessage(audio(fresh));
 assert.equal((await second).id,fresh.message.id);
 client.stop();assert.equal(fresh.terminated,1);
});
test("completed synthesis reuses warm worker until explicitly stopped",async()=>{
 const {client,workers}=fixture();
 const first=client.synthesize("First sentence");workers[0].onmessage(audio(workers[0]));await first;
 const second=client.synthesize("Second sentence");workers[0].onmessage(audio(workers[0]));await second;
 assert.equal(workers.length,1);assert.equal(workers[0].terminated,0);
 client.stop();assert.equal(workers[0].terminated,1);
});
test("invalid output terminates worker and rejects request",async()=>{
 const {client,workers}=fixture();const p=client.synthesize("First sentence");
 const rejection=assert.rejects(p,/Invalid voice output/);
 const w=workers[0];const msg=audio(w);msg.data.heapBytes=67108865;w.onmessage(msg);
 await rejection;assert.equal(w.terminated,1);client.stop();assert.equal(w.terminated,1);
});
