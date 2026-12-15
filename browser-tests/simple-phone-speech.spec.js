"use strict";
const {test,expect}=require("@playwright/test");
test("AccessFlow-style phone speech skips voice enumeration for authored text and never reads private text via default voice",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  window.phoneCalls=[];window.phoneVoices=[];
  const s=new EventTarget();Object.assign(s,{getVoices(){window.phoneCalls.push({type:"voices"});return window.phoneVoices;},cancel(){window.phoneCalls.push({type:"cancel"});},resume(){window.phoneCalls.push({type:"resume"});},speak(u){window.phoneCalls.push({type:"speak",text:u.text,assigned:Object.hasOwn(u,"voice"),lang:Object.hasOwn(u,"lang")});u.onstart?.();u.onend?.();}});
  Object.defineProperty(window,"speechSynthesis",{value:s});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await page.goto("http://127.0.0.1:8000/");
 const option=page.getByLabel("Simple phone speech (requires system voice permission)",{exact:true});
 await expect(page.getByLabel("Allow system voice for game narration (may use online speech)",{exact:true})).toBeChecked();
 await page.getByLabel("Allow system voice for game narration (may use online speech)",{exact:true}).uncheck();
 // A rejected user toggle is a click, not a successful check() operation.
 await option.click();await expect(option).not.toBeChecked();
 await expect(page.locator("#audio-quick-status")).toContainText("Enable Allow system voice");
 expect(await page.evaluate(()=>window.phoneCalls.filter(x=>x.type==="speak"))).toEqual([]);
 await page.getByLabel("Allow system voice for game narration (may use online speech)",{exact:true}).check();
 await page.evaluate(()=>window.phoneCalls=[]);
 await option.check();
 expect(await page.evaluate(()=>window.phoneCalls)).toEqual([{type:"speak",text:"PracticeWorld phone speech test.",assigned:false,lang:false}]);
 await page.evaluate(()=>{window.phoneCalls=[];practiceAudio.readText("private fictional test message");});
 expect(await page.evaluate(()=>window.phoneCalls.filter(x=>x.type==="speak"))).toEqual([]);
 await page.getByLabel("Allow system voice for game narration (may use online speech)",{exact:true}).uncheck();
 await expect(option).not.toBeChecked();
});
