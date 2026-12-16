"use strict";
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
const b=(page,name)=>page.getByRole("button",{name,exact:true});
test("direct phone speech respects consent, idle cleanup and a changed replay preference",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  window.calls=[];window.localVoices=[{localService:true,lang:"en-US",voiceURI:"offline",name:"Offline"}];
  const s=new EventTarget();Object.assign(s,{getVoices(){window.calls.push({kind:"voices"});return window.localVoices;},cancel(){window.calls.push({kind:"cancel"});},resume(){window.calls.push({kind:"resume"});},speak(u){window.calls.push({kind:"speak",text:u.text,voice:u.voice?.voiceURI??null});u.onstart?.();u.onend?.();}});
  Object.defineProperty(window,"speechSynthesis",{value:s});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await page.goto(url);
 await expect(page.locator("#audio-system")).toHaveCount(0);
 await page.evaluate(()=>window.calls=[]);
 await b(page,"Test phone speech").click();
 expect(await page.evaluate(()=>window.calls)).toEqual([{kind:"speak",text:"PracticeWorld phone speech test.",voice:null}]);
 await page.evaluate(()=>{window.calls=[];practiceAudio.stop();practiceAudio.stop();});
 expect(await page.evaluate(()=>window.calls)).toEqual([]);
 await b(page,"Test phone speech").click();
 await page.getByLabel("Simple phone speech",{exact:true}).uncheck();
 await page.evaluate(()=>window.calls=[]);
 await page.getByRole("button",{name:/Replay audio/}).click();
 expect(await page.evaluate(()=>window.calls.filter(x=>x.kind==="speak"))).toEqual([{kind:"speak",text:"PracticeWorld phone speech test.",voice:"offline"}]);
});
test("instrument selection and revealed matching remain accessible through changes",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);
 await b(page,"Start playing").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Music studio").click();
 await b(page,"Add note C").click();await b(page,"Add note G").click();await b(page,"Warm flute").focus();await b(page,"Warm flute").press("Enter");
 await expect(b(page,"Warm flute")).toHaveAttribute("aria-pressed","true");await expect(page.getByText("Your melody: C · G",{exact:true})).toBeVisible();
 await b(page,"Bright chime").click();await expect(b(page,"Bright chime")).toHaveAttribute("aria-pressed","true");
 await b(page,"Take a break").click();await b(page,"Resume recreation").click();await expect(b(page,"Bright chime")).toHaveAttribute("aria-pressed","true");
 await b(page,"Return to town").click();await page.getByText("More fun activities",{exact:true}).click();await b(page,"Picture matching").click();
 await b(page,"Show all pictures").click();await b(page,"Try another layout").click();await expect(b(page,"Hide pictures")).toHaveAttribute("aria-pressed","true");
 await page.getByText("Choose board size",{exact:true}).click();await b(page,"4 tiles").click();await expect(page.locator(".match-tile[data-revealed=true]")).toHaveCount(4);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
