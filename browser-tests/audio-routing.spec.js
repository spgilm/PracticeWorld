const {test,expect}=require("@playwright/test");
test("recorded voice test bypasses missing speech synthesis and decodes media",async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
 await page.goto("http://127.0.0.1:8000/");
 const result=await page.evaluate(async()=>{
   const audio=new Audio(recordedVoiceKit.sample);
   return await new Promise((resolve,reject)=>{audio.onloadedmetadata=()=>resolve({duration:audio.duration});audio.onerror=()=>reject(Error("MP3 decode failed"));audio.load();});
 });
 expect(result.duration).toBeGreaterThan(.5);
 await page.getByRole("button",{name:"Audio settings",exact:true}).click();await page.getByText("Voice tests and technical details",{exact:true}).click();await page.getByRole("button",{name:"Test recorded voice",exact:true}).click();
 await expect(page.locator("#audio-quick-status")).toContainText(/Recorded voice/);
});
