/** Start my shift by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openFirstShift==="function");
  expect(await routes.open(page,"tile:first-shift")).toBe(true);
});

test("Start my shift on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.first-shift[open]"), say=screen.locator(".hobby-say");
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
  await tap("floor");
  await expect(say).toContainText("hours count");
  await tap("clock wear read ask");
  await expect(say).toContainText("shelf first");
  await tap("start next guess");
  await expect(say).toContainText("Everyone asks");
  await tap("ask again try retry");
  await expect(say).toContainText("straight");
  await tap("next leave");
  await expect(say).toContainText("Someone could slip");
  await tap("sign tell");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card.locator(".trip-phrase")).toContainText("I need a minute.");
  await card.getByRole("button",{name:"Go back"}).tap();
  await expect(say).toContainText("Are you OK?");
  await tap("minute");
  await expect(say).toContainText("time you need");
  await expect(screen.locator("[data-tap]")).toHaveCount(1);
  await tap("ready hands");
  await expect(say).toContainText("Glass can cut you");
  await tap("broom");
  await expect(say).toContainText("Things break. It’s OK.");
  const story=screen.getByRole("button",{name:"My first day at work"});
  await expect(story).toBeVisible();
  await tap("next");
  await expect(story).toHaveCount(0);
  await expect(say).toContainText("Your shift starts");
});

test("Start my shift by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.first-shift[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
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
  await press("floor clock wear ask read start next");
  await press("guess ask again again");
  await expect(keys.locator('[data-action="again"]')).toBeFocused();
  await press("try show");
  await expect(say).toContainText("together");
  await press("next leave tell");
  await expect(say).toContainText("puts up a sign");
  await press("ok hands broom next");
  await expect(keys.getByRole("button",{name:"Clock in"})).toBeFocused();
});

test("hand over section 3, then finish one label after a question",async({page})=>{
  const d=page.locator("dialog.first-shift[open]");
  const tap=async path=>{for(const id of path.split(" "))await d.locator('[data-tap="'+id+'"]').tap()};
  await tap("clock wear start next ask try retry next tell ok broom more wait check accept swept fill fill pass");
  await expect(d.locator(".hobby-say")).toContainText("Last filled section 2. Start with section 3");
  await d.getByRole("button",{name:"Words I can use"}).tap();
  await expect(page.locator(".trip-phrase")).toContainText("Section 3 is next");
  await page.getByRole("button",{name:"Go back",exact:true}).tap();
  await tap("next picture switch large silent repeat watch forward repeat watch try print later resume");
  await expect(d.locator("[data-tap]")).toHaveCount(1);
  await tap("peel");
  await expect(d.locator(".hobby-say")).toContainText("peeled one label");
});
