const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
const control=(root,name)=>root.getByRole("button",{name,exact:true});
const press=(root,name)=>control(root,name).click();

for(const width of [360,768,1280]) test("fresh dashboard switches activity pages at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto(url);
  await expect(control(page,"Start playing")).toBeVisible();
  await expect(control(page,"Visit the café")).toBeHidden();
  await expect(control(page,"Staff practice")).toBeHidden();
  for(const [name,entry] of [["Places","Visit the café"],["Play","Grow a garden"],["Skills","Delete saved practice"],["Staff","Staff practice"],["Home","My day"]]){
    await press(page,name);
    await expect(control(page,name)).toHaveAttribute("aria-pressed","true");
    await expect(control(page,entry)).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
test("a support person can reorder the day without marking it done",async({page})=>{
  await page.goto(url);
  await press(page,"My day");
  await press(page,"Change my day");
  await press(page,"Move up Breakfast");
  await expect(control(page,"Move down Breakfast")).toBeFocused();
  await press(page,"Change my day");
  await press(page,"First, then");
  const first=page.locator(".vs-card").first();
  await expect(first).toHaveAttribute("data-activity","breakfast");
  await expect(first.getByRole("heading")).toHaveText("First Breakfast");
  await expect(control(first,"Done")).toBeVisible();
});
for(const [entry,exit] of [["Staff practice","Close Staff practice"],["Audio settings","Close"],["Play preferences","Close preferences"],["Open talk board","Close talk board"]]){
  test(entry+" supports backdrop, X and Escape with focus return",async({page})=>{
    await page.goto(url);
    if(entry==="Staff practice")await press(page,"Staff");
    const dialog=page.getByRole("dialog");
    const trigger=control(page,entry);
    for(const method of ["backdrop","X","Escape"]){
      await trigger.click();
      await expect(control(dialog,exit)).toHaveText("×");
      const rect=await dialog.boundingBox();
      await page.mouse.click(rect.x+5,rect.y+5);
      await expect(dialog).toBeVisible();
      if(method==="backdrop")await page.mouse.click(2,2);
      else if(method==="X")await press(dialog,exit);
      else await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
    }
  });
}

test("a delayed close event cannot steal the next keyboard action",async({page})=>{
  await page.goto(url);
  await press(page,"Audio settings");
  const target=control(page,"Explore the town");
  await target.evaluate(node=>new Promise(resolve=>{
    const dialog=document.querySelector("#audio-tools");
    dialog.addEventListener("close",()=>resolve(),{once:true});
    dialog.close();
    node.focus();
  }));
  await expect(target).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading",{name:"Town · Explore"})).toBeVisible();
});

// Measure rendered text lines, including wrapped labels, against their own button.
async function checkPageLabels(bar,count) {
  const controls=bar.getByRole("button");
  await expect(controls).toHaveCount(count);
  const sizes=await controls.evaluateAll(items=>items.map(item=>{
    const box=item.getBoundingClientRect();
    const range=document.createRange();
    range.selectNodeContents(item);
    const lines=[...range.getClientRects()].filter(r=>r.width>0);
    return {
      label:item.textContent,width:box.width,height:box.height,
      font:parseFloat(getComputedStyle(item).fontSize),
      delta:Math.max(...lines.map(r=>Math.abs(r.left+r.width/2-box.left-box.width/2))),
      clipped:item.scrollWidth>item.clientWidth+1 || item.scrollHeight>item.clientHeight+1,
      lines:lines.length
    };
  }));
  for(const item of sizes) {
    expect(item.lines,item.label).toBeGreaterThan(0);
    expect(item.delta,item.label).toBeLessThan(2);
    expect(Math.min(item.width,item.height),item.label).toBeGreaterThanOrEqual(48);
    expect(item.clipped,item.label).toBe(false);
  }
  return sizes.map(item=>item.font);
}
for(const width of [320,390,768,1280]) test("page labels center and scale at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto(url);
  const bar=page.getByRole("group",{name:"Activity pages"});
  const normal=await checkPageLabels(bar,6);
  await page.getByLabel("Larger text",{exact:true}).check();
  const enlarged=await checkPageLabels(bar,6);
  enlarged.forEach((size,index)=>expect(size).toBeGreaterThan(normal[index]));
  await press(bar,"Staff");
  await press(page,"Staff practice");
  // The window grows out of its tile. Measure once it has arrived.
  await page.getByRole("dialog").evaluate(d=>Promise.all(d.getAnimations().map(a=>a.finished)));
  await checkPageLabels(page.getByRole("group",{name:"Staff tools"}),2);
  const dialog=page.getByRole("dialog");
  expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("keyboard page exploration leaves the selected page unchanged until activation",async({page})=>{
  await page.goto(url);
  const home=control(page,"Home"), places=control(page,"Places");
  await home.focus();
  await page.keyboard.press("ArrowRight");
  await expect(places).toBeFocused();
  await expect(home).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("Enter");
  await expect(places).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("End");
  await expect(control(page,"All activities")).toBeFocused();
  await page.keyboard.press("Home");
  await page.keyboard.press("Space");
  await press(page,"My day");
  const card=page.locator('.vs-card[data-activity="get-dressed"]');
  const done=control(card,"Done");
  await expect(done).toHaveAccessibleDescription("Get dressed");
  await done.click();
  await expect(control(card,"Undo")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(control(card,"Done")).toBeFocused();
});

for(const width of [320,768,1280]) test("illustrated home cards reflow without cutting off labels at "+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto(url);
  const cards=page.locator(".launch-deck button");
  await expect(cards).toHaveCount(4);
  const harbor=page.locator(".town-hero-scene");
  await expect(harbor).toBeVisible();
  expect(await harbor.evaluate(art=>art.getBoundingClientRect().top>=art.parentElement.getBoundingClientRect().top-1)).toBe(true);
  expect(await page.locator("#audio-quick button").evaluateAll(items=>items.every(item=>getComputedStyle(item).textAlign==="center"))).toBe(true);
  for(const large of [false,true]){
    if(large) await page.getByLabel("Larger text",{exact:true}).check();
    const positions=await cards.evaluateAll(items=>items.map(item=>{
      const label=item.querySelector(".launch-label");
      const bounds=item.getBoundingClientRect(),text=label.getBoundingClientRect();
      return {top:bounds.top,inside:text.bottom<=bounds.bottom+1 && label.scrollWidth<=label.clientWidth+1 && bounds.right<=innerWidth};
    }));
    expect(positions.every(item=>item.inside)).toBe(true);
    if(width===1280) expect(new Set(positions.map(p=>p.top)).size).toBe(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await press(page,"Play preferences");
  await press(page,"Simplify scenery");
  await expect(page.locator(".town-hero-scene")).toBeHidden();
});

/** Exercise live routes at phone, landscape, tablet and desktop sizes without
 * hiding overflow. Report the actual controls that spill or clip. */
for(const [width,height,large] of [[320,640,true],[390,844,false],[844,390,false],[768,1024,true],[1280,800,false]]){
 test("site-wide responsive controls "+width+"x"+height,async({page})=>{
  await page.setViewportSize({width,height});
  await page.goto(url);
  if(large) await page.getByLabel("Larger text",{exact:true}).check();
  const issues=[];
  async function inspect(screen){
   const errors=await page.evaluate(()=>{
    const scope=document.querySelector("dialog[open]") || document;
    const result=[];
    if(document.documentElement.scrollWidth>innerWidth+1) result.push("document "+document.documentElement.scrollWidth);
    if(scope!==document && (scope.scrollWidth>scope.clientWidth+1 || scope.getBoundingClientRect().height>innerHeight+1)) result.push("dialog");
    for(const node of scope.querySelectorAll("button, summary, select, textarea, .practice-events label")){
      const rect=node.getBoundingClientRect();
      if(!rect.width || !rect.height) continue;
      const clipped=node.scrollWidth>node.clientWidth+2 || node.scrollHeight>node.clientHeight+2;
      if(rect.left < -1 || rect.right > innerWidth+1 || clipped) result.push([node.className,node.textContent.trim().slice(0,32),Math.round(rect.left),node.clientWidth,node.scrollWidth,node.clientHeight,node.scrollHeight]);
    }
    return result.slice(0,4);
   });
   if(errors.length) issues.push([screen,errors]);
  }
  const dialog=page.getByRole("dialog");
  for(const name of ["Open talk board","Play preferences","Audio settings","Quiet space"]){
   await press(page,name);
   await inspect(name);
   await page.keyboard.press("Escape");
  }
  await press(page,"My day");
  await inspect("My day");
  await press(page,"Change my day");
  await page.locator(".vs-group summary").first().click();
  await inspect("Change my day");
  await press(page,"First, then");
  await page.locator(".vs-card .vs-primary").first().click();
  await press(page,"See all steps");
  await inspect("Steps");
  await press(page,"Help");
  await inspect("Help");
  await page.keyboard.press("Escape");
  await press(page,"Choose a scenario");
  for(const name of ["Places","Play","Skills","Staff","All activities","Home"]){
   await press(page,name);
   await inspect(name);
   if(name==="Skills" || name==="Staff"){
    await press(page,name==="Skills"?"Everyday lessons":"Staff lessons");
    await press(dialog,name==="Skills"?"Daily living":"Workplace safety");
    await inspect(name+" lessons");
    await page.keyboard.press("Escape");
   }
   if(name==="Staff"){
    await press(page,"Staff practice");
    for(const tab of ["Documentation","Training"]){
      await press(dialog,tab);
      await inspect(tab);
    }
    await page.keyboard.press("Escape");
   }
  }
  for(const [section,names] of [
   ["Home",["Start playing","Customize my avatar","Explore the town"]],
   ["Places",["Visit the café","Talk with Morgan","Go bowling","My apartment"]],
   ["Play",["Make a café snack","Grow a garden","Go grocery shopping","Play with a pet"]]
  ]){
   for(const name of names){
    await press(page,section);
    await press(page,name);
    await inspect(name);
    await press(page,"Choose a scenario");
   }
  }
  expect(issues).toEqual([]);
 });
}

for (const width of [320,768,1280]) test("fewer pictures keeps activity names and AAC symbols at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto(url);
  await press(page,"Play preferences");
  await page.getByLabel("Fewer pictures",{exact:true}).check();
  await page.keyboard.press("Escape");
  await expect(page.locator(".town-hero-scene")).toBeHidden();
  await expect(page.locator(".launch-figure:visible")).toHaveCount(0);
  for(const label of ["Start playing","Explore the town","My day","Customize my avatar"])
    await expect(control(page,label)).toBeVisible();
  await press(page,"Places");
  await expect(control(page,"Visit the café")).toBeVisible();
  await expect(page.locator(".world-quick-grid svg:visible")).toHaveCount(0);
  await press(page,"Open talk board");
  await expect(page.locator(".talk-pic:visible")).toHaveCount(62);
  await page.keyboard.press("Escape");
  await press(page,"Play preferences");
  await page.getByLabel("Fewer pictures",{exact:true}).uncheck();
  await page.keyboard.press("Escape");
  await press(page,"Home");
  await expect(page.locator(".town-hero-scene")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("main pages show places as pictures, drawn only as they come near the screen",async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto(url);
  const pictures=page.locator("#screen .picture-tile .picture-scene");
  await expect(page.locator(".town-event-banner .picture-scene")).toBeAttached();
  const early=await pictures.count(), all=await page.locator("#screen .picture-tile .picture-figure").count();
  expect(all).toBeGreaterThan(40);
  expect(early).toBeLessThan(12);
  await page.locator(".picture-row-lead").scrollIntoViewIfNeeded();
  await expect(page.locator(".picture-row-lead .picture-scene")).toHaveCount(2);
  await press(page,"Places");
  await expect(page.locator(".world-quick-grid .picture-scene")).toHaveCount(4);
  await expect(page.locator(".street-place .picture-scene").first()).toBeAttached();
  await press(page,"Pharmacy");
  await expect(page.getByRole("dialog",{name:"Pharmacy"})).toBeVisible();
});
test("the Now card and this week's event sit side by side on a wide screen and stack on a phone",async({page})=>{
  await page.setViewportSize({width:1280,height:900});
  await page.goto(url);
  const boxes=()=>page.evaluate(()=>[".vs-now",".guide-card",".town-event-banner"].map(s=>{ const r=document.querySelector(s).getBoundingClientRect(); return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}; }));
  let [now,gus,event]=await boxes();
  expect(gus.left).toBeGreaterThan(now.right);
  expect(event.left).toBeGreaterThan(now.right);
  expect(event.top).toBeGreaterThanOrEqual(gus.bottom);
  await page.setViewportSize({width:390,height:844});
  [now,gus,event]=await boxes();
  expect(gus.top).toBeGreaterThanOrEqual(now.bottom);
  expect(event.top).toBeGreaterThanOrEqual(gus.bottom);
});
