"use strict";
const {openAudioTools}=require("./audio-tools-helper");
const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
const url="http://127.0.0.1:8000/";
const click=(page,name)=>page.getByRole("button",{name,exact:true}).click();
const fit=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
const talk=page=>click(page,"Talk: communication tools");
const begin=async page=>{await page.goto(url);await click(page,"Start playing");await click(page,"Visit the café");};
async function screenshot(page,name){
 const encoded=(await page.screenshot({type:"jpeg",quality:65})).toString("base64");
 for(let i=0;i<encoded.length;i+=10000)console.log("PW_PARTICIPANT_IMAGE "+name+" "+(i/10000)+" "+encoded.slice(i,i+10000));
}
async function unbrokenWords(locator){
 const broken=await locator.evaluateAll(nodes=>nodes.flatMap(root=>{
  const result=[],walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
  while((node=walker.nextNode())){for(const word of node.data.matchAll(/\S+/g)){
   const range=document.createRange();range.setStart(node,word.index);range.setEnd(node,word.index+word[0].length);
   if(range.getClientRects().length>1)result.push(word[0]);
  }}
  return result;
 }));expect(broken).toEqual([]);
}
async function geometry(locator){
 const boxes=await locator.evaluateAll(nodes=>nodes.map(n=>{const b=n.getBoundingClientRect();return {width:b.width,height:b.height,scroll:n.scrollWidth,client:n.clientWidth};}));
 for(const b of boxes){expect(b.width).toBeGreaterThanOrEqual(48);expect(b.height).toBeGreaterThanOrEqual(48);expect(b.scroll).toBeLessThanOrEqual(b.client+1);}
}
for(const width of [320,390,430,768,1024,1440]){
 test("participant communication reflows without hiding controls at "+width,async({page,browserName})=>{
  await page.setViewportSize({width,height:width<700?844:936});await page.emulateMedia({reducedMotion:"reduce"});
  await begin(page);await click(page,"What food do you have?");await talk(page);
  const aac=page.locator("#shared-aac"),actions=aac.locator(".world-aac-actions"),board=aac.locator(".world-aac-board");
  await aac.getByRole("button",{name:"help",exact:true}).click();
  expect(await actions.evaluate(n=>n.nextElementSibling.matches(".world-aac-categories"))).toBe(true);
  expect(await actions.evaluate(n=>n.getBoundingClientRect().bottom)).toBeLessThan(await board.evaluate(n=>n.getBoundingClientRect().top));
  expect(await fit(page)).toBe(true);await geometry(actions.getByRole("button"));await unbrokenWords(actions.getByRole("button"));
  if([390,1440].includes(width)&&browserName==="chromium"){
   await aac.getByRole("heading",{name:"Communication tools",exact:true}).evaluate(n=>n.scrollIntoView({block:"start"}));await screenshot(page,"aac-"+width);
  }
  await aac.getByRole("button",{name:"All",exact:true}).click();await expect(board.getByRole("button")).toHaveCount(24);
  await page.getByLabel("Larger text").check();expect(await fit(page)).toBe(true);await geometry(actions.getByRole("button"));await unbrokenWords(actions.getByRole("button"));
  await click(page,"Close communication tools");await expect(page.locator("#shared-aac-toggle")).toBeFocused();
  await page.getByLabel("Larger text").uncheck();
  await page.getByText("Use your own words (optional)",{exact:true}).click();
  await page.getByLabel("Your own reply",{exact:true}).fill("I would like to look first.");
  await click(page,"Send reply");await expect(page.getByLabel("Your own reply")).toHaveValue("I would like to look first.");
  await expect(page.locator(".learner-reply-feedback")).toContainText("Your words are still here");
  expect(await fit(page)).toBe(true);await geometry(page.locator(".learner-reply-actions button"));await unbrokenWords(page.locator(".world-conversation .world-support button"));
  if([390,1440].includes(width)&&browserName==="chromium"){
   await page.locator(".learner-own-reply").evaluate(n=>n.scrollIntoView({block:"start"}));await screenshot(page,"own-reply-"+width);
  }
  if(width===390||width===1440)expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
  await page.getByLabel("Larger text").check();expect(await fit(page)).toBe(true);await geometry(page.locator(".learner-reply-actions button"));await unbrokenWords(page.locator(".world-conversation .world-support button"));
 });
}
test("AAC category, unsaved custom word and composed message survive settings and breaks but not Home",async({page})=>{
 await begin(page);await talk(page);
 const aac=page.locator("#shared-aac"),board=aac.locator(".world-aac-board"),input=aac.getByLabel("Shared custom word");
 await aac.getByRole("button",{name:"All",exact:true}).click();
 await board.getByRole("button",{name:"help",exact:true}).click();await input.fill("Fictional blue card");
 await click(page,"Audio settings");await click(page,"Back to activity");await talk(page);
 await expect(input).toHaveValue("Fictional blue card");await expect(aac.getByRole("button",{name:"All",exact:true})).toHaveAttribute("aria-pressed","true");
 await click(page,"Add shared word");await expect(board.getByRole("button",{name:"Fictional blue card",exact:true})).toBeFocused();
 await expect(input).toHaveValue("");await board.getByRole("button",{name:"Fictional blue card",exact:true}).click();
 await input.fill("Unfinished sample");await click(page,"Request a break");
 await expect(aac).toBeHidden();await expect(page.getByRole("button",{name:"Keep talking",exact:true})).toBeVisible();
 await click(page,"Keep talking");await talk(page);await expect(aac.locator(".world-message")).toHaveText("help Fictional blue card");
 await expect(input).toHaveValue("Unfinished sample");await click(page,"Home");await talk(page);
 await expect(input).toHaveValue("");await expect(aac.locator(".world-message")).toHaveText("Your message is empty.");
 await expect(aac.getByRole("button",{name:"Quick words",exact:true})).toHaveAttribute("aria-pressed","true");
 await expect(board.getByRole("button",{name:"Fictional blue card",exact:true})).toHaveCount(0);
});
test("manual AAC scanning starts with words, reaches actions and gives actionable limit feedback",async({page})=>{
 await begin(page);await talk(page);const aac=page.locator("#shared-aac"),next=aac.getByRole("button",{name:"Next board control",exact:true}),activate=aac.getByRole("button",{name:"Activate selected control",exact:true});
 await next.click();await expect(aac.locator(".scan-target")).toHaveAccessibleName("water");await activate.click();
 for(let i=0;i<23;i++)await activate.click();await activate.click();
 await expect(aac.locator(".world-aac-feedback")).toContainText("Message full");
 await expect(aac.locator(".world-message")).toHaveText(Array(24).fill("water").join(" "));
 for(let i=0;i<10;i++)await next.click();
 await expect(aac.locator(".scan-target")).toHaveAccessibleName("Undo shared word");
 await activate.click();await expect(aac.locator(".world-message")).toHaveText(Array(23).fill("water").join(" "));await expect(aac.locator(".world-aac-feedback")).toHaveText("");
 await next.click();await expect(aac.locator(".scan-target")).toHaveAccessibleName("Clear shared message");await activate.click();
 await expect(aac.locator(".world-message")).toHaveText("Your message is empty.");
});
test("own reply remains private, survives pause and preferences, and clears on choice or leave",async({page})=>{
 await page.addInitScript(()=>{
  window.spoken=[];window.voiceIsLocal=true;
  const synth=new EventTarget();Object.assign(synth,{getVoices:()=>[{localService:window.voiceIsLocal,lang:"en-US",voiceURI:"voice",name:"Test voice"}],speak:u=>{window.spoken.push({text:u.text,local:u.voice?.localService===true});u.onend?.();},cancel(){}});
  Object.defineProperty(window,"speechSynthesis",{value:synth});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await begin(page);await page.getByText("Use your own words (optional)",{exact:true}).click();
 const input=page.getByLabel("Your own reply"),phrase="Fictional private sentence";
 await input.fill(phrase);await click(page,"Send reply");await expect(input).toHaveValue(phrase);
 await expect(page.locator(".learner-speech .reply")).toHaveText("Hi! What would you like to order?");
 expect(await page.evaluate(()=>practiceAudio.screenLines().join(" "))).not.toContain(phrase);
 await click(page,"Speak my reply");expect(await page.evaluate(()=>window.spoken)).toContainEqual({text:phrase,local:true});
 await openAudioTools(page);await page.locator("#audio-draft").click();expect(await page.evaluate(()=>window.spoken.filter(x=>x.text==="Fictional private sentence").length)).toBe(2);
 await page.evaluate(()=>{window.voiceIsLocal=false;window.spoken=[];});await click(page,"Speak my reply");
 expect(await page.evaluate(()=>window.spoken)).toEqual([]);await expect(page.locator("#audio-quick-status")).toContainText("No local English speech voice");
 await page.evaluate(()=>{window.voiceIsLocal=true;window.spoken=[];});await click(page,"Mute sound");await click(page,"Speak my reply");expect(await page.evaluate(()=>window.spoken)).toEqual([]);await click(page,"Unmute sound");
 await click(page,"Take a break");await expect(input).toHaveCount(0);await click(page,"Keep talking");await expect(input).toBeVisible();await expect(input).toHaveValue(phrase);
 await click(page,"Play settings");await page.getByLabel("Allow motion").uncheck();await click(page,"Close play settings");await expect(input).toHaveValue(phrase);
 expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain(phrase);
 await click(page,"Clear my reply");await expect(input).toBeFocused();await expect(input).toHaveValue("");
 await input.fill("I'd like a sandwich, please.");await click(page,"Send reply");await expect(page.locator(".learner-speech .reply")).toHaveText("A sandwich. Would you like a drink with that?");
 await page.getByText("Use your own words (optional)",{exact:true}).click();await expect(input).toHaveValue("");await input.fill(phrase);
 await click(page,"Leave conversation");await click(page,"Visit the café");await page.getByText("Use your own words (optional)",{exact:true}).click();await expect(input).toHaveValue("");
});

for(const width of [390,1440]){
 test("audio tools are optional near navigation and settings preserve the activity at "+width,async({page,browserName})=>{
  await page.setViewportSize({width,height:width===390?844:936});await page.emulateMedia({reducedMotion:"reduce"});await begin(page);
  const disclosure=page.locator("#play-audio-disclosure"),summary=disclosure.locator("summary");
  await expect(disclosure).not.toHaveAttribute("open");await expect(page.locator("#audio-quick")).toBeHidden();
  expect(await page.evaluate(()=>!!(document.querySelector("#play-audio-tools").compareDocumentPosition(document.querySelector("#screen"))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(summary).toBeVisible();expect(await summary.evaluate(n=>n.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
  await page.getByText("Use your own words (optional)",{exact:true}).click();const input=page.getByLabel("Your own reply");await input.fill("Fictional reply");
  await summary.focus();await page.keyboard.press("Enter");await expect(disclosure).toHaveAttribute("open");await expect(page.locator("#audio-draft")).toBeVisible();
  await geometry(disclosure.locator("button"));
  if(browserName==="chromium"){await summary.evaluate(n=>n.scrollIntoView({block:"start"}));await screenshot(page,"audio-tools-"+width);}
  await click(page,"Audio settings");await expect(disclosure).toBeHidden();await expect(page.getByRole("heading",{name:"Audio settings",exact:true})).toBeFocused();
  if(browserName==="chromium")await screenshot(page,"settings-"+width);
  await click(page,"Back to activity");await expect(disclosure).toHaveAttribute("open");await expect(input).toHaveValue("Fictional reply");
  await summary.click();await expect(disclosure).not.toHaveAttribute("open");await expect(page.locator("#audio-quick")).toBeHidden();
  await input.scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  if(browserName==="chromium")await screenshot(page,"clean-bottom-"+width);
  expect(await fit(page)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 });
}
