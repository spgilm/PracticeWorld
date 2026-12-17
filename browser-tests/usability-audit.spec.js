"use strict";
const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
const url="http://127.0.0.1:8000/";
const click=(page,name)=>page.getByRole("button",{name,exact:true}).click();
const fit=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
async function screenshot(page,name){
 // JPEG evidence stays in existing public CI logs; no artifact storage or deployment.
 const bytes=await page.screenshot({type:"jpeg",quality:65});
 const encoded=bytes.toString("base64");
 for(let i=0;i<encoded.length;i+=10000)console.log("PW_AUDIT_IMAGE "+name+" "+(i/10000)+" "+encoded.slice(i,i+10000));
}
for(const width of [320,390,430,768,1024,1440]){
 test("audit responsive participant flow "+width,async({page})=>{
  await page.setViewportSize({width,height:width<700?844:936});
  await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);
  expect(await fit(page)).toBe(true);
  await expect(page.getByRole("button",{name:"Staff training",exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Explore the staff residence",exact:true})).toHaveCount(0);
  await expect(page.locator("#audio-settings-page")).toBeHidden();
  if([390,1440].includes(width))await screenshot(page,"home-"+width);
  await click(page,"Start playing");
  const tile=page.getByRole("button",{name:"Visit the café",exact:true});
  await tile.hover();
  const contrast=await tile.evaluate(n=>{
   const luminance=c=>c.match(/\d+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
   const s=getComputedStyle(n),a=luminance(s.color),b=luminance(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
  if([390,1440].includes(width))await screenshot(page,"selected-"+width);
  await click(page,"Visit the café");
  await click(page,"What food do you have?");
  await click(page,"Talk: communication tools");
  await expect(page.locator("#shared-aac")).toBeVisible();expect(await fit(page)).toBe(true);
  await page.locator("#shared-aac").getByRole("button",{name:"help",exact:true}).click();
  await expect(page.locator(".world-message")).toHaveText("help");
  if([390,1440].includes(width))await screenshot(page,"aac-"+width);
  await click(page,"Close communication tools");
  await click(page,"Audio settings");
  await expect(page.locator("#screen")).toBeHidden();
  await expect(page.getByRole("heading",{name:"Audio settings",exact:true})).toBeFocused();
  expect(await fit(page)).toBe(true);
  if([390,1440].includes(width))await screenshot(page,"settings-"+width);
  await click(page,"Back to activity");
  await expect(page.locator(".learner-speech .reply")).toHaveText("We have sandwiches and fruit. What would you like?");
  await click(page,"Talk: communication tools");await expect(page.locator(".world-message")).toHaveText("help");await click(page,"Close communication tools");
  await page.getByLabel("Larger text").check();expect(await fit(page)).toBe(true);
  await click(page,"Home");await click(page,"Staff training");await expect(page.getByRole("heading",{name:"Staff training",exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Explore the staff residence",exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Start playing",exact:true})).toHaveCount(0);expect(await fit(page)).toBe(true);
 });
}
test("master mute prevents speech and activity cues, including after navigation; unmute restores audio",async({page})=>{
 await page.addInitScript(()=>{
  window.spoken=[];window.cancellations=0;window.recordings=0;
  Object.defineProperty(window,"speechSynthesis",{value:{getVoices:()=>[{localService:true,lang:"en-US"}],speak(u){window.spoken.push(u.text);u.onend?.();},cancel(){window.cancellations++;}}});
  window.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};
  window.Audio=class{play(){window.recordings++;return Promise.resolve();}pause(){}};
 });
 await page.goto(url);await click(page,"Start with audio");
 expect(await page.evaluate(()=>window.spoken.length)).toBeGreaterThan(0);
 const before=await page.evaluate(()=>window.cancellations);
 await click(page,"Mute sound");await expect(page.getByRole("button",{name:"Unmute sound",exact:true})).toHaveAttribute("aria-pressed","true");
 expect(await page.evaluate(()=>window.cancellations)).toBeGreaterThan(before);
 const muted=await page.evaluate(()=>({speech:window.spoken.length,recorded:window.recordings}));
 await click(page,"Visit the café");await click(page,"Hear Morgan");
 expect(await page.evaluate(()=>practiceAudio.readText("Fictional private message"))).toBe(false);
 expect(await page.evaluate(()=>skillSound.play("pick"))).toBe(false);
 await click(page,"Audio settings");await page.getByText("Voice tests and technical details",{exact:true}).click();await click(page,"Test recorded voice");
 expect(await page.evaluate(()=>({speech:window.spoken.length,recorded:window.recordings}))).toEqual(muted);
 await click(page,"Back to activity");await click(page,"Unmute sound");await click(page,"Hear Morgan");
 expect(await page.evaluate(()=>window.spoken.length+window.recordings)).toBeGreaterThan(muted.speech+muted.recorded);
});
test("settings view retains typed draft and accessibility checks",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(url);
 await click(page,"Student life · workplace");await click(page,"Write a reply");
 await page.getByLabel("Your reply").fill("fictional unsent text");
 await click(page,"Audio settings");
 expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 await click(page,"Back to activity");await expect(page.getByLabel("Your reply")).toHaveValue("fictional unsent text");
 await expect(page.getByRole("button",{name:"Audio settings",exact:true})).toBeFocused();
});
