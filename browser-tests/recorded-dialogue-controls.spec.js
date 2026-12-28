/** Recorded dialogue plays without speech synthesis, with choices and pause still working. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test("explicit recorded dialogue bypasses an enumerated but silent local voice",async({page})=>{
 await page.addInitScript(()=>{
  window.recordedRequests=[];window.synthesisRequests=[];
  Object.defineProperty(window,"speechSynthesis",{value:{getVoices:()=>[{localService:true,lang:"en-US"}],cancel(){},speak(u){window.synthesisRequests.push(u);}}});
  window.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};
  window.Audio=class{constructor(src){this.src=src;}play(){window.recordedRequests.push(this);this.onplaying?.();return Promise.resolve();}pause(){}};
 });
 await page.goto(url);await page.getByRole("button",{name:"Life practice · workplace"}).click();
 await page.getByRole("button",{name:"Play recorded dialogue",exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.recordedRequests.length)).toBe(1);
 expect(await page.evaluate(()=>window.synthesisRequests.length)).toBe(0);
 await expect(page.locator(".avatar-stage-art .character-illustration")).toHaveAttribute("data-speaking","true");
 await page.getByRole("button",{name:"Stop audio"}).click();
 await expect(page.locator(".avatar-stage-art .character-illustration")).toHaveAttribute("data-speaking","false");
});
test("dialogue choices and pause work when speech synthesis API is undefined",async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
 await page.goto(url);await page.getByRole("button",{name:"Life practice · workplace"}).click();
 await page.getByRole("button",{name:"Write a reply"}).click();
 await page.getByLabel("Your reply").fill("Can you explain another way?");
 await page.getByRole("button",{name:"Send written reply"}).click();
 await expect(page.locator(".life-dialog")).toHaveAttribute("data-speech-tone","clear");
 await expect(page.getByLabel("Your reply")).toHaveValue("");
 await page.getByRole("button",{name:"Take a break",exact:true}).click();
 await expect(page.getByRole("button",{name:"Resume when ready"})).toBeVisible();
});
