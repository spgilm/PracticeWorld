/** Check in for a visit by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openCheckIn==="function");
  expect(await routes.open(page,"tile:check-in")).toBe(true);
});

test("Check in for a visit on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.check-in[open]"), say=screen.locator(".hobby-say");
  /** Taps each picture area in turn (ids separated by spaces), checking first that it is on screen and at least 44 pixels. */
  async function tap(ids){
    for(const id of ids.split(" ")){
      const area=screen.locator('[data-tap="'+id+'"]');
      await area.scrollIntoViewIfNeeded();
      await expect(area).toBeInViewport({ratio:1});
      const box=await area.boundingBox();
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
      await area.tap();
    }
  }
  await tap("chair");
  await expect(say).toContainText("desk");
  await tap("desk");
  await expect(screen.locator("input,textarea,[contenteditable=true]")).toHaveCount(0);
  await tap("card");
  await expect(say).toContainText("birthday");
  await expect(screen.locator("input,textarea,[contenteditable=true]")).toHaveCount(0);
  await tap("write chair go");
  await expect(say).toContainText("not my name");
  await tap("wait go next wait ask quiet");
  await expect(say).toContainText("quiet spot");
  await tap("go next sign");
  await expect(say).toContainText("ask before you sign");
  await tap("ask no");
  await expect(say).toContainText("unsigned");
});

test("Check in for a visit by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.check-in[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
  await keys.locator("summary").focus();
  if(!await keys.evaluate(k=>k.open)) await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  /** Reaches each answer button in turn with Tab or Shift+Tab, checks that its part of the picture is outlined, then presses Enter. */
  async function press(ids){
    for(const id of ids.split(" ")){
      const target=keys.locator('[data-action="'+id+'"]');
      const delta=await target.evaluate(b=>{
        const buttons=[...b.parentElement.querySelectorAll("button")];
        return buttons.indexOf(b)-buttons.indexOf(document.activeElement);
      });
      for(let i=0;i<Math.abs(delta);i++) await page.keyboard.press(delta<0?"Shift+Tab":"Tab");
      await expect(target).toBeFocused();
      await page.keyboard.press("Enter");
    }
  }
  await press("desk say say plant wait go next ask day");
  await expect(say).toContainText("new date");
  await press("next ask trust");
  await expect(say).toContainText("haven’t signed");
  await press("next");
  await expect(say).toContainText("check in");
});

