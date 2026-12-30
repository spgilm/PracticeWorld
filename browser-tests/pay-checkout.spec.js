/** At the checkout by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openPayCheckout==="function");
  expect(await routes.open(page,"tile:pay-checkout")).toBe(true);
});

test("At the checkout on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.pay-checkout[open]"), say=screen.locator(".hobby-say");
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
  await tap("front");
  await expect(say).toContainText("end of the line");
  await tap("end belt card loud");
  await expect(say).toContainText("only for you");
  await expect(screen.locator("input")).toHaveCount(0);
  await tap("cover take next pay");
  await expect(say).toContainText("take something off");
  await tap("remove shampoo swap");
  await expect(say).toContainText("The shampoo is back");
  await tap("coffee");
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
  await press("end belt cash");
  await expect(say).toContainText("$7.50");
  await press("put take next remove shampoo pay next home");
  await expect(say).toContainText("another day");
  await press("next");
  await expect(say).toContainText("The tag on the shelf said $4.50");
  await press("ask keep paper card again");
  await expect(say).toContainText("you’d pay twice");
  await press("look take");
  await expect(say).toContainText("You paid $11.60 one time");
  await press("next ask both");
  await expect(say).toContainText("You have $16. The $7 isn’t there yet.");
  await press("coffee next");
  await expect(say).toContainText("Two people");
});


test("keyboard round selection starts a fresh receipt and returns focus to the instruction",async({page})=>{
  const d=page.locator("dialog.pay-checkout[open]"), menu=d.locator(".trip-rounds"), say=d.locator(".hobby-say");
  await menu.locator("summary").focus();
  await page.keyboard.press("Enter");
  for(let i=0;i<3;i++) await page.keyboard.press("Tab");
  await expect(menu.getByRole("button",{name:/Something is wrong/})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(say).toBeFocused();
  await expect(say).toContainText("You bought one milk");
  await d.locator('[data-tap="show"]').tap();
  await expect(say).toContainText("gives you $4 back");
  await menu.locator("summary").press("Enter");
  // The round that is open now is marked, and only that one.
  await expect(menu.locator("[aria-current=true]")).toHaveText(/Something is wrong/);
  await menu.getByRole("button",{name:/Something is wrong/}).press("Enter");
  await expect(say).toContainText("You bought one milk");
  await expect(d.locator('[data-tap="take"]')).toHaveCount(0);
});
test("a close view of the counter keeps the things, prices, total and what was taken off, with the same answers (895)",async({page})=>{
  const screen=page.locator("dialog.pay-checkout[open]"), say=screen.locator(".hobby-say"), picture=screen.locator(".hobby-stage svg").first(),
    close=screen.getByRole("button",{name:"Close view"}), side=screen.locator(".hobby-side");
  /** Taps an answer in the picture. */
  const tap=async ids=>{for(const id of ids.split(" ")) await screen.locator('[data-tap="'+id+'"]').tap();};
  await expect(close).toBeHidden();
  await tap("end belt card cover take next");
  await expect(say).toContainText("Your things cost $24");
  await expect(close).toBeVisible();
  await expect(picture.locator("text",{hasText:"$9"})).toBeVisible();
  await close.tap();
  await expect(close).toHaveAttribute("aria-pressed","true");
  await expect(picture).toHaveAttribute("aria-label",/Close view\.$/);
  await expect(picture.locator("text",{hasText:"Chicken"})).toBeVisible();
  await expect(say).toContainText("Your things cost $24");
  await tap("remove coffee");
  await expect(say).toContainText("$16");
  await expect(picture.locator("text",{hasText:"Taken off"})).toBeVisible();
  await expect(side).toContainText("Taken off: coffee $8");
  await close.tap();
  await expect(close).toHaveAttribute("aria-pressed","false");
  await expect(picture.locator("text",{hasText:"Off $8"})).toBeVisible();
  await expect(side).toContainText("Taken off: coffee $8");
  await tap("pay");
  await expect(say).toContainText("You paid $16");
  await expect(close).toBeHidden();
});
