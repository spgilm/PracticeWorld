// Research-only worker orchestration; production speech controller is unaffected.
/** Own one worker generation. Cancellation terminates the worker, including active native work. */
export function localVoice(factory=()=>new Worker(new URL("./local-voice-worker.mjs",import.meta.url),{type:"module"})){
 let worker=null,pending=null,serial=0;
 function stop(){
  const p=pending;pending=null;serial++;
  worker?.terminate();worker=null;
  if(p){clearTimeout(p.timer);p.reject(new Error("Speech canceled"));}
 }
 function synthesize(text){
  if(typeof text!=="string"||!text.trim()||text.length>600||text.includes("\u0000"))return Promise.reject(new Error("Invalid text"));
  if(pending)stop();
  const id=++serial;
  return new Promise((resolve,reject)=>{
   try{
    const w=worker||(worker=factory());pending={resolve,reject,id,timer:setTimeout(()=>{if(pending?.id===id)stop();},30000)};
    const finish=(error,value)=>{
     if(worker!==w||pending?.id!==id)return;
     clearTimeout(pending.timer);pending=null;if(error){w.terminate();worker=null;reject(error);}else resolve(value);
    };
    w.onmessage=({data})=>{
     if(data?.type==="audio"&&data.id===id){if(!(data.pcm instanceof Int16Array)||!Number.isInteger(data.heapBytes)||data.heapBytes>67108864)finish(new Error("Invalid voice output"));else finish(null,data);}
     else if(data?.type==="error"&&(data.id===id||data.id===undefined))finish(new Error("Local voice failed"));
    };
    w.onerror=()=>finish(new Error("Local voice worker failed"));
    w.postMessage({type:"synthesize",id,text});
   }catch{if(pending)clearTimeout(pending.timer);pending=null;worker?.terminate();worker=null;reject(new Error("Local voice unavailable"));}
  });
 }
 return {synthesize,stop};
}
/** Convert mono signed PCM to a standard WAV blob with no network or filesystem. */
export function waveBlob(pcm,rate){
 if(!(pcm instanceof Int16Array)||!Number.isInteger(rate)||rate<8000||rate>48000||!pcm.length||pcm.length>rate*120)throw Error("Invalid PCM");
 const bytes=new ArrayBuffer(44+pcm.length*2),v=new DataView(bytes);
 for(const [offset,label] of [[0,"RIFF"],[8,"WAVE"],[12,"fmt "],[36,"data"]])for(let i=0;i<label.length;i++)v.setUint8(offset+i,label.charCodeAt(i));
 v.setUint32(4,bytes.byteLength-8,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,pcm.length*2,true);
 for(let i=0;i<pcm.length;i++)v.setInt16(44+i*2,pcm[i],true);
 return new Blob([bytes],{type:"audio/wav"});
}
