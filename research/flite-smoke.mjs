import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import create from "./output/flite.mjs";
import {withUtf8} from "./flite-input.mjs";
const binary=await readFile(new URL("./output/flite.wasm",import.meta.url));
const m=await create({wasmBinary:binary});
assert.equal(m._pw_init(),1);
for(const text of ["The blue mug is beside the window.","I would like to try something different today.","Seven apples cost twenty one dollars."]){
 withUtf8(m,text,pointer=>{
 try {
  const started=performance.now();
  assert.equal(m._pw_synthesize(pointer),1);
  const count=m._pw_count(),rate=m._pw_rate(),channels=m._pw_channels();
  assert.ok(count>rate/2&&rate>=8000&&channels===1);
  const pcm=m.HEAP16.slice(m._pw_samples()>>1,(m._pw_samples()>>1)+count);
  let peak=0;for(const sample of pcm)peak=Math.max(peak,Math.abs(sample));
  assert.ok(peak>100);
  console.log("PW_FLITE_PCM "+JSON.stringify({count,rate,channels,peak,elapsedMs:performance.now()-started}));
 }finally{m._pw_release();}
 });
 assert.equal(m._pw_count(),0);
}
assert.ok(m.HEAPU8.buffer.byteLength<=67108864);
console.log("PW_FLITE_MEMORY_BYTES "+m.HEAPU8.buffer.byteLength);
console.log("PW_FLITE_WASM_BYTES "+binary.length);
