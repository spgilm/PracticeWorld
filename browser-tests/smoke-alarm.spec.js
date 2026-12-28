/** The smoke alarm by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openSmokeAlarm==="function");
  expect(await routes.open(page,"tile:smoke-alarm")).toBe(true);
});

test("The smoke alarm on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.smoke-alarm[open]"), say=screen.locator(".hobby-say");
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
  await tap("battery");
  await expect(say).toContainText("Leave the battery in");
  const player=screen.locator(".hobby-stage [data-player=true]");
  await tap("ears");
  await expect(player.locator(".hands-on-ears")).toBeVisible();
  await expect(screen.locator("[data-tap=out]")).toBeVisible();
  await tap("window next find");
  await expect(say).toContainText("Get out now");
  await tap("things out");
  await expect(screen.locator("[data-tap=call]")).toBeVisible();
  await expect(say).toContainText("No call is made");
  await tap("phone");
  await expect(say).toContainText("Stay outside");
  await expect(say).toContainText("Practice only");
  await tap("call");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("I’m outside. My address is");
  await card.getByRole("button",{name:"Go back"}).tap();
  await tap("next ignore help");
  await expect(say).toContainText("test the alarm together");
  await expect(screen.getByRole("button",{name:"A small fire in a pan"})).toBeVisible();
  await expect(screen.locator('a[href^="tel:"],audio,video')).toHaveCount(0);
  await tap("next");
});

test("The smoke alarm by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.smoke-alarm[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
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
  await press("ears out neighbor");
  await expect(say).toContainText("Your neighbor calls");
  await press("next things out phone neighbor next change");
  await expect(say).toContainText("test the alarm");
  await press("next");
  await expect(keys.getByRole("button",{name:"Cover my ears"})).toBeFocused();
  await press("battery window");
  await expect(say).toContainText("alarm stops");
});
