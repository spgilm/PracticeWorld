/** Fly a kite, by touch on a phone and with only the keyboard. */
"use strict";
const {test,expect}=require("@playwright/test");
const {phone,openTrip}=require("./trip-actions.js");
test.use(phone);
test("power lines, a nod, crossed strings and the car, by touch",async({page})=>{
  const {tap,say,screen}=await openTrip(page,"fly-kite","openFlyKite");
  const picture=screen.locator(".hobby-stage svg").first();
  await tap("wires");
  await expect(say).toContainText("Look for open sky");
  await tap("hill wait nod");
  await expect(say).toContainText("jumps up");
  await tap("more next call");
  await expect(picture).toContainText("Oh no, sorry!");
  await tap("still no");
  await expect(say).toContainText("your own patch of sky");
  await tap("next help");
  await expect(say).toContainText("It’s all packed. Then you hear thunder");
  await tap("more");
  await expect(say).toContainText("lightning can reach you");
  await tap("ask roof");
  await expect(say).toContainText("open on the sides");
  await tap("car");
  await expect(say).toContainText("windows up");
  await expect(say).toContainText("half an hour after the last thunder");
});
test("the same afternoon by keyboard, ending in the café",async({page})=>{
  const {keyboard,say}=await openTrip(page,"fly-kite","openFlyKite"), press=await keyboard();
  await press("field snack count tug next go down higher next reel inside cafe");
  await expect(say).toContainText("half an hour");
});
