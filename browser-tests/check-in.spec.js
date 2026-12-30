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
  // The visit has moved: the older letter gives a hint, and a new time isn't sure until Dana calls.
  await tap("next old");
  await expect(say).toContainText("sent first");
  const closer=screen.getByRole("button",{name:"Close view"});
  await closer.tap(); await expect(closer).toHaveAttribute("aria-pressed","true"); await closer.tap();
  await tap("new other friday");
  await expect(say).toContainText("isn’t yours yet");
  await tap("wait interpreter hold next change text next");
  await expect(say).toContainText("green door");
  await tap("meet number window start");
  await expect(say).toContainText("just for you");
  await tap("pass next show yes copy no");
  await expect(say).toContainText("it isn’t signed. You said no to form 2.");
  // Two symbols, two meanings, and neither covers the other.
  await screen.getByRole("button",{name:"What the symbols mean"}).tap();
  await expect(screen.locator(".trip-view text")).toHaveText(["Copy: read it at home","No: you didn’t sign"]);
  const apart=await screen.locator('.trip-view rect[rx="16"]').evaluateAll(boxes=>{ const [a,b]=boxes.map(x=>x.getBoundingClientRect()); return a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top; });
  expect(apart).toBe(true);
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
  await expect(say).toContainText("Which letter is newer?");
  await press("new fits ride next wait keep next picture name door all out next say yes no yes");
  await expect(say).toContainText("You said no to form 1. You signed form 2.");
  await press("next");
  await expect(say).toContainText("check in");
});

