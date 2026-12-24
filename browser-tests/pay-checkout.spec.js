/** At the checkout by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openPayCheckout==="function");
  expect(await routes.open(page,"tile:pay-checkout")).toBe(true);
});

test("At the checkout on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.pay-checkout[open]"), say=screen.locator(".hobby-say");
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
  await tap("front");
  await expect(say).toContainText("end of the line");
  await tap("end belt card loud");
  await expect(say).toContainText("only for you");
  await expect(screen.locator("input")).toHaveCount(0);
  await tap("cover take next pay");
  await expect(say).toContainText("take something off");
  await tap("remove coffee");
  await expect(say).toContainText("$16");
  await tap("pay next show take");
  await expect(say).toContainText("got $4 back");
  await expect(screen.getByRole("button",{name:"Pay at the checkout"})).toBeVisible();
});

test("At the checkout by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.pay-checkout[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
  await keys.locator("summary").focus();
  if(!await keys.evaluate(k=>k.open)) await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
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
  await press("end belt cash");
  await expect(say).toContainText("$7.50");
  await press("put take next remove shampoo pay next home");
  await expect(say).toContainText("another day");
  await press("next");
  await expect(say).toContainText("Two people");
});

