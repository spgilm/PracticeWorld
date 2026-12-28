/** At the laundromat by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openLaundryTrip==="function");
  expect(await routes.open(page,"tile:laundromat")).toBe(true);
});

test("At the laundromat on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.laundry-trip[open]"), say=screen.locator(".hobby-say");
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
  await tap("running");
  await expect(say).toContainText("running");
  await tap("full");
  await expect(say).toContainText("Someone’s clothes");
  await tap("empty bottle");
  await expect(say).toContainText("One cap is enough");
  await tap("cap pay read check dryer fold");
  await expect(say).toContainText("fold your clean clothes");
  await tap("next take");
  await expect(say).toContainText("Ask at the counter first");
  await expect(screen.locator(".hobby-side")).toContainText("Can you help?");
  await tap("ask use next pay");
  await expect(say).toContainText("Don’t pay twice");
  await expect(screen.locator(".hobby-side")).toContainText("I paid.");
  await tap("tell");
  await expect(say).toContainText("didn’t wash");
  await tap("move use");
  await expect(say).toContainText("paid just once");
  // Two loads (551, 552, 554, 555).
  await tap("next towels basket");
  await expect(say).toContainText("Keep it out of your basket");
  await tap("ray back 4");
  await expect(say).toContainText("It stays shut");
  await tap("5 home");
  await expect(say).toContainText("shirts are still in their basket");
  await tap("next");
  await expect(say).toContainText("empty washer");
});

test("At the laundromat by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.laundry-trip[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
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
  await press("running full empty bottle cap pay music");
  await expect(say).toContainText("headphones");
  await press("check dryer home");
  await expect(say).toContainText("home as they are");
  await press("next take ask use");
  await expect(say).toContainText("washer 4");
  await press("next pay tell move use next shirts found back 5 wait next");
  await expect(keys.getByRole("button",{name:"Washer 3, running"})).toBeFocused();
  await expect(keys.getByRole("button",{name:"Washer 5, empty"})).toBeVisible();
});


test("looking at the list keeps my load, and I can practice a stuck washer directly",async({page})=>{
  const d=page.locator("dialog.laundry-trip[open]"), menu=d.locator(".trip-rounds"), words=d.locator(".hobby-say");
  await d.locator('[data-tap="empty"]').tap();
  await expect(words).toContainText("one cap");
  await menu.locator("summary").tap();
  await expect(menu.locator("button")).toHaveCount(4);
  await menu.locator("summary").tap();
  await expect(words).toContainText("one cap");
  await menu.locator("summary").tap();
  await menu.getByRole("button",{name:/It doesn’t start/}).tap();
  await expect(menu).not.toHaveAttribute("open","");
  await expect(words).toBeFocused();
  await expect(words).toContainText("You paid for washer 5");
  await d.locator('[data-tap="pay"]').tap();
  await expect(words).toContainText("Don’t pay twice");
  await d.locator('[data-tap="tell"]').tap();
  await d.locator('[data-tap="move"]').tap();
  await d.locator('[data-tap="use"]').tap();
  await expect(words).toContainText("paid just once");
});
