const {test,expect}=require("@playwright/test");
test("every bundled recording decodes to nonempty audible-range PCM without speech synthesis",async({page})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
 await page.goto("http://127.0.0.1:8000/");
 const result=await page.evaluate(async()=>{
  const keys=dialogueBank.keys(),context=new AudioContext(),report=[];
  try{
   for(let offset=0;offset<keys.length;offset+=6){
    const batch=keys.slice(offset,offset+6);
    await Promise.all(batch.map(async key=>{
     const split=key.indexOf("\u001f"),character=key.slice(0,split),line=key.slice(split+1);
     const uri=dialogueBank.lookup(line,{authored:true,character});
     const bytes=Uint8Array.from(atob(uri.split(",")[1]),c=>c.charCodeAt(0));
     const audio=await context.decodeAudioData(bytes.buffer);
     const samples=audio.getChannelData(0);let peak=0;
     for(const v of samples)peak=Math.max(peak,Math.abs(v));
     report.push({duration:audio.duration,peak});
    }));
   }
   return {count:report.length,minDuration:Math.min(...report.map(r=>r.duration)),minPeak:Math.min(...report.map(r=>r.peak))};
  }finally{await context.close();}
 });
 console.log("PW_DIALOGUE_AUDIT "+JSON.stringify(result));
 expect(result.count).toBeGreaterThanOrEqual(154);expect(result.minDuration).toBeGreaterThan(.25);expect(result.minPeak).toBeGreaterThan(.005);
});
