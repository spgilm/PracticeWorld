"use strict";
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
const b=(page,name)=>page.getByRole("button",{name,exact:true});
test("saved illustrated memories can be reframed by keyboard without collecting another picture",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Photography walk").click();
 await b(page,"Look at Garden").click();await b(page,"Leaf frame").click();await b(page,"Keep this picture").click();
 await expect(page.getByText("Fictional scenery collection: Garden",{exact:true})).toBeVisible();
 await b(page,"Sky frame").click();await expect(page.locator(".photo-preview")).toHaveClass(/photo-frame-sky/);
 await expect(page.locator(".memory-card:not(.photo-preview)")).toHaveClass(/photo-frame-leaf/);
 await b(page,"Change saved picture frame").focus();await b(page,"Change saved picture frame").press("Enter");
 await expect(page.locator(".memory-card:not(.photo-preview)")).toHaveClass(/photo-frame-sky/);
 await expect(b(page,"Change saved picture frame")).toBeDisabled();
 await b(page,"Take a break").click();await b(page,"Resume recreation").click();
 await expect(page.locator(".memory-card:not(.photo-preview)")).toHaveClass(/photo-frame-sky/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("phone speech start event reports a request result rather than asserting physical audibility",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  const s=new EventTarget();Object.assign(s,{getVoices:()=>[],cancel(){},resume(){},speak(u){if(u.text==="PracticeWorld phone speech test."){u.onstart?.();u.onend?.();}else u.onend?.();}});
  Object.defineProperty(window,"speechSynthesis",{value:s});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await page.goto(url);await page.getByLabel("Allow system voice for game narration (may use online speech)",{exact:true}).check();
 await b(page,"Test phone speech").click();await expect(page.locator("#audio-quick-status")).toHaveText("Phone speech started. Can you hear the voice?");
});
