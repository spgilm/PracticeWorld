const {test,expect}=require("@playwright/test");
test("arbitrary text synthesizes locally and WAV decodes without any installed voice",async({page})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
 const external=[];page.on("request",r=>{if(!r.url().startsWith("http://127.0.0.1:8001/")&&!r.url().startsWith("blob:"))external.push(r.url());});
 await page.goto("http://127.0.0.1:8001/research/voice-prototype.html");
 await page.getByLabel("English text").fill("A purple umbrella rests beside three wooden chairs.");
 await page.getByRole("button",{name:"Generate local audio"}).click();
 await expect(page.getByRole("status")).toHaveText("Audio generated. Press play.",{timeout:60000});
 const report=await page.evaluate(async()=>{
  const audio=document.getElementById("audio"),c=new AudioContext();
  try{const decoded=await c.decodeAudioData(await (await fetch(audio.src)).arrayBuffer());let peak=0;for(const v of decoded.getChannelData(0))peak=Math.max(peak,Math.abs(v));return {duration:decoded.duration,peak};}finally{await c.close();}
 });
 expect(report.duration).toBeGreaterThan(.5);expect(report.peak).toBeGreaterThan(.005);expect(external).toEqual([]);
 console.log("PW_FLITE_BROWSER "+JSON.stringify(report));
 await page.getByRole("button",{name:"Stop",exact:true}).click();
 await expect(page.getByRole("status")).toHaveText("Stopped");await expect(page.locator("audio")).not.toHaveAttribute("src",/./);
});
test("stop invalidates pending local synthesis",async({page})=>{
 await page.goto("http://127.0.0.1:8001/research/voice-prototype.html");
 await page.getByRole("button",{name:"Generate local audio"}).click();await page.getByRole("button",{name:"Stop",exact:true}).click();
 await expect(page.getByRole("status")).toHaveText("Stopped");await expect(page.locator("audio")).not.toHaveAttribute("src",/./);
});

test("warm worker synthesizes arbitrary text after network is blocked and enforces memory cap",async({page,context})=>{
 test.setTimeout(90000);
 const external=[];context.on("request",r=>{if(!r.url().startsWith("http://127.0.0.1:8001/")&&!r.url().startsWith("blob:"))external.push(r.url());});
 await page.goto("http://127.0.0.1:8001/research/voice-prototype.html");
 const first=await page.evaluate(async()=>{const {localVoice}=await import("/research/local-voice-client.mjs");window.testVoice=localVoice();const r=await window.testVoice.synthesize("The first sentence warms the engine.");return {length:r.pcm.length,heap:r.heapBytes};});
 expect(first.length).toBeGreaterThan(8000);expect(first.heap).toBeLessThanOrEqual(67108864);
 await context.setOffline(true);
 const second=await page.evaluate(async()=>{const r=await window.testVoice.synthesize("Please put my purple notebook beside the clock.");return {length:r.pcm.length,heap:r.heapBytes};});
 expect(second.length).toBeGreaterThan(8000);expect(second.heap).toBeLessThanOrEqual(67108864);expect(external).toEqual([]);
 console.log("PW_FLITE_OFFLINE "+JSON.stringify({first,second}));
 await page.evaluate(()=>window.testVoice.stop());
});
