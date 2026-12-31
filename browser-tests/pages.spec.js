/** Pages: the menu and tools stay put, Home fits on a phone, and four pictures with the rest under See more. */
const {test,expect}=require("@playwright/test");
const {openSettings,seeMore}=require("./frame-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Finds a button by its name. */
const control=(root,name)=>root.getByRole("button",{name,exact:true});
/** Presses a button by its name. */
const press=(root,name)=>control(root,name).click();

/** Opens a page from the main menu, the way someone would. */
const menu=(page,key)=>page.locator('.main-menu [data-page="'+key+'"]').click();
/** Opens any page of the main menu, also the smaller ones. */
const show=(page,key)=>page.evaluate(k=>mainPages.show(k),key);
/** The title of the page. */
const title=page=>page.locator("#screen-title");
/** Whether the page is no wider than the screen. */
const fits=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);

for(const width of [320,390,768,1280]) test("the menu and the tools stay in one place on every page and inside activities at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto(url);
  await expect(page.locator(".main-menu button")).toHaveText(["Home","My day","Practice","Play","Talk"]);
  await expect(page.locator(".header-tools button")).toHaveText(["Find","Listen","Quiet","Settings"]);
  /** Where each menu button is and how large. */
  const at=()=>page.evaluate(()=>[...document.querySelectorAll(".main-menu button")].map(b=>{ const r=b.getBoundingClientRect(); return [r.left,r.top,r.width,r.height].map(Math.round); }));
  const first=await at();
  for(const [,top,w,h] of first){ expect(Math.min(w,h)).toBeGreaterThanOrEqual(48); if(width<700) expect(top).toBeGreaterThan(740); else expect(top).toBeLessThan(110); }
  for(const key of await page.evaluate(()=>mainPages.keys())){
    await show(page,key);
    expect(await at(),key).toEqual(first);
    expect(await fits(page),key).toBe(true);
  }
  for(const open of ["dayWorkspace.openMyDay()","openTownWalk()","openRecreation('photo')","openDaily('laundry',false)"]){
    await page.evaluate(code=>({ "dayWorkspace.openMyDay()":()=>dayWorkspace.openMyDay(), "openTownWalk()":()=>openTownWalk(), "openRecreation('photo')":()=>openRecreation("photo"), "openDaily('laundry',false)":()=>openDaily("laundry",false) })[code](),open);
    await page.evaluate(()=>scrollTo(0,0));
    expect(await at(),open).toEqual(first);
  }
});

test("Home has five main choices, and they fit on one phone screen",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await expect(page.locator("#screen .page-tile")).toHaveText(["Practice","Play","Go to town","Pick something for me"]);
  await expect(page.locator(".now-strip-main")).toContainText("Get dressed");
  const room=await page.evaluate(()=>({tiles:[...document.querySelectorAll("#screen .page-tile")].pop().getBoundingClientRect().bottom,more:document.querySelector("#screen .page-more>summary").getBoundingClientRect().bottom,menu:document.querySelector(".main-menu").getBoundingClientRect().top}));
  expect(room.tiles).toBeLessThan(room.menu);
  expect(room.more).toBeLessThan(room.menu+4);
  // What isn't a main choice waits under See more, and is only drawn when someone asks.
  await expect(page.locator(".page-more-body>*")).toHaveCount(0);
  await expect(page.locator(".page-more>summary")).toHaveText("See more");
  await seeMore(page);
  await expect(page.getByRole("region",{name:"This week in town"})).toBeVisible();
  await expect(control(page,"Customize my avatar")).toBeVisible();
});

test("a page shows four pictures, and everything on it opens",async({page})=>{
  test.setTimeout(240000);
  const errors=[]; page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url);
  const pictures=page.locator("#screen .page-tile");
  for(const key of (await page.evaluate(()=>mainPages.keys())).filter(k=>k!=="all")){ await show(page,key); await expect(pictures,key).toHaveCount(4); }
  /** Opens every page and each of its pictures, noting any that fail. */
  const wrong=await page.evaluate(async()=>{
    const bad=[], wait=ms=>new Promise(done=>setTimeout(done,ms)), clear=()=>document.querySelectorAll("dialog[open]").forEach(d=>d.close());
    for(const topic of pageTopics.all){
      mainPages.show(topic.id);
      for(const item of topic.tiles){
        const id=pageTopics.idOf(item);
        clear(); mainPages.show(topic.id);
        const more=document.querySelector("#screen .page-more"); if(more){ more.open=true; await wait(30); }
        const tile=document.querySelector('#screen .page-tile[data-tile="'+id+'"]');
        if(!tile){ bad.push(topic.id+"/"+id+" is missing"); continue; }
        tile.click();
        let opened=false;
        for(let i=0;i<80&&!opened;i++){ await wait(50); opened=!!document.querySelector("dialog[open]")||mode!=="home"; }
        if(!opened) bad.push(topic.id+"/"+id+" opened nothing");
      }
    }
    clear();
    return bad;
  });
  expect(wrong).toEqual([]);
  expect(errors).toEqual([]);
});

test("activities that are close to each other have names of their own, the same on the tile and on the screen",async({page})=>{
  await page.goto(url);
  const seen=[];
  for(const [topic,id] of [["hobbies","music-maker"],["hobbies","music"],["make","paint"],["make","art-studio"],["pets","my-garden"],["pets","garden-beds"],["pets","pet-school"],["pets","pet-play"],["pets","pet-room"]]){
    await page.evaluate(()=>document.querySelectorAll("dialog[open]").forEach(d=>d.close()));
    await show(page,topic); await seeMore(page);
    const tile=page.locator('#screen .page-tile[data-tile="'+id+'"]'), name=(await tile.locator("strong").textContent()).trim();
    seen.push(name); await tile.click();
    await expect(page.locator("dialog[open]>.audio-tools-header h2, body:not(:has(dialog[open])) #screen-title"),id).toHaveText(name);
  }
  expect(new Set(seen).size).toBe(seen.length);
});

test("Back goes up one page, and out of an activity to the page it was opened from",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  const back=page.locator("#back-page");
  await expect(back).toBeHidden();
  await menu(page,"practice");
  await expect(title(page)).toHaveText("Practice");
  await expect(title(page)).toBeFocused();
  await expect(back).toBeHidden();
  await press(page,"At home");
  await expect(title(page)).toHaveText("At home");
  await expect(back).toHaveAccessibleName("Back to Practice");
  // A window closes on the picture it was opened from.
  await expect(control(page,"Recipes")).toHaveCount(0);
  await seeMore(page);
  await press(page,"Recipes");
  await expect(page.getByRole("dialog",{name:"Recipes"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(control(page,"Recipes")).toBeFocused();
  // A full-page activity has Back and Pause above it.
  await press(page,"Do laundry");
  await expect(back).toHaveAccessibleName("Back to At home");
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  await expect(back).toBeInViewport({ratio:1});
  await expect(control(page,"Pause practice")).toBeVisible();
  await back.click();
  await expect(title(page)).toHaveText("At home");
  await expect(control(page,"Pause practice")).toBeHidden();
  // See more is still open for someone who comes back, and starts closed after the menu.
  await expect(control(page,"Do laundry")).toBeVisible();
  await back.click();
  await expect(title(page)).toHaveText("Practice");
  await expect(control(page,"My rights")).toHaveCount(0);
  await menu(page,"practice"); await press(page,"At home");
  await expect(control(page,"Do laundry")).toHaveCount(0);
  // Town goes back to where it was opened from.
  await menu(page,"play"); await seeMore(page); await press(page,"Go to town");
  await expect(back).toHaveAccessibleName("Back to Play");
  await menu(page,"home"); await press(page,"Go to town");
  await expect(back).toHaveAccessibleName("Back to Home");
  // The steps of an activity go back to My day.
  await menu(page,"day");
  await expect(back).toBeHidden();
  await page.locator(".vs-card").first().getByRole("button",{name:"Show steps"}).click();
  await expect(back).toHaveAccessibleName("Back to My day");
  await back.click();
  await expect(title(page)).toHaveText("My day");
});

test("the phone's own Back button moves through the pages and closes a window first",async({page})=>{
  await page.goto(url);
  await menu(page,"practice");
  await press(page,"Health and safety");
  await press(page,"My calm plan");
  await expect(page.getByRole("dialog",{name:"My calm plan"})).toBeVisible();
  await page.evaluate(()=>history.back());
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(title(page)).toHaveText("Health and safety");
  await page.evaluate(()=>history.back());
  await expect(title(page)).toHaveText("Practice");
  await menu(page,"day");
  await expect(title(page)).toHaveText("My day");
  await page.evaluate(()=>history.back());
  await expect(title(page)).toHaveText("Practice");
  await page.evaluate(()=>history.back());
  await expect(page.locator("#home")).toHaveAttribute("aria-current","page");
  await expect(page.locator(".now-strip")).toBeVisible();
});

test("the menu says where you are, for the page and for what is inside it",async({page})=>{
  await page.goto(url);
  /** Which menu button says "you are here". */
  const here=()=>page.locator(".main-menu [aria-current=page]").evaluateAll(list=>list.map(b=>b.dataset.page));
  for(const [key,expected] of [["home","home"],["practice","practice"],["money","practice"],["play","play"],["make","play"]]){ await show(page,key); expect(await here(),key).toEqual([expected]); }
  await menu(page,"day");
  expect(await here()).toEqual(["day"]);
  await show(page,"make"); await page.evaluate(()=>openPersonal("apartment"));
  expect(await here()).toEqual(["play"]);
});

test("someone can keep the long list as their Home",async({page})=>{
  await page.goto(url);
  await openSettings(page);
  await page.getByLabel("Home shows everything in one long list",{exact:true}).check();
  await page.keyboard.press("Escape");
  await expect(title(page)).toHaveText("Everything");
  await page.reload();
  await expect(title(page)).toHaveText("Everything");
  await menu(page,"play"); await menu(page,"home");
  await expect(title(page)).toHaveText("Everything");
  await expect(page.locator("#home")).toHaveAttribute("aria-current","page");
  await openSettings(page);
  await page.getByLabel("Home shows everything in one long list",{exact:true}).uncheck();
  await page.keyboard.press("Escape");
  await expect(page.locator(".now-strip")).toBeVisible();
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
for(const [entry,exit] of [["Staff practice","Close Staff practice"],["Audio settings","Close"],["Settings","Close settings"],["Open talk board","Close talk board"]]){
  test(entry+" supports backdrop, X and Escape with focus return",async({page})=>{
    await page.goto(url);
    if(entry==="Staff practice") await press(page,"For staff and supporters");
    if(entry==="Audio settings") await page.getByText("Sound tools",{exact:true}).click();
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
  await page.getByText("Sound tools",{exact:true}).click();
  await press(page,"Audio settings");
  const target=control(page,"Go to town");
  await target.evaluate(node=>new Promise(resolve=>{
    const dialog=document.querySelector("#audio-tools");
    dialog.addEventListener("close",()=>resolve(),{once:true});
    dialog.close();
    node.focus();
  }));
  await expect(target).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(title(page)).toHaveText("Town");
});

/** Measures the buttons in a row of tabs or in the menu: big enough, nothing cut off. Returns the size of their letters. */
async function letters(bar,count) {
  const controls=bar.getByRole("button");
  await expect(controls).toHaveCount(count);
  const sizes=await controls.evaluateAll(items=>items.map(item=>{
    const box=item.getBoundingClientRect();
    return {label:item.textContent,width:box.width,height:box.height,font:parseFloat(getComputedStyle(item).fontSize),clipped:item.scrollWidth>item.clientWidth+1||item.scrollHeight>item.clientHeight+1};
  }));
  for(const item of sizes) {
    expect(Math.min(item.width,item.height),item.label).toBeGreaterThanOrEqual(48);
    expect(item.clipped,item.label).toBe(false);
  }
  return sizes.map(item=>item.font);
}
for(const width of [320,390,768,1280]) test("the menu, the tools and tabs grow with larger text at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto(url);
  const bars=[[page.locator(".main-menu"),5],[page.locator(".header-tools"),4]], normal=[];
  for(const [bar,count] of bars) normal.push(await letters(bar,count));
  await page.evaluate(()=>document.getElementById("large").click());
  for(const [i,[bar,count]] of bars.entries()) (await letters(bar,count)).forEach((size,at)=>expect(size).toBeGreaterThan(normal[i][at]));
  await press(page,"For staff and supporters");
  await press(page,"Staff practice");
  // The window grows out of its tile. Measure once it has arrived.
  await page.getByRole("dialog").evaluate(d=>Promise.all(d.getAnimations().map(a=>a.finished)));
  await letters(page.getByRole("group",{name:"Staff tools"}),2);
  const dialog=page.getByRole("dialog");
  expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
  expect(await fits(page)).toBe(true);
});
test("arrow keys move along tabs, and nothing changes until one is pressed",async({page})=>{
  await page.goto(url);
  await menu(page,"day");
  const full=control(page,"Schedule"), pair=control(page,"First, then");
  await full.focus();
  await page.keyboard.press("ArrowRight");
  await expect(pair).toBeFocused();
  await expect(full).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("Enter");
  await expect(pair).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("End");
  await expect(control(page,"One at a time")).toBeFocused();
  await page.keyboard.press("Home");
  await page.keyboard.press("Space");
  const card=page.locator('.vs-card[data-activity="get-dressed"]');
  const done=control(card,"Done");
  await expect(done).toHaveAccessibleDescription("Get dressed");
  await done.click();
  await expect(control(card,"Undo")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(control(card,"Done")).toBeFocused();
});

for(const width of [320,768,1280]) test("picture tiles are one size, sit in the middle and cut off no words at "+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto(url);
  await expect(page.locator(".town-hero-scene")).toBeVisible();
  for(const large of [false,true]){
    if(large) await page.evaluate(()=>document.getElementById("large").click());
    for(const key of ["home","practice","play","town","at-home","money","getting-help","staff"]){
      await show(page,key);
      if(key!=="staff") await seeMore(page);
      /** Groups the page's tiles into rows by position and checks their labels. */
      const rows=await page.evaluate(()=>{
        const box=document.querySelector("#screen .page-tiles").getBoundingClientRect(), rows={}, out=[];
        for(const item of document.querySelectorAll("#screen .page-tile")){
          const label=item.querySelector(".launch-label"), b=item.getBoundingClientRect(), t=label.getBoundingClientRect();
          if(t.bottom>b.bottom+1||label.scrollWidth>label.clientWidth+1) out.push(item.textContent+" is cut off");
          (rows[Math.round(b.top)]||=[]).push(b);
        }
        const all=Object.values(rows).flat();
        if(Math.max(...all.map(b=>b.width))-Math.min(...all.map(b=>b.width))>2) out.push("not one size");
        for(const list of Object.values(rows)) if(Math.abs((list[0].left-box.left)-(box.right-list.at(-1).right))>3) out.push("a row is not in the middle");
        return out;
      });
      expect(rows,key+(large?" larger":"")).toEqual([]);
      expect(await fits(page)).toBe(true);
    }
  }
  await show(page,"home");
  await openSettings(page);
  await press(page,"Simplify scenery");
  await expect(page.locator(".town-hero-scene")).toBeHidden();
});

/** Exercise live routes at phone, landscape, tablet and desktop sizes without
 * hiding overflow. Report the actual controls that spill or clip. */
for(const [width,height,large] of [[320,640,true],[390,844,false],[844,390,false],[768,1024,true],[1280,800,false]]){
 test("site-wide responsive controls "+width+"x"+height,async({page})=>{
  test.setTimeout(90000);
  await page.setViewportSize({width,height});
  await page.goto(url);
  if(large) await page.evaluate(()=>document.getElementById("large").click());
  await page.getByText("Sound tools",{exact:true}).click();
  const issues=[];
  /** Lists what is too wide or too small on the open screen: the page, the window and each control. */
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
  for(const name of ["Open talk board","Settings","Audio settings","Quiet space"]){
   await press(page,name);
   await inspect(name);
   await page.keyboard.press("Escape");
  }
  await menu(page,"day");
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
  await menu(page,"home");
  for(const key of await page.evaluate(()=>mainPages.keys())){
   await show(page,key);
   for(const more of await page.locator("#screen .page-more>summary").all()) await more.click();
   await inspect(key);
  }
  await show(page,"practice");
  await seeMore(page);
  await press(page,"Everyday lessons");
  await press(dialog,"Daily living");
  await inspect("Everyday lessons");
  await page.keyboard.press("Escape");
  await show(page,"staff");
  await press(page,"Staff lessons");
  await press(dialog,"Safety at work");
  await inspect("Staff lessons");
  await page.keyboard.press("Escape");
  await press(page,"Staff practice");
  for(const tab of ["Documentation","Training"]){
    await press(dialog,tab);
    await inspect(tab);
  }
  await page.keyboard.press("Escape");
  await show(page,"all");
  for(const name of ["Start playing","Customize my avatar","Explore the town","Visit the café","Talk with Morgan","Make a café snack","Go grocery shopping","Play with a pet"]){
    await press(page,name);
    await inspect(name);
    await page.locator("#back-page").click();
  }
  expect(issues).toEqual([]);
 });
}

for (const width of [320,768,1280]) test("fewer pictures keeps activity names and AAC symbols at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto(url);
  await openSettings(page);
  await page.getByLabel("Fewer pictures",{exact:true}).check();
  await page.keyboard.press("Escape");
  await expect(page.locator(".town-hero-scene")).toBeHidden();
  for(const key of ["home","practice","at-home","play"]){
    await show(page,key);
    await expect(page.locator(".launch-figure:visible")).toHaveCount(0);
    expect(await page.locator("#screen .page-tile strong:visible").count()).toBeGreaterThan(3);
  }
  await press(page,"Open talk board");
  await expect(page.locator(".talk-pic:visible")).toHaveCount(62);
  await page.keyboard.press("Escape");
  await openSettings(page);
  await page.getByLabel("Fewer pictures",{exact:true}).uncheck();
  await page.keyboard.press("Escape");
  await menu(page,"home");
  await expect(page.locator(".town-hero-scene")).toBeVisible();
  expect(await fits(page)).toBe(true);
});

test("the long list shows places as pictures, drawn only as they come near the screen",async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto(url+"#go=page:all");
  // A drawn scene is built when its box comes near the screen. A poster is a file, and the browser fetches it then.
  const pictures=page.locator("#screen .picture-tile svg.picture-scene");
  await page.waitForTimeout(400);
  const early=await pictures.count(), all=await page.locator("#screen .picture-tile .picture-figure").count();
  expect(all).toBeGreaterThan(40);
  expect(early).toBeLessThan(12);
  expect(await page.locator("#screen .picture-tile img.poster").evaluateAll(list=>list.length>20&&list.every(img=>img.loading==="lazy"))).toBe(true);
  await page.locator(".picture-row-lead").scrollIntoViewIfNeeded();
  await expect(page.locator(".picture-row-lead .picture-scene")).toHaveCount(2);
  await page.locator(".world-quick-grid").scrollIntoViewIfNeeded();
  await expect(page.locator(".world-quick-grid .picture-scene")).toHaveCount(3);
  await expect(page.locator(".street-place .picture-scene").first()).toBeAttached();
  await press(page,"Pharmacy");
  await expect(page.getByRole("dialog",{name:"Pharmacy"})).toBeVisible();
});

test("a window has the picture and the color of the tile that opened it, and Settings has a plain dark bar",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url+"#go=page:games");
  const tile=page.locator('#screen [data-tile="memory"]'), color=await tile.evaluate(b=>getComputedStyle(b).backgroundColor);
  await tile.click();
  const bar=page.getByRole("dialog",{name:"Memory match"}).locator(".audio-tools-header");
  await expect(bar.locator(".window-poster")).toBeVisible();
  expect(await bar.locator(".window-poster").evaluate(img=>img.getAttribute("src"))).toBe("src/posters/memory.svg");
  // The window may still be on its way in, but its color doesn't change.
  expect(await bar.evaluate(b=>getComputedStyle(b).backgroundColor)).toBe(color);
  // The bar reaches the edges of the window.
  const [edge,box]=await bar.evaluate(b=>[b,b.parentElement].map(n=>{ const r=n.getBoundingClientRect(); return [r.left,r.right,r.top]; }));
  for(const [i,at] of edge.entries()) expect(Math.abs(at-box[i])).toBeLessThan(3);
  await page.keyboard.press("Escape");
  await openSettings(page);
  await expect(page.locator("dialog[open]>.audio-tools-header .window-poster")).toHaveCount(0);
});
