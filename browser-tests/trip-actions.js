/** Work through a picture trip on a touch phone or with a keyboard, including the visible focus in the scene. */
"use strict";
const { expect } = require("@playwright/test");
const routes = require("./routes.js");
// Playwright reads reducedMotion only inside contextOptions. Anywhere else it is ignored without a word,
// and a window that is still growing out of its tile measures too small.
const phone = {storageState:{cookies:[], origins:[]}, viewport:{width:390,height:844}, hasTouch:true, contextOptions:{reducedMotion:"reduce"}};

/** Opens a picture trip and gives back ways to tap, press keys and read what it says. */
async function openTrip(page,id,opener) {
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(name=>typeof globalThis[name]==="function",opener);
  expect(await routes.open(page,"tile:"+id)).toBe(true);
  const screen=page.locator("dialog."+id+"[open]"), keys=screen.locator(".hobby-keys");
  const say=screen.locator(".hobby-say");
  /** Measure the actual touch area and the text against its badge. */
  async function tap(path) {
    for(const key of path.split(" ")){
      const area=screen.locator('[data-tap="'+key+'"]');
      await area.scrollIntoViewIfNeeded();
      await expect(area).toBeInViewport({ratio:1});
      const box=await area.boundingBox();
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
      const padding=await area.evaluate(g=>{
        const text=g.querySelector("text");
        return (text.previousElementSibling.getBBox().width-text.getComputedTextLength())/2;
      });
      expect(padding,key).toBeGreaterThanOrEqual(5);
      await area.tap();
    }
  }
  /** Enter through the summary, then use Tab in the actual button order. */
  async function keyboard() {
    await keys.locator("summary").focus();
    if(!await keys.evaluate(k=>k.open)) await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    /** Presses each answer in `path` (space-separated) by keyboard, in the buttons' real order. */
    return async path=>{
      for(const key of path.split(" ")){
        const target=keys.locator('[data-action="'+key+'"]');
        const distance=await target.evaluate(b=>{
          const buttons=[...b.parentElement.querySelectorAll("button")];
          return buttons.indexOf(b)-buttons.indexOf(document.activeElement);
        });
        for(let i=0;i<Math.abs(distance);i++) await page.keyboard.press(distance<0?"Shift+Tab":"Tab");
        await expect(target).toBeFocused();
        const focus=screen.locator(".hobby-stage [data-focus]");
        await expect(focus).toHaveCount(1);
        await expect(focus).toHaveAttribute("data-focus",key);
        await page.keyboard.press("Enter");
      }
    };
  }
  return {screen, say, tap, keyboard};
}
module.exports={phone,openTrip};
