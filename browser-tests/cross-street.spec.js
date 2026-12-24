/** Follow the actual touch areas and the folded keyboard controls through a crossing. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"});
const round=["stop","press","wait","left","right","left","check","go","left","right","left","go"];

test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.locator("#screen .page-tile").first().waitFor();
  await page.waitForFunction(()=>typeof openCrossStreet==="function");
  expect(await routes.open(page,"tile:cross-street")).toBe(true);
});

test("touch the curb and cross at a quiet corner on a phone",async ({page})=>{
  const screen=page.locator("dialog.cross-street[open]");
  for(const id of round){
    const area=screen.locator('[data-tap="'+id+'"]');
    await area.scrollIntoViewIfNeeded();
    await expect(area).toBeInViewport({ratio:1});
    const box=await area.boundingBox();
    expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
    await area.tap();
    if(id==="press"){
      await screen.locator('[data-tap="go"]').tap();
      await expect(screen.locator(".hobby-say")).toHaveText("The hand is lit. We wait.");
    }
  }
  await expect(screen.locator(".hobby-say")).toHaveText("You are on the other side.");
});

test("use only the keyboard through all four crossings",async ({page})=>{
  const keys=page.locator("dialog.cross-street[open] .hobby-keys");
  const summary=keys.locator("summary");
  await summary.focus();
  if(!await keys.evaluate(k=>k.open)) await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  for(let index=0; index<4; index++){
    const actions=round.slice();
    if(index===2) actions.splice(7,0,"wait");
    if(index<3) actions.push("next");
    for(const id of actions){
      const target=keys.locator('[data-action="'+id+'"]');
      if(!await target.evaluate(b=>b===document.activeElement))
        await page.keyboard.press(id==="right"?"Tab":"Shift+Tab");
      await expect(target).toBeFocused();
      await page.keyboard.press("Enter");
    }
  }
  await expect(page.locator("dialog.cross-street[open] .hobby-say")).toContainText("This is practice.");
  await expect(page.locator(".cross-street .kit-sources a")).toHaveAttribute("href",/nhtsa\.gov/);
});
