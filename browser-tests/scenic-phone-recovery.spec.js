"use strict";
const {test,expect}=require("@playwright/test");
test("fictional photo walk supports voluntary viewing, keyboard frame choice and independent saved memories",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto("http://127.0.0.1:8000/");
 const b=name=>page.getByRole("button",{name,exact:true});
 await b("Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b("Photography walk").click();
 await b("Look at Garden").click();await b("Leaf frame").focus();await b("Leaf frame").press("Enter");
 await expect(page.locator(".photo-preview figcaption")).toHaveText("Garden · Leaf frame");
 await expect(page.getByText("Fictional scenery collection: Empty",{exact:true})).toBeVisible();
 await b("Keep this picture").click();await expect(b("Keep this picture")).toBeDisabled();
 await b("Look at Lakeside").click();await b("Sky frame").click();
 await expect(page.locator(".photo-preview figcaption")).toHaveText("Lakeside · Sky frame");
 await expect(page.locator(".memory-card.photo-frame-leaf").getByText("Garden",{exact:true})).toBeVisible();
 await b("Take a break").click();await b("Resume recreation").click();await expect(page.locator(".photo-preview figcaption")).toHaveText("Lakeside · Sky frame");
 await b("Remove photo of Garden").click();await expect(page.getByText("Fictional scenery collection: Empty",{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await b("Return to town").click();await expect(page.getByRole("heading",{name:"Where would you like to go?",exact:true})).toBeVisible();
});
test("recording diagnostic leaves simple phone speech mode and restores the recording preference",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  window.mediaCalls=[];window.Audio=class{constructor(src){this.src=src;}pause(){}setAttribute(){}play(){window.mediaCalls.push(this.src);this.onplaying?.();return Promise.resolve();}};
  const s=new EventTarget();Object.assign(s,{getVoices:()=>[],cancel(){},resume(){},speak(u){u.onstart?.();u.onend?.();}});
  Object.defineProperty(window,"speechSynthesis",{value:s});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await page.goto("http://127.0.0.1:8000/");
 await page.getByLabel("Allow system voice for game narration (may use online speech)",{exact:true}).check();
 await page.getByRole("button",{name:"Test phone speech",exact:true}).click();
 await expect(page.getByLabel("Simple phone speech (requires system voice permission)",{exact:true})).toBeChecked();
 await page.getByRole("button",{name:"Fix phone audio",exact:true}).click();
 await expect(page.getByLabel("Simple phone speech (requires system voice permission)",{exact:true})).not.toBeChecked();
 await expect(page.getByLabel("Prefer bundled character voices")).toBeChecked();
 expect(await page.evaluate(()=>window.mediaCalls.length)).toBe(1);
});
