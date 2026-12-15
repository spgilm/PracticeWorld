"use strict";
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
const b=(p,name)=>p.getByRole("button",{name,exact:true});
const click=(p,name)=>b(p,name).click();
test("picture matching supports visible symbols, retry, pause and small screens",async({page})=>{
 await page.setViewportSize({width:320,height:760});await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);
 await click(page,"Start playing");await page.getByText("More fun activities",{exact:true}).click();await click(page,"Picture matching");
 await click(page,"Show all pictures");await expect(b(page,"Tile 1: Sun")).toBeVisible();
 await b(page,"Tile 1: Sun").focus();await b(page,"Tile 1: Sun").press("Enter");await click(page,"Tile 2: Leaf");
 await expect(page.locator(".match-status")).toContainText("different pictures");await click(page,"Turn pictures over");
 await click(page,"Tile 1: Sun");await click(page,"Tile 6: Sun");await expect(page.locator('[data-matched="true"]')).toHaveCount(2);
 await click(page,"Take a break");await click(page,"Resume recreation");await expect(page.locator('[data-matched="true"]')).toHaveCount(2);
 await page.getByText("Choose board size",{exact:true}).click();await click(page,"4 tiles");await expect(page.locator(".match-tile")).toHaveCount(4);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await click(page,"Return to town");await expect(page.getByRole("heading",{name:"Where would you like to go?",exact:true})).toBeVisible();
});
test("companion-space choices change the visible setting without removing the companion",async({page})=>{
 await page.setViewportSize({width:320,height:760});await page.goto(url);await click(page,"Play with a pet");await click(page,"Choose dog");await click(page,"Ocean space");
 await expect(page.locator(".pet-play-scene")).toHaveClass(/companion-ocean/);await expect(b(page,"Ocean space")).toHaveAttribute("aria-pressed","true");
 await click(page,"Cozy space");await expect(page.locator(".pet-play-scene")).toHaveClass(/companion-sand/);await expect(b(page,"Choose dog")).toHaveAttribute("aria-pressed","true");
});
test("touch-first phone audio prefers recordings and falls back without retry loops",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.addInitScript(()=>{
  window.mediaCalls=[];window.spoken=[];window.rejectMedia=false;
  const original=window.matchMedia.bind(window);window.matchMedia=q=>q==="(pointer: coarse)"?{matches:true,media:q}:original(q);
  window.Audio=class{constructor(src){this.src=src;}setAttribute(){}pause(){}play(){window.mediaCalls.push(this.src);if(window.rejectMedia)return Promise.reject(Error("blocked"));this.onplaying?.();return Promise.resolve();}};
  const synth=new EventTarget();Object.assign(synth,{getVoices:()=>[{localService:true,lang:"en-US"}],cancel(){},resume(){},speak(u){window.spoken.push(u.text);u.onstart?.();u.onend?.();}});
  Object.defineProperty(window,"speechSynthesis",{value:synth});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await page.goto(url);await expect(page.getByLabel("Prefer bundled character voices")).toBeChecked();
 await click(page,"Fix phone audio");expect(await page.evaluate(()=>window.mediaCalls.length)).toBe(1);
 await click(page,"Student life · workplace");await page.evaluate(()=>{window.rejectMedia=true;window.mediaCalls=[];window.spoken=[];});
 await page.getByRole("button",{name:/Read current dialogue/}).click();await expect.poll(()=>page.evaluate(()=>window.spoken.length)).toBeGreaterThan(0);
 expect(await page.evaluate(()=>window.mediaCalls.length)).toBe(1);
 await page.evaluate(()=>{window.spoken=[];window.mediaCalls=[];practiceAudio.readText("private fictional test message");});
 expect(await page.evaluate(()=>window.mediaCalls.length)).toBe(0);
 expect(await page.evaluate(()=>window.spoken.join(" "))).toContain("private fictional test message");
});
