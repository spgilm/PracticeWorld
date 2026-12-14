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
