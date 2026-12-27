/** A museum reunion by touch, with the keyboard, and through the Getting help page. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
const {splitWords}=require("./access-kit.js");
test.use(phone);

test("choose a photo, recover from the other sign and ask for a private search",async({page})=>{
  const {screen,tap,say}=await openTrip(page,"find-group","openFindGroup");
  await tap("ask clock photo next signs whale");
  await expect(say).toContainText("Look for the big clock");
  await screen.getByRole("button",{name:"Words I can use"}).tap();
  const card=page.locator("dialog.trip-card[open]");
  await expect(card).toContainText("get to the big clock");
  await card.getByRole("button",{name:"Go back"}).tap();
  await tap("clock rest next");
  await expect(say).toContainText("hall to the big clock");
  await tap("hear");
  await expect(say).toContainText("Should she say it?");
  await tap("quiet");
  await expect(say).toContainText("in private");
  await expect(screen.getByRole("button",{name:"I’m lost",exact:true})).toBeVisible();
});
test("find the desk by keyboard, then wait without an announcement",async({page})=>{
  const {keyboard,say}=await openTrip(page,"find-group","openFindGroup"), press=await keyboard();
  await press("whale none next text desk point");
  await expect(say).toContainText("Rosa shows you the way");
  await press("leave next wait");
  await expect(say).toContainText("No announcement");
  await press("next");
  await expect(say).toContainText("Where will you meet");
});
// Three buttons side by side leave the least room for a long word at about this width.
for(const width of [320,500,540]) test("no word on a button is cut in two at "+width+" pixels",async({page})=>{
  await page.setViewportSize({width,height:844});
  const {keyboard,screen}=await openTrip(page,"find-group","openFindGroup"), press=await keyboard();
  await press("whale none next desk here stay together next");
  await expect(screen.locator(".hobby-keys")).toContainText("without an announcement");
  expect(await page.evaluate(splitWords)).toEqual([]);
});
test.describe("a narrow phone",()=>{
  test.use({viewport:{width:320,height:844}});
  test("the museum opens from See more, and signs respond above their labels",async({page})=>{
    await page.goto("http://127.0.0.1:8000/#go=page:getting-help");
    await page.locator(".page-more summary").tap();
    await page.locator('[data-tile="find-group"]').tap();
    const modal=page.locator("dialog.find-group[open]");
    for(const id of ["whale","card","next","signs","whale","stay","cue","next","hear","send","go"]){
      const target=modal.locator('[data-tap="'+id+'"]');
      await expect(target).toBeVisible();
      const box=await target.boundingBox();
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
      await target.tap({position:{x:box.width/2,y:box.height*(id==="whale"?0.27:0.5)}});
    }
    await expect(modal.locator(".hobby-say")).toContainText("without your name");
  });
});
