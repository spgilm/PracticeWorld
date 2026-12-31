/** The elevator by touch on a phone, and by keyboard, up to the help button. */
"use strict";
const {test,expect}=require("@playwright/test"), routes=require("./routes.js");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},hasTouch:true,contextOptions:{reducedMotion:"reduce"}});
test.beforeEach(async ({page})=>{
  await page.goto("http://127.0.0.1:8000/");
  await page.waitForFunction(()=>typeof openElevator==="function");
  expect(await routes.open(page,"tile:elevator")).toBe(true);
});

test("ride up by touch, and let people out first",async ({page})=>{
  const screen=page.locator("dialog.elevator[open]"), say=screen.locator(".hobby-say");
  /** Taps one picture area after checking that it is fully on screen. */
  const tap=async id=>{
    const area=screen.locator('[data-tap="'+id+'"]');
    await area.scrollIntoViewIfNeeded();
    await expect(area).toBeInViewport({ratio:1});
    const box=await area.boundingBox();
    expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
    await area.tap();
  };
  await tap("up"); await tap("in");
  await expect(say).toHaveText("Let them out first. Then get in.");
  for(const id of ["wait","in","P"]) await tap(id);
  await expect(say).toContainText("Press 3 for the library");
  for(const id of ["3","stay","off"]) await tap(id);
  await expect(say).toHaveText("You’re on floor 3, at the library.");
});

test("when it stops: help, a talk board and staying inside, all by keyboard",async ({page})=>{
  const screen=page.locator("dialog.elevator[open]"), keys=screen.locator(".hobby-keys"), say=screen.locator(".hobby-say");
  await keys.locator("summary").focus();
  if(!await keys.evaluate(k=>k.open)) await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  for(const id of ["up","wait","in","3","stay","off","next","down","wait","in","1","off","next","up","in","2","pull","help","practice","board"]){
    const target=keys.locator('[data-action="'+id+'"]');
    // The same answer keeps the focus when the answers change places, so the next one can be before it.
    const back=await target.evaluate(b=>!!(document.activeElement.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_PRECEDING));
    for(let i=0;i<4&&!await target.evaluate(b=>b===document.activeElement);i++) await page.keyboard.press(back?"Shift+Tab":"Tab");
    await expect(target).toBeFocused();
    await page.keyboard.press("Enter");
    if(id==="help") await expect(say).toContainText("No real call");
    if(id==="practice") await expect(say).toContainText("between floors 1 and 2");
    if(id==="pull") await expect(say).toContainText("Leave the door closed");
  }
  await expect(say).toContainText("Help is coming");
  await expect(screen.getByText("call 911")).toBeVisible();
  await expect(screen.locator(".kit-sources a")).toHaveAttribute("href",/nyc\.gov/);
});

test("down to parking: the closed car, going first, a card for the button and the lobby going by (536–540)",async ({page})=>{
  const screen=page.locator("dialog.elevator[open]"), say=screen.locator(".hobby-say"), tap=id=>screen.locator('[data-tap="'+id+'"]').tap();
  await screen.locator(".trip-rounds summary").tap();
  await screen.getByRole("button",{name:"Down to parking"}).tap();
  await tap("left");
  await expect(say).toHaveText("That one is closed. It won’t open.");
  await expect(screen.getByRole("button",{name:"Read the sign"})).toBeVisible();
  for(const id of ["right","down"]) await tap(id);
  await expect(say).toContainText("Kofi can’t fit");
  for(const id of ["go","in","card"]) await tap(id);
  await expect(say).toHaveText("Mei presses P. Only P lights up.");
  await tap("ride");
  await tap("off");
  await expect(say).toContainText("Parking is P, one more floor down");
  await tap("stay");
  await expect(screen.locator('.hobby-stage [data-person="Kofi"]')).toHaveCount(0);
  await tap("off");
  await expect(say).toContainText("Kofi comes out of the next elevator");
  await expect(screen.locator('.hobby-stage [data-person="Kofi"]')).toHaveCount(1);
});