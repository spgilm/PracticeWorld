/** The guided visit for people looking at the project, and windows that open from the tile that was tapped (items 101 and 105). */
const {test,expect}=require("@playwright/test");
const {AxeBuilder}=require("@axe-core/playwright");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("the visit opens eight real screens with the keyboard alone and links to the code",async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:390,height:844});
  await page.goto(url+"#go=visit");
  const card=page.getByRole("region",{name:"Guided visit"});
  const seen=["#screen .town-hero","dialog.skills-practice","dialog.first-shift","#shared-aac","#screen svg","dialog.staff-academy","#play-preferences","#screen .town-hero"];
  for(let i=0;i<8;i++){
    await expect(card).toContainText("Stop "+(i+1)+" of 8");
    await expect(card.getByRole("heading")).toBeFocused();
    await expect(page.locator(seen[i]).first()).toBeVisible();
    // Each stop starts at its top. The card used to scroll away what it was talking about.
    await expect.poll(()=>page.evaluate(()=>{ const d=[...document.querySelectorAll("dialog[open]")].pop(); return Math.round(d?d.scrollTop:scrollY); }),"stop "+(i+1)).toBe(0);
    // The card has the width of the phone, and leaves room for what it talks about. It was one letter wide in the story window once.
    const box=await card.boundingBox();
    expect(box.width,"stop "+(i+1)).toBeGreaterThan(320);
    expect(box.y,"stop "+(i+1)).toBeGreaterThan(300);
    expect(box.y+box.height,"stop "+(i+1)).toBeLessThanOrEqual(844);
    await expect(card.getByRole("button",{name:i<7?"Next":"Finish"})).toBeInViewport({ratio:1});
    await expect(card.getByRole("link",{name:"See the code"})).toHaveAttribute("href",/github\.com\/spgilm\/PracticeWorld\/blob\/main\//);
    if(i===1){ const axe=await new AxeBuilder({page}).include(".visit-card").analyze(); expect(axe.violations.map(v=>v.id)).toEqual([]); }
    if(i<7){ await card.getByRole("button",{name:"Next"}).focus(); await page.keyboard.press("Enter"); }
  }
  await expect(card).toContainText(/\d+ unit tests/);
  await card.getByRole("button",{name:"Finish"}).click();
  await expect(card).toHaveCount(0);
});

test("closing a window during the visit keeps the visit going, and it can end early",async({page})=>{
  await page.goto(url+"#go=visit");
  const card=page.getByRole("region",{name:"Guided visit"});
  await card.getByRole("button",{name:"Next"}).click();
  await expect(page.locator("dialog.skills-practice")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toContainText("Stop 2 of 8");
  await card.getByRole("button",{name:"End the visit"}).click();
  await expect(card).toHaveCount(0);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("on a laptop the visit is a low bar, and it waits for the academy in another language",async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.addInitScript(()=>localStorage.setItem("practiceworld.staff-language","ht"));
  await page.goto(url+"#go=visit");
  const card=page.getByRole("region",{name:"Guided visit"});
  for(let stop=1;stop<=8;stop++){
    await expect(card).toContainText("Stop "+stop+" of 8");
    expect((await card.boundingBox()).height,"stop "+stop).toBeLessThan(stop===6?270:215);
    // The card sits in the open window, where it can be used.
    if(stop===6) await expect(page.locator("dialog.staff-academy .visit-card")).toBeVisible();
    if(stop<8) await card.getByRole("button",{name:"Next"}).click();
  }
});

test("a window opens from its tile, and stays still with reduced motion",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(url+"#go=page:people");
  await page.evaluate(()=>{ window.moves=0; const real=HTMLDialogElement.prototype.animate; HTMLDialogElement.prototype.animate=function(...a){ window.moves++; return real.apply(this,a); }; });
  await page.locator('#screen [data-tile="conversations"]').click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  expect(await page.evaluate(()=>window.moves)).toBe(1);
  await page.keyboard.press("Escape");
  await page.evaluate(()=>{ reduceMotion=true; });
  await page.locator('#screen [data-tile="conversations"]').click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  expect(await page.evaluate(()=>window.moves)).toBe(1);
});
