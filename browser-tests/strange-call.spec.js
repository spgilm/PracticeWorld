/** A strange call by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openStrangeCall==="function");
  expect(await routes.open(page,"tile:strange-call")).toBe(true);
});

test("A strange call on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.strange-call[open]"), say=screen.locator(".hobby-say");
  /** Taps each picture area in turn (ids separated by spaces), checking first that it is on screen, at least 44 pixels and its words fit. */
  async function tap(ids){
    for(const id of ids.split(" ")){
      const area=screen.locator('[data-tap="'+id+'"]');
      await area.scrollIntoViewIfNeeded();
      await expect(area).toBeInViewport({ratio:1});
      const box=await area.boundingBox();
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
      // Check actual rendered type as well as the drawing tool’s conservative estimate.
      const inset=await area.evaluate(g=>{
        const text=g.querySelector("text");
        return (text.previousElementSibling.getBBox().width-text.getComputedTextLength())/2;
      });
      expect(inset).toBeGreaterThanOrEqual(5);
      await area.tap();
    }
  }
  await tap("answer tell");
  await expect(say).toContainText("PIN private");
  await tap("hang back");
  await expect(say).toContainText("number on your card");
  await tap("card next buy");
  await expect(say).toContainText("real prize costs nothing");
  await tap("delete block next trust bank");
  await expect(say).toContainText("new card");
  await tap("wallet");
  await expect(say).toContainText("right thing");
  await expect(screen.getByRole("button",{name:"A message asks for my card number"})).toBeVisible();
  await expect(screen.locator('a[href^="tel:"],a[href^="sms:"],input,textarea')).toHaveCount(0);
  await tap("next answer hang stop");
  await expect(say).toContainText("call is over");
});

test("A strange call by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.strange-call[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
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
      await expect(screen.locator(".hobby-stage [data-focus]")).toHaveCount(1);
      await expect(screen.locator(".hobby-stage [data-focus]")).toHaveAttribute("data-focus",id);
      await page.keyboard.press("Enter");
    }
  }
  await press("let");
  await expect(say).toContainText("leaves a message");
  await press("next show help next bank later wallet next");
  await expect(keys.getByRole("button",{name:"Answer"})).toBeFocused();
  await press("answer ask back card");
  await expect(say).toContainText("trick");
});
