"use strict";
const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
const url="http://127.0.0.1:8000/";
async function screenshot(page,name){
 const encoded=(await page.screenshot({type:"jpeg",quality:65})).toString("base64");
 for(let i=0;i<encoded.length;i+=10000)console.log("PW_REFINEMENT_IMAGE "+name+" "+(i/10000)+" "+encoded.slice(i,i+10000));
}
async function wordsThatWrap(page){
 return page.locator('nav[aria-label="Practice modes"]').evaluate(nav=>{
  const broken=[];
  for(const button of nav.querySelectorAll("button")){
   const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);let node;
   while((node=walker.nextNode())){
    const re=/\S+/g;let match;
    while((match=re.exec(node.data))){
     const range=document.createRange();range.setStart(node,match.index);range.setEnd(node,match.index+match[0].length);
     if(range.getClientRects().length>1)broken.push(match[0]);
    }
   }
   if(button.scrollWidth>button.clientWidth+1)broken.push("overflow: "+button.textContent.trim());
  }
  return broken;
 });
}
for(const width of [320,390,430,768,1024,1440]){
 test("navigation, settings and readable geometry at "+width,async({page})=>{
  await page.setViewportSize({width,height:width<700?844:936});
  await page.emulateMedia({reducedMotion:"reduce"});await page.goto(url);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await wordsThatWrap(page)).toEqual([]);
  if(width<=430)expect(await page.locator("header").evaluate(n=>n.getBoundingClientRect().height)).toBeLessThanOrEqual(72);
  await expect(page.getByRole("button",{name:"Talk: communication tools",exact:true})).toHaveText("Talk");
  await expect(page.getByRole("button",{name:"Mute sound",exact:true})).toBeVisible();
  if([390,1440].includes(width))await screenshot(page,"home-"+width);
  await page.getByRole("button",{name:"Audio settings",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Audio settings",exact:true})).toBeFocused();
  await expect(page.getByLabel("Activity sounds",{exact:true})).toBeVisible();
  await expect(page.getByLabel("Read focused controls",{exact:true})).toBeVisible();
  const checkGeometry=await page.locator('#audio-tools input[type="checkbox"]').evaluateAll(inputs=>inputs.map(input=>{
   const label=input.closest("label").getBoundingClientRect(),box=input.getBoundingClientRect();
   return {labelHeight:label.height,width:box.width,height:box.height,offset:Math.abs((box.top+box.height/2)-(label.top+label.height/2))};
  }));
  for(const item of checkGeometry){expect(item.labelHeight).toBeGreaterThanOrEqual(48);expect(item.width).toBeGreaterThanOrEqual(24);expect(item.height).toBeGreaterThanOrEqual(24);expect(item.offset).toBeLessThanOrEqual(2);}
  await expect(page.locator("#audio-diagnostics")).not.toHaveAttribute("open");
  await expect(page.getByText("Your own words need an installed local voice. The system voice may process game dialogue online.",{exact:true})).toBeVisible();
  if([390,1440].includes(width))await screenshot(page,"settings-"+width);
  await page.getByText("Voice tests and technical details",{exact:true}).click();
  await expect(page.getByRole("button",{name:"Test recorded voice",exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Back to activity",exact:true}).click();
  await expect(page.getByRole("button",{name:"Audio settings",exact:true})).toBeFocused();
  await page.getByRole("button",{name:"Play settings",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Play settings",exact:true})).toBeFocused();
  await page.getByLabel("Allow motion",{exact:true}).uncheck();
  await expect(page.locator("body")).toHaveClass(/no-play-motion/);
  if([390,1440].includes(width))await screenshot(page,"play-settings-"+width);
  await page.getByRole("button",{name:"Close play settings",exact:true}).click();
  await expect(page.getByRole("button",{name:"Play settings",exact:true})).toBeFocused();
  await page.getByLabel("Larger text").check();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await wordsThatWrap(page)).toEqual([]);
 });
}
for(const width of [390,1440]){
 test("avatar swatches speak neutral option identifiers at "+width,async({page})=>{
  await page.setViewportSize({width,height:width<700?844:936});
  await page.addInitScript(()=>{
   window.spoken=[];
   const s=new EventTarget();
   Object.assign(s,{getVoices:()=>[{localService:true,lang:"en-US",voiceURI:"local",name:"Local"}],speak:u=>{window.spoken.push(u.text);u.onend?.();},cancel(){}});
   Object.defineProperty(window,"speechSynthesis",{value:s});
   window.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};
  });
  await page.goto(url);await page.getByRole("button",{name:"Audio settings",exact:true}).click();
  await page.getByLabel("Read focused controls").check();
  await page.getByLabel("Speak scan and status messages").check();
  await page.getByRole("button",{name:"Back to activity",exact:true}).click();
  await page.getByRole("button",{name:"Customize my avatar",exact:true}).click();
  for(const category of ["Skin tone","Hair color","Eye color","Clothing color"]){
   await page.getByRole("button",{name:category,exact:true}).click();
   const buttons=page.locator(".avatar-swatch-option");const n=await buttons.count();expect(n).toBeGreaterThan(1);
   for(let i=0;i<n;i++){
    const option=buttons.nth(i),name=category+" option "+(i+1);
    await expect(option).toHaveAccessibleName(name);await expect(option).toHaveText("");
    await page.evaluate(()=>window.spoken=[]);await option.focus();
    expect((await page.evaluate(()=>window.spoken)).join(" ")).toContain(name);
    await option.click();await expect(option).toHaveAttribute("aria-pressed","true");
    await expect(page.locator(".avatar-editor-choices [aria-live]")).toHaveText("Selected: "+name);
   }
  }
  await page.getByRole("button",{name:"Skin tone",exact:true}).click();
  for(let i=0;i<9;i++)await page.getByRole("button",{name:"Next board control",exact:true}).click();
  await expect(page.locator(".avatar-swatch-option.scan-target")).toHaveAccessibleName("Skin tone option 1");
  await expect(page.locator("#announcement")).toContainText("Selected: Skin tone option 1");
  const lines=(await page.evaluate(()=>practiceAudio.screenLines())).join(" ");
  expect(lines).toContain("Skin tone option 1");expect(lines).not.toMatch(/deep brown|warm brown|blond|purple/i);
  await page.locator(".avatar-editor-choices").scrollIntoViewIfNeeded();await screenshot(page,"avatar-"+width);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 });
}
test("manual spoken scanning can reach and activate the diagnostic disclosure",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Audio settings",exact:true}).click();
 const next=page.getByRole("button",{name:"Next spoken control",exact:true});
 for(let i=0;i<40;i++){
  await next.click();
  if(await page.locator("#audio-diagnostics > summary").evaluate(n=>n.classList.contains("audio-scan-target")))break;
 }
 await expect(page.locator("#audio-diagnostics > summary")).toHaveClass(/audio-scan-target/);
 await page.getByRole("button",{name:"Activate spoken control",exact:true}).click();
 await expect(page.locator("#audio-diagnostics")).toHaveAttribute("open");
 await expect(page.getByRole("button",{name:"Test system voice",exact:true})).toBeVisible();
});

test("changing play settings on staff home does not clear a communication draft",async({page})=>{
 await page.goto(url);await page.getByRole("button",{name:"Staff training",exact:true}).click();
 await page.getByRole("button",{name:"Talk: communication tools",exact:true}).click();
 await page.locator("#shared-aac").getByRole("button",{name:"help",exact:true}).click();
 await page.getByRole("button",{name:"Close communication tools",exact:true}).click();
 await page.getByRole("button",{name:"Play settings",exact:true}).click();
 await page.getByLabel("Allow motion",{exact:true}).uncheck();
 await expect(page.getByRole("heading",{name:"Staff training",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Close play settings",exact:true}).click();
 await page.getByRole("button",{name:"Talk: communication tools",exact:true}).click();
 await expect(page.locator("#shared-aac .world-message")).toHaveText("help");
});
