/** I can’t come in today by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openCallWork==="function");
  expect(await routes.open(page,"tile:call-work")).toBe(true);
});

test("I can’t come in today on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.call-work[open]"), say=screen.locator(".hobby-say");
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
  await tap("go");
  await expect(say).toContainText("Others could get sick");
  await tap("rest");
  await expect(say).toContainText("Tell work first");
  await tap("tell with all");
  await expect(say).toContainText("keep that private");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("I’m sick today. I can’t come in.");
  await card.getByRole("button",{name:"Go back"}).tap();
  await tap("sick next wait");
  await expect(say).toContainText("she can plan");
  await tap("text sorry");
  await expect(say).toContainText("That’s enough");
  await tap("clock next home");
  await expect(say).toContainText("Ask first");
  await tap("ask again");
  await expect(say).toContainText("I’ll find someone");
  await expect(screen.getByRole("button",{name:"Call in sick"})).toBeVisible();
  await expect(screen.locator('a[href^="tel:"],a[href^="sms:"]')).toHaveCount(0);
  await tap("next");
});

test("I can’t come in today by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.call-work[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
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
  await press("go rest tell call all sick");
  await expect(say).toContainText("Get some rest");
  await press("next wait text sorry clock next home ask yes");
  await expect(say).toContainText("afternoon off");
  await press("next");
  await expect(keys.getByRole("button",{name:"Go to work"})).toBeFocused();
  await press("tell text");
  await expect(say).toContainText("text Sofia");
});

test("leave a voicemail pending and wait for Sofia before changing Friday to Saturday",async({page})=>{
  const d=page.locator("dialog.call-work[open]");
  const tap=async path=>{for(const id of path.split(" "))await d.locator('[data-tap="'+id+'"]').tap()};
  await tap("tell call sick next text clock next ask help more record wait");
  await expect(d.locator(".hobby-say")).toContainText("Reply pending");
  await tap("next private manager");
  await expect(d.locator(".hobby-stage")).toContainText("Friday");
  await tap("yes");
  await expect(d.locator(".hobby-stage")).toContainText("Saturday");
  await expect(d.locator(".hobby-say")).not.toContainText("wedding");
});
