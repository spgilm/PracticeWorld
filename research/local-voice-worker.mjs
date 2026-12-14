// Research only: same-origin static module and WASM, no participant storage or remote synthesis.
import createFlite from "./output/flite.mjs";
import {withUtf8} from "./flite-input.mjs";
const engine=(async()=>{
 const response=await fetch(new URL("./output/flite.wasm",import.meta.url),{credentials:"same-origin"});
 if(!response.ok)throw Error("Engine asset unavailable");
 const m=await createFlite({wasmBinary:await response.arrayBuffer()});
 if(!m._pw_init())throw Error("Voice initialization failed");
 return m;
})();
engine.then(()=>postMessage({type:"ready"}),()=>postMessage({type:"error",message:"Local voice initialization failed."}));
/** Copy PCM before releasing native memory. Only bounded messages are admitted. */
self.onmessage=async({data})=>{
 if(data?.type!=="synthesize"||typeof data.text!=="string"||!data.text.trim()||data.text.length>600||data.text.includes("\u0000")||!Number.isSafeInteger(data.id))return;
 try{
  const m=await engine;
  withUtf8(m,data.text,ptr=>{
  try{
   if(!m._pw_synthesize(ptr))throw Error("No waveform");
   const rate=m._pw_rate(),channels=m._pw_channels(),count=m._pw_count();
   if(channels!==1||rate<8000||rate>48000||count<1||count>rate*120)throw Error("Invalid output bounds");
   const pcm=m.HEAP16.slice(m._pw_samples()>>1,(m._pw_samples()>>1)+count);
   postMessage({type:"audio",id:data.id,rate,pcm,heapBytes:m.HEAPU8.buffer.byteLength},[pcm.buffer]);
  }finally{m._pw_release();}
  });
 }catch{postMessage({type:"error",id:data.id,message:"Local synthesis failed."});}
};
