/** Order at the counter by touch on a phone and with just the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openOrder==="function");
  expect(await routes.open(page,"tile:order-counter")).toBe(true);
});

test("Order at the counter on a 390 pixel phone",async({page})=>{
  const screen=page.locator("dialog.order-counter[open]"), say=screen.locator(".hobby-say");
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
  await tap("time ready ask");
  await expect(say).toContainText("choose any dish");
  await tap("sandwich go");
  await expect(say).toContainText("sandwich is packed to go");
  await tap("next hope");
  await expect(say).toContainText("Ask first");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("nut allergy");
  await card.getByRole("button",{name:"Go back"}).tap();
  await tap("ask other");
  await expect(say).toContainText("don’t eat it");
  await tap("next leave");
  await expect(say).toContainText("You paid for soup");
  await tap("tell");
  await expect(say).toContainText("the soup you ordered");
  await expect(screen.getByRole("button",{name:"My order is wrong"})).toBeVisible();
  await tap("next menu soup packed");
  await expect(say).toContainText("same soup in a bag");
  await tap("next give change theirs");
  await expect(say).toContainText("Your slip says 36");
  await tap("point mine less");
  await expect(say).toContainText("You paid $14");
  await tap("next order soup here");
  await expect(say).toContainText("soup to the table");
});

test("Order at the counter by keyboard with reduced motion",async({page})=>{
  const screen=page.locator("dialog.order-counter[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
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
  await press("order salad here");
  await expect(say).toContainText("salad to the table");
  await press("next hope ask check");
  await expect(say).toContainText("reads the label with you");
  await press("next eat");
  await expect(say).toContainText("keep it");
  await press("next leave next give keep mine roll next");
  await expect(keys.getByRole("button",{name:"I need more time"})).toBeFocused();
  await press("time ready order soup go next ask other next leave leave");
  await expect(say).toContainText("decide to leave");
});

test("the whole soup receipt asks for soup, even at the edge nearest the salad",async({page})=>{
  await page.setViewportSize({width:320,height:844});
  const screen=page.locator("dialog.order-counter[open]");
  await screen.locator(".trip-rounds summary").tap();
  await screen.getByRole("button",{name:/That’s not mine/}).tap();
  const slip=screen.locator(".hobby-stage text").filter({hasText:/^Soup$/}).locator("..");
  await slip.scrollIntoViewIfNeeded();
  await expect(slip).toBeInViewport({ratio:1});
  const bounds=await slip.boundingBox();
  const tell=await screen.locator("[data-tap=tell]").boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(tell.x);
  expect(bounds.x+bounds.width).toBeLessThanOrEqual(tell.x+tell.width);
  expect(bounds.y).toBeGreaterThanOrEqual(tell.y);
  expect(bounds.y+bounds.height).toBeLessThanOrEqual(tell.y+tell.height);
  await page.touchscreen.tap(bounds.x+bounds.width-10,bounds.y+bounds.height*0.75);
  await expect(screen.locator(".hobby-say")).toContainText("the soup you ordered");
});
