"use strict";
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/",b=(p,name)=>p.getByRole("button",{name,exact:true});
test("community festival offers optional quiet play, keyboard selection and free exit",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Community events").click();
 await b(page,"Music in the square").click();await b(page,"Sit in a quiet spot").focus();await b(page,"Sit in a quiet spot").press("Enter");
 await expect(b(page,"Sit in a quiet spot")).toHaveAttribute("aria-pressed","true");await expect(b(page,"Sit in a quiet spot")).toBeFocused();await expect(page.getByText("You relaxed away from the band.",{exact:true})).toBeVisible();await expect(b(page,"Hear about this event")).toBeVisible();
 await b(page,"Take a break").click();await b(page,"Resume play").click();await expect(b(page,"Sit in a quiet spot")).toHaveAttribute("aria-pressed","true");
 await b(page,"Garden gathering").click();await b(page,"Watch butterflies").click();await expect(page.getByText("You watched butterflies in the garden.",{exact:true})).toBeVisible();
 await b(page,"Leave event").click();await expect(b(page,"Watch butterflies")).toHaveCount(0);await expect(page.getByText("Town wallet: $20",{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("phone narration needs no permission checkbox and never routes private text to system voice",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.addInitScript(()=>{
  localStorage.setItem("practiceworld.authoredSystemVoice.v1","off");
  window.spoken=[];const s=new EventTarget();Object.assign(s,{getVoices:()=>[],cancel(){},resume(){},speak(u){window.spoken.push({text:u.text,assigned:Object.hasOwn(u,"voice")});u.onstart?.();u.onend?.();}});
  Object.defineProperty(window,"speechSynthesis",{value:s});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });await page.goto(url);
 const simple=page.getByLabel("Simple phone speech",{exact:true});
 await expect(page.locator("#audio-system")).toHaveCount(0);await expect(simple).not.toBeChecked();await expect(page.locator("#scene-sound")).toBeChecked();
 expect(await page.evaluate(()=>window.spoken)).toEqual([]);
 await b(page,"Test phone speech").click();await expect(simple).toBeChecked();
 expect(await page.evaluate(()=>window.spoken)).toEqual([{text:"PracticeWorld phone speech test.",assigned:false}]);
 await page.evaluate(()=>practiceAudio.readText("Private fictional AAC"));expect(await page.evaluate(()=>window.spoken.length)).toBe(1);
 await simple.uncheck();await expect(simple).not.toBeChecked();await page.reload();
 expect(await page.evaluate(()=>window.spoken)).toEqual([]);await expect(page.locator("#scene-sound")).toBeChecked();
 await b(page,"Test system voice").click();expect(await page.evaluate(()=>window.spoken.map(x=>x.text))).toEqual(["PracticeWorld system voice test."]);
});
